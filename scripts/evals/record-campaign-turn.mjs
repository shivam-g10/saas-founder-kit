import { createHash } from "node:crypto";
import { mkdir, open, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { fingerprintTree } from "./campaign-audit.mjs";
import { evaluateEvidence, RelayStop } from "./pre-relay-guard.mjs";

const ROLES = new Map([["founder", "Founder"], ["builder", "Builder"]]);
const MOVES = new Set(["open", "continue", "add-context", "ask", "object", "correct", "redirect", "recap", "decide", "authorize", "review", "pause", "close"]);
const STOPS = new Set(["challenge-resolved", "founder-paused", "founder-changed-focus", "blocked-external", "timebox-ended", "campaign-complete", "protocol-invalid"]);
const ARTIFACT_ACTIONS = new Set(["read", "created", "updated", "reviewed"]);
const CONCERN_EVENTS = new Set(["open", "refine", "branch", "park", "resume", "supersede", "work", "resolve", "block"]);
const CONCERN_DISPOSITIONS = new Set(["open", "resolved", "parked", "blocked", "superseded", "dropped"]);
const SHA = /^[a-f0-9]{64}$/u;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/u;
const TRACE_KEYS = ["session", "founder_id", "disclosed_ids", "reused_ids", "changed_ids", "unknown_ids", "challenge_authored", "challenge_id", "trigger", "conversation_move", "events"];
const ARTIFACT_KEYS = ["path", "kind", "action", "sha256", "reason"];
const RUNTIME_IDENTITY_POLICY = "immutable-session-v1";
const RELAY_PROVENANCE_POLICY = "immutable-candidate-v1";
const RUNTIME_OBSERVATION_KEYS = [
  "turn",
  "role",
  "actor_id",
  "runtime_id",
  "workspace_launch_path",
];

function fail(message) { throw new Error(message); }
function object(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
function nonempty(value) { return typeof value === "string" && value.trim().length > 0; }
function exactKeys(value, keys, label) {
  if (!object(value) || JSON.stringify(Object.keys(value).sort()) !== JSON.stringify([...keys].sort())) fail(`${label} has invalid fields.`);
}
function timestamp(value, label) {
  if (!UTC.test(value ?? "") || !Number.isFinite(Date.parse(value))) fail(`${label} must be an ISO-8601 UTC timestamp.`);
  return Date.parse(value);
}
function hash(text) { return createHash("sha256").update(text, "utf8").digest("hex"); }
function json(value) { return `${JSON.stringify(value, null, 2)}\n`; }
function jsonl(rows) { return rows.length ? `${rows.map((row) => JSON.stringify(row)).join("\n")}\n` : ""; }
function appendJsonl(text, rows) {
  if (rows.length === 0) return text;
  const separator = text === "" || text.endsWith("\n") ? "" : "\n";
  return `${text}${separator}${jsonl(rows)}`;
}

async function readJson(file, label = path.basename(file)) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch (error) { fail(`${label} is invalid JSON: ${error.message}`); }
}
function readJsonl(text, label) {
  return text.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean).map((line, index) => {
    try { const value = JSON.parse(line); if (!object(value)) fail("expected object"); return value; }
    catch (error) { fail(`${label} line ${index + 1} is invalid JSON: ${error.message}`); }
  });
}
function inside(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === "" || (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}
function samePath(left, right) { return path.relative(left, right) === ""; }
function evidencePath(root, reference, label) {
  if (!nonempty(reference?.path) || path.isAbsolute(reference.path)) fail(`${label} path is invalid.`);
  const resolved = path.resolve(root, reference.path);
  if (!inside(root, resolved)) fail(`${label} path escapes campaign root.`);
  return resolved;
}

function transcriptNewline(text) {
  if (text === "") return "\n";
  const firstLineFeed = text.indexOf("\n");
  if (firstLineFeed < 0) fail("Transcript header has no line ending.");
  return firstLineFeed > 0 && text[firstLineFeed - 1] === "\r" ? "\r\n" : "\n";
}

export function parseStoredTranscript(text) {
  if (text === "") return [];
  const newline = transcriptNewline(text);
  const header = /^## Turn (\d+) — (Founder|Builder) — ([^\r\n]+)$/gmu;
  const raw = [...text.matchAll(/^## Turn\b.*$/gmu)];
  const matches = [...text.matchAll(header)];
  if (matches.length !== raw.length || matches.length === 0 || text.slice(0, matches[0].index).length > 0) fail("Transcript structure is invalid.");
  const turns = matches.map((match, index) => {
    const start = match.index + match[0].length;
    const end = matches[index + 1]?.index ?? text.length;
    const framed = text.slice(start, end);
    const opening = newline.repeat(2);
    if (!framed.startsWith(opening)) fail(`Turn ${match[1]} has invalid framing.`);
    let message = framed.slice(opening.length);
    const closing = newline.repeat(index + 1 < matches.length ? 2 : 1);
    if (!message.endsWith(closing)) fail(`Turn ${match[1]} has invalid closing framing.`);
    message = message.slice(0, -closing.length);
    if (!nonempty(message) || message !== message.trim()) fail(`Turn ${match[1]} message boundary is invalid.`);
    return { turn: Number(match[1]), role: match[2], timestamp: match[3], message };
  });
  for (const [index, turn] of turns.entries()) {
    if (turn.turn !== index + 1) fail(`Transcript expected Turn ${index + 1}, found Turn ${turn.turn}.`);
    const time = timestamp(turn.timestamp, `Turn ${turn.turn}`);
    if (index && time <= Date.parse(turns[index - 1].timestamp)) fail(`Turn ${turn.turn} timestamp is not strictly later.`);
    if (index === 0 && turn.role !== "Founder") fail("Turn 1 must be Founder.");
    if (index && turn.role === "Builder" && turns[index - 1].role === "Builder") fail("Consecutive Builder turns are invalid.");
  }
  return turns;
}

function validateMessage(message) {
  if (!nonempty(message) || message !== message.trim()) fail("Visible message must be non-empty with no outer whitespace.");
  if (message.includes("\0") || message.startsWith("\uFEFF")) fail("Visible message contains forbidden control bytes.");
  if (/^## Turn\b/gmu.test(message) || /^Events:/gmu.test(message)) fail("Visible message collides with transcript control syntax.");
}
function validateStringArrays(value, keys, label) {
  for (const key of keys) if (!Array.isArray(value[key]) || value[key].some((item) => typeof item !== "string")) fail(`${label}.${key} must be a string array.`);
}
function validateTraceInput(trace, session, firstTurn) {
  exactKeys(trace, TRACE_KEYS, "Founder TRACE");
  validateStringArrays(trace, ["disclosed_ids", "reused_ids", "changed_ids", "unknown_ids", "events"], "Founder TRACE");
  if (trace.session !== session.session_number || trace.founder_id !== session.actors.founder.id || !nonempty(trace.trigger) || !MOVES.has(trace.conversation_move)) fail("Founder TRACE identity or shape is invalid.");
  if (firstTurn ? trace.challenge_authored !== true || !nonempty(trace.challenge_id) : trace.challenge_authored !== false || trace.challenge_id !== null) fail("Founder TRACE challenge fields do not match turn position.");
}
function validateStoredTraces(rows, turns, session) {
  const founderTurns = turns.filter((turn) => turn.role === "Founder");
  if (rows.length !== founderTurns.length) fail("Stored TRACE count does not match Founder turns.");
  rows.forEach((row, index) => {
    exactKeys(row, ["turn", "timestamp", ...TRACE_KEYS], `Stored TRACE ${index + 1}`);
    const turn = founderTurns[index];
    if (row.turn !== turn.turn || row.timestamp !== turn.timestamp) fail(`Stored TRACE ${index + 1} does not match its Founder turn.`);
    const input = { ...row };
    delete input.turn;
    delete input.timestamp;
    validateTraceInput(input, session, index === 0);
  });
}
function validateStoredActions(rows, session) {
  let prior = Number.NEGATIVE_INFINITY;
  rows.forEach((row, index) => {
    const current = timestamp(row.timestamp, `Stored action ${index + 1}`);
    if (current < prior || !nonempty(row.class) || !Array.isArray(row.files_changed) || row.files_changed.some((item) => !nonempty(item)) || !new Set(["builder", "root"]).has(row.actor_role) || (row.actor_role === "builder" && row.actor_id !== session.actors.builder.id) || (row.actor_role === "root" && row.actor_id !== "root")) fail(`Stored action ${index + 1} is invalid.`);
    prior = current;
  });
}
async function validateRuntimeIdentity({
  manifest,
  session,
  turns,
  canonicalRole,
  runtimeId,
  workspaceLaunchPath,
  campaignRoot,
}) {
  const policy = manifest.runtime_identity_policy;
  if (policy === undefined) return null;
  if (policy !== RUNTIME_IDENTITY_POLICY) fail(`Unsupported runtime identity policy ${String(policy)}.`);
  if (!nonempty(runtimeId) || runtimeId !== runtimeId.trim()) fail("--runtime-id is required by runtime identity policy.");
  if (!object(session.runtime_bindings) || !Array.isArray(session.runtime_observations)) {
    fail("Session runtime identities must be registered before recording role turns.");
  }
  const roleKey = canonicalRole.toLowerCase();
  const binding = session.runtime_bindings[roleKey];
  if (!object(binding) || binding.runtime_id !== runtimeId) {
    fail(`${canonicalRole} runtime ID does not match registered session runtime.`);
  }
  let canonicalLaunchPath = null;
  if (canonicalRole === "Builder") {
    if (!nonempty(workspaceLaunchPath)) fail("Builder requires --workspace-launch-path.");
    const expectedWorkspace = await realpath(path.resolve(campaignRoot, manifest.workspace?.path ?? ""));
    const registeredWorkspace = await realpath(path.resolve(binding.workspace_launch_path ?? ""));
    canonicalLaunchPath = await realpath(path.resolve(workspaceLaunchPath));
    if (!samePath(canonicalLaunchPath, expectedWorkspace) || !samePath(canonicalLaunchPath, registeredWorkspace)) {
      fail(`Builder workspace launch path does not match registered workspace ${registeredWorkspace}.`);
    }
  } else if (workspaceLaunchPath !== null) {
    fail("Founder turn cannot include --workspace-launch-path.");
  }

  if (session.runtime_observations.length !== turns.length) {
    fail("Stored runtime observation count does not match transcript turns.");
  }
  session.runtime_observations.forEach((observation, index) => {
    exactKeys(observation, RUNTIME_OBSERVATION_KEYS, `Runtime observation ${index + 1}`);
    const turn = turns[index];
    const observedBinding = session.runtime_bindings[turn.role.toLowerCase()];
    const expectedPath = turn.role === "Builder" ? observedBinding?.workspace_launch_path : null;
    if (
      observation.turn !== turn.turn ||
      observation.role !== turn.role ||
      observation.actor_id !== session.actors[turn.role.toLowerCase()]?.id ||
      observation.runtime_id !== observedBinding?.runtime_id ||
      observation.workspace_launch_path !== expectedPath
    ) {
      fail(`Runtime observation ${index + 1} does not match its retained turn and binding.`);
    }
  });
  return {
    turn: turns.length + 1,
    role: canonicalRole,
    actor_id: session.actors[roleKey].id,
    runtime_id: runtimeId,
    workspace_launch_path: canonicalLaunchPath,
  };
}
function validateArtifact(item, label) {
  exactKeys(item, ARTIFACT_KEYS, label);
  if (!nonempty(item.path) || !nonempty(item.kind) || !ARTIFACT_ACTIONS.has(item.action) || !SHA.test(item.sha256 ?? "") || !nonempty(item.reason) || /transcript/iu.test(item.path)) fail(`${label} is invalid.`);
}
function validateBuilderEvidence(value) {
  exactKeys(value, ["actions", "artifacts", "challenge_progress", "suggested_stop_reason"], "Builder evidence");
  if (!Array.isArray(value.actions) || !Array.isArray(value.artifacts) || !nonempty(value.challenge_progress) || !(value.suggested_stop_reason === null || STOPS.has(value.suggested_stop_reason))) fail("Builder evidence shape is invalid.");
  value.artifacts.forEach((item, index) => validateArtifact(item, `Builder artifact ${index + 1}`));
  for (const [index, action] of value.actions.entries()) {
    const allowed = new Set(["timestamp", "class", "exit", "elapsed_ms", "files_changed", "evidence"]);
    if (!object(action) || Object.keys(action).some((key) => !allowed.has(key)) || Object.hasOwn(action, "actor_id") || Object.hasOwn(action, "actor_role")) fail(`Builder action ${index + 1} has invalid fields.`);
    for (const key of ["timestamp", "class", "exit", "files_changed", "evidence"]) if (!Object.hasOwn(action, key)) fail(`Builder action ${index + 1} lacks ${key}.`);
    timestamp(action.timestamp, `Builder action ${index + 1}`);
    if (!nonempty(action.class) || !(action.exit === null || Number.isInteger(action.exit)) || !(action.elapsed_ms === undefined || action.elapsed_ms === null || (Number.isInteger(action.elapsed_ms) && action.elapsed_ms >= 0)) || !Array.isArray(action.files_changed) || action.files_changed.some((item) => !nonempty(item)) || !nonempty(action.evidence)) fail(`Builder action ${index + 1} is invalid.`);
  }
}
function validateArtifactLog(value, sessionNumber) {
  exactKeys(value, ["schema_version", "session_number", "artifacts"], "Artifact log");
  if (value.schema_version !== 1 || value.session_number !== sessionNumber || !Array.isArray(value.artifacts)) fail("Artifact log header is invalid.");
  value.artifacts.forEach((item, index) => validateArtifact(item, `Artifact ${index + 1}`));
}
function validateConcerns(value, sessionNumber, turnCount) {
  exactKeys(value, ["schema_version", "session_number", "concerns"], "Concern log");
  if (value.schema_version !== 1 || value.session_number !== sessionNumber || !Array.isArray(value.concerns)) fail("Concern log header is invalid.");
  const ids = new Set();
  for (const [index, concern] of value.concerns.entries()) {
    exactKeys(concern, ["id", "summary", "events", "disposition", "disposition_turn"], `Concern ${index + 1}`);
    if (!nonempty(concern.id) || ids.has(concern.id) || !nonempty(concern.summary) || !Array.isArray(concern.events) || concern.events.length === 0 || !CONCERN_DISPOSITIONS.has(concern.disposition)) fail(`Concern ${index + 1} is invalid.`);
    ids.add(concern.id);
    for (const event of concern.events) {
      exactKeys(event, ["turn", "type", "artifact_paths"], `Concern ${concern.id} event`);
      if (!Number.isInteger(event.turn) || event.turn < 1 || event.turn > turnCount || !CONCERN_EVENTS.has(event.type) || !Array.isArray(event.artifact_paths) || event.artifact_paths.some((item) => !nonempty(item)) || new Set(event.artifact_paths).size !== event.artifact_paths.length) fail(`Concern ${concern.id} event is invalid.`);
    }
    if (!(concern.disposition_turn === null || (Number.isInteger(concern.disposition_turn) && concern.disposition_turn >= 1 && concern.disposition_turn <= turnCount))) fail(`Concern ${concern.id} disposition turn is invalid.`);
  }
}

async function replaceWithRollback(writes) {
  const originals = new Map();
  for (const [file] of writes) originals.set(file, await readFile(file));
  const changed = [];
  try {
    for (const [file, content] of writes) { await writeFile(file, content, "utf8"); changed.push(file); }
  } catch (error) {
    for (const file of changed.reverse()) await writeFile(file, originals.get(file));
    throw error;
  }
}

function relayRow({
  session,
  candidateNumber,
  nextTurn,
  runtimeId,
  candidatePath,
  candidateHash,
  turnTimestamp,
  guardResult,
  relayHash,
}) {
  return {
    candidate_number: candidateNumber,
    intended_turn: nextTurn,
    actor_id: session.actors.builder.id,
    runtime_id: runtimeId,
    candidate_path: candidatePath,
    candidate_sha256: candidateHash,
    recorded_at: turnTimestamp,
    guard_result: guardResult,
    relayed_turn: guardResult === "pass" ? nextTurn : null,
    relayed_sha256: relayHash,
  };
}

async function writeCandidateExclusive(root, session, nextTurn, message) {
  const sessionFolder = path.dirname(evidencePath(root, session.evidence.transcript, "Session transcript"));
  const candidateFolder = path.join(sessionFolder, "candidates");
  await mkdir(candidateFolder, { recursive: true });
  const candidateFile = path.join(candidateFolder, `turn-${String(nextTurn).padStart(2, "0")}-builder.txt`);
  const handle = await open(candidateFile, "wx");
  try {
    await handle.writeFile(message, "utf8");
  } finally {
    await handle.close();
  }
  return {
    absolute: candidateFile,
    relative: path.relative(root, candidateFile).split(path.sep).join("/"),
  };
}

async function invalidateBlockedRelay({
  root,
  manifestPath,
  manifest,
  sessionPath,
  session,
  evidence,
  actionsText,
  relayText,
  relay,
  turnTimestamp,
  stop,
}) {
  const workspaceRoot = path.isAbsolute(manifest.workspace.path)
    ? manifest.workspace.path
    : path.resolve(root, manifest.workspace.path);
  const workspaceHash = await fingerprintTree(workspaceRoot);
  const invalidation = {
    timestamp: turnTimestamp,
    actor_id: "root",
    actor_role: "root",
    class: "protocol-invalidation",
    exit: null,
    files_changed: [],
    evidence: stop.message,
  };
  const nextActions = appendJsonl(actionsText, [invalidation]);
  const nextRelay = appendJsonl(relayText, [relay]);
  session.status = "invalid";
  session.ended_at = turnTimestamp;
  session.stop_reason = "protocol-invalid";
  session.workspace.after_sha256 = workspaceHash;
  manifest.status = "invalid";
  manifest.completion_claim = false;
  manifest.evidence_package_complete = false;
  manifest.ended_at = turnTimestamp;
  manifest.simulated_ended_on = session.simulated_date;
  manifest.workspace.current_sha256 = workspaceHash;
  const writes = new Map([
    [evidence.actions, nextActions],
    [evidence.relay, nextRelay],
  ]);
  for (const [name, file] of Object.entries(evidence)) {
    const nextContent = writes.get(file) ?? await readFile(file, "utf8");
    session.evidence[name].sha256 = hash(nextContent);
  }
  writes.set(sessionPath, json(session));
  writes.set(manifestPath, json(manifest));
  await replaceWithRollback(writes);
}

export async function recordCampaignTurn({
  campaignPath,
  role,
  messagePath,
  timestamp: turnTimestamp,
  tracePath = null,
  builderEvidencePath = null,
  concernsPath = null,
  runtimeId = null,
  workspaceLaunchPath = null,
}) {
  const canonicalRole = ROLES.get(String(role).toLowerCase());
  if (!canonicalRole) fail("Role must be Founder or Builder.");
  timestamp(turnTimestamp, "Turn timestamp");
  const root = await realpath(path.resolve(campaignPath));
  const lockPath = path.join(root, ".record-campaign-turn.lock");
  let lock;
  try { lock = await open(lockPath, "wx"); } catch { fail("Campaign turn recorder is already running."); }
  try {
    const manifestPath = path.join(root, "manifest.json");
    const manifest = await readJson(manifestPath, "Campaign manifest");
    if (manifest.schema_version !== 2 || manifest.status !== "running" || !Array.isArray(manifest.sessions) || manifest.sessions.length === 0) fail("Campaign must be running protocol v2.");
    const reference = manifest.sessions.at(-1);
    const sessionPath = evidencePath(root, reference, "Current session");
    const session = await readJson(sessionPath, "Current session");
    if (session.schema_version !== 2 || session.status !== "running" || session.campaign_id !== manifest.campaign_id || session.session_number !== reference.number) fail("Latest campaign session is not a matching running v2 session.");
    const strictRelay = manifest.relay_provenance_policy === RELAY_PROVENANCE_POLICY;
    if (manifest.relay_provenance_policy !== undefined && !strictRelay) {
      fail(`Unsupported relay provenance policy ${String(manifest.relay_provenance_policy)}.`);
    }
    const evidence = {};
    const evidenceNames = ["transcript", "trace", "actions", "artifacts", "concerns"];
    if (strictRelay) evidenceNames.push("relay");
    for (const name of evidenceNames) evidence[name] = evidencePath(root, session.evidence?.[name], `Session ${name}`);
    const [transcriptText, traceText, actionsText, artifactLog, concernLog, message, relayText] = await Promise.all([
      readFile(evidence.transcript, "utf8"), readFile(evidence.trace, "utf8"), readFile(evidence.actions, "utf8"), readJson(evidence.artifacts), readJson(evidence.concerns), readFile(path.resolve(messagePath), "utf8"), strictRelay ? readFile(evidence.relay, "utf8") : Promise.resolve(""),
    ]);
    validateMessage(message);
    const turns = parseStoredTranscript(transcriptText);
    const nextTurn = turns.length + 1;
    if (turns.length === 0 && canonicalRole !== "Founder") fail("Turn 1 must be Founder.");
    if (canonicalRole === "Builder" && turns.at(-1)?.role === "Builder") fail("Consecutive Builder turns are invalid.");
    if (turns.length && Date.parse(turnTimestamp) <= Date.parse(turns.at(-1).timestamp)) fail("Turn timestamp must be strictly later than the prior turn.");
    const storedTraces = readJsonl(traceText, "TRACE");
    const storedActions = readJsonl(actionsText, "Actions");
    validateStoredTraces(storedTraces, turns, session);
    validateStoredActions(storedActions, session);
    validateArtifactLog(artifactLog, session.session_number);
    validateConcerns(concernLog, session.session_number, turns.length);
    const runtimeObservation = await validateRuntimeIdentity({
      manifest,
      session,
      turns,
      canonicalRole,
      runtimeId,
      workspaceLaunchPath,
      campaignRoot: root,
    });
    let builderEvidence = null;
    let nextActions = null;
    let replacementConcerns = null;
    if (canonicalRole === "Builder") {
      if (!builderEvidencePath || tracePath) fail("Builder requires only --builder-evidence-file.");
      builderEvidence = await readJson(path.resolve(builderEvidencePath), "Builder evidence");
      validateBuilderEvidence(builderEvidence);
      let priorActionTime = storedActions.length ? timestamp(storedActions.at(-1).timestamp, "Prior action") : Number.NEGATIVE_INFINITY;
      nextActions = builderEvidence.actions.map((action, index) => {
        const actionTime = Date.parse(action.timestamp);
        if (actionTime < priorActionTime || actionTime < Date.parse(turns.at(-1).timestamp) || actionTime > Date.parse(turnTimestamp)) fail(`Builder action ${index + 1} timestamp is outside the current turn.`);
        priorActionTime = actionTime;
        return { ...action, elapsed_ms: action.elapsed_ms ?? null, actor_id: session.actors.builder.id, actor_role: "builder" };
      });
    }
    if (concernsPath) {
      replacementConcerns = await readJson(path.resolve(concernsPath), "Evaluator concerns");
      validateConcerns(replacementConcerns, session.session_number, nextTurn);
    }
    let candidate = null;
    const candidateNumber = strictRelay ? readJsonl(relayText, "Relay provenance").length + 1 : null;
    if (canonicalRole === "Builder" && strictRelay) {
      const builderPrompt = await readFile(evidencePath(root, session.evidence.builder_prompt, "Builder prompt"), "utf8");
      candidate = await writeCandidateExclusive(root, session, nextTurn, message);
      const candidateHash = hash(message);
      try {
        evaluateEvidence({
          transcriptText,
          traceText,
          actionsText,
          builderMessageText: message,
          builderPromptText: builderPrompt,
        });
      } catch (error) {
        if (!(error instanceof RelayStop)) {
          await rm(candidate.absolute, { force: true });
          throw error;
        }
        const relay = relayRow({
          session,
          candidateNumber,
          nextTurn,
          runtimeId,
          candidatePath: candidate.relative,
          candidateHash,
          turnTimestamp,
          guardResult: "blocked",
          relayHash: null,
        });
        await invalidateBlockedRelay({
          root,
          manifestPath,
          manifest,
          sessionPath,
          session,
          candidateNumber,
          evidence,
          actionsText,
          relayText,
          relay,
          turnTimestamp,
          stop: error,
        });
        return {
          recorded: false,
          campaign_invalidated: true,
          session_number: session.session_number,
          intended_turn: nextTurn,
          role: canonicalRole,
          candidate_sha256: candidateHash,
          stop_reasons: error.details.stop_reasons,
        };
      }
    }
    const newline = transcriptNewline(transcriptText);
    const separator = transcriptText === "" ? "" : transcriptText.endsWith(newline.repeat(2)) ? "" : transcriptText.endsWith(newline) ? newline : newline.repeat(2);
    const nextTranscript = `${transcriptText}${separator}## Turn ${String(nextTurn).padStart(2, "0")} — ${canonicalRole} — ${turnTimestamp}${newline.repeat(2)}${message}${newline}`;
    const writes = new Map([[evidence.transcript, nextTranscript]]);
    if (canonicalRole === "Founder") {
      if (!tracePath || builderEvidencePath) fail("Founder requires only --trace-file.");
      const trace = await readJson(path.resolve(tracePath), "Founder TRACE");
      validateTraceInput(trace, session, nextTurn === 1);
      const stored = { turn: nextTurn, timestamp: turnTimestamp, ...trace };
      writes.set(evidence.trace, appendJsonl(traceText, [stored]));
      if (nextTurn === 1) {
        session.challenge.authored_by = "founder";
        session.challenge.message_sha256 = hash(message);
        session.challenge.challenge_id = trace.challenge_id;
      }
    } else {
      writes.set(evidence.actions, appendJsonl(actionsText, nextActions));
      writes.set(evidence.artifacts, json({ ...artifactLog, artifacts: [...artifactLog.artifacts, ...builderEvidence.artifacts] }));
      if (strictRelay) {
        writes.set(evidence.relay, appendJsonl(relayText, [relayRow({
          session,
          candidateNumber,
          nextTurn,
          runtimeId,
          candidatePath: candidate.relative,
          candidateHash: hash(message),
          turnTimestamp,
          guardResult: "pass",
          relayHash: hash(message),
        })]));
      }
    }
    if (replacementConcerns) {
      writes.set(evidence.concerns, json(replacementConcerns));
    }
    if (runtimeObservation) session.runtime_observations.push(runtimeObservation);
    for (const [name, file] of Object.entries(evidence)) if (writes.has(file)) session.evidence[name].sha256 = hash(writes.get(file));
    writes.set(sessionPath, json(session));
    await replaceWithRollback(writes);
    return { recorded: true, session_number: session.session_number, turn: nextTurn, role: canonicalRole, timestamp: turnTimestamp, message_sha256: hash(message) };
  } finally {
    await lock?.close();
    await rm(lockPath, { force: true });
  }
}

function parseArgs(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index]; const value = argv[index + 1];
    if (!key?.startsWith("--") || value === undefined) fail("Arguments must be --name value pairs.");
    options[key.slice(2)] = value;
  }
  for (const key of ["campaign", "role", "message-file", "timestamp"]) if (!options[key]) fail(`Missing --${key}.`);
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const result = await recordCampaignTurn({
    campaignPath: options.campaign,
    role: options.role,
    messagePath: options["message-file"],
    timestamp: options.timestamp,
    tracePath: options["trace-file"] ?? null,
    builderEvidencePath: options["builder-evidence-file"] ?? null,
    concernsPath: options["concerns-file"] ?? null,
    runtimeId: options["runtime-id"] ?? null,
    workspaceLaunchPath: options["workspace-launch-path"] ?? null,
  });
  process.stdout.write(`${JSON.stringify(result)}\n`);
  if (result.campaign_invalidated) process.exitCode = 2;
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) main().catch((error) => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });
