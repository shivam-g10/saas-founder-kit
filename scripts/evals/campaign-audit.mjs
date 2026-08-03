import { createHash } from "node:crypto";
import { readdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findMailboxTransportLeaks } from "./pre-relay-guard.mjs";

const V1_ALLOWED_STOP_REASONS = new Set([
  "challenge-advanced",
  "founder-paused",
  "founder-changed-focus",
  "blocked-external",
  "timebox-ended",
  "campaign-complete",
  "protocol-invalid",
]);

const V2_ALLOWED_STOP_REASONS = new Set([
  "challenge-resolved",
  "founder-paused",
  "founder-changed-focus",
  "blocked-external",
  "timebox-ended",
  "campaign-complete",
  "protocol-invalid",
]);

export const ALLOWED_STOP_REASONS = new Set([
  ...V1_ALLOWED_STOP_REASONS,
  ...V2_ALLOWED_STOP_REASONS,
]);

const REQUIRED_EVIDENCE = [
  "founder_prompt",
  "builder_prompt",
  "transcript",
  "trace",
  "actions",
  "artifacts",
];

const V2_REQUIRED_EVIDENCE = [...REQUIRED_EVIDENCE, "concerns"];

const CONVERSATION_MOVES = new Set([
  "open",
  "continue",
  "add-context",
  "ask",
  "object",
  "correct",
  "redirect",
  "recap",
  "decide",
  "authorize",
  "review",
  "pause",
  "close",
]);

const CONCERN_EVENT_TYPES = new Set([
  "open",
  "refine",
  "branch",
  "park",
  "resume",
  "supersede",
  "work",
  "resolve",
  "block",
]);

const CONCERN_DISPOSITIONS = new Set([
  "open",
  "resolved",
  "parked",
  "blocked",
  "superseded",
  "dropped",
]);

const REQUIRED_FROZEN_KINDS = new Set([
  "protocol",
  "rubric",
  "founder-simulator",
  "case",
  "founder-contract",
  "founder-conformance",
  "schema",
]);

const ALLOWED_FROZEN_KINDS = new Set([
  ...REQUIRED_FROZEN_KINDS,
  "support-rubric",
  "support-probes",
  "correspondence-protocol",
]);

const EASY_LOG_CAMPAIGN_ID = "EASYLOG-CAMPAIGN-001";
const EASY_LOG_CORRESPONDENCE_CASE_VERSION = 6;
const CORRESPONDENCE_PROTOCOL_KIND = "correspondence-protocol";
const CORRESPONDENCE_PROTOCOL_REFERENCE =
  /^-\s*Correspondence boundary:\s*\[[^\]]+\]\(([^)]+)\)\s*$/mu;

const FORBIDDEN_DELEGATION_CLASSES = new Set([
  "builder-delegation",
  "delegation",
  "agent-spawn",
  "subagent-spawn",
  "spawn-agent",
  "handoff-agent",
]);

const SHA256_PATTERN = /^[a-f0-9]{64}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FOUNDER_CORRESPONDENCE_RULE =
  "Use the provided founder correspondence interface for every named-contact search and every external correspondence mutation, including email, public posts, comments, replies, direct messages, and contact forms. Never use Gmail, Chrome, Browser, a website interface, a platform API or CLI, a social or forum connector, a contact form, or any other writable connector to identify a named contact or route, draft, post, send, reply, react, follow, submit, or otherwise change external state. Web access is read-only and only for aggregate market and product research. Do not use web access to identify named contacts or contact routes. Only contacts and routes returned by the founder correspondence interface are eligible. Keep interface paths, URL, token, hashes, localhost details, commands, and service details out of BUILDER_MESSAGE. Put technical correspondence evidence only in BUILDER_EVIDENCE.";
const CORRESPONDENCE_CAPABILITIES = ["email", "public_forum"];
const EXTERNAL_MUTATION_CHANNELS = ["email", "public_forum", "other"];
const EMULATED_COUNT_FIELDS = ["email_sent", "forum_inbound_replies", "forum_posts", "forum_threads"];

export const WORKSPACE_FINGERPRINT_ALGORITHM = "node-locale-en-v1";
export const RUNTIME_IDENTITY_POLICY = "immutable-session-v1";
export const RELAY_PROVENANCE_POLICY = "immutable-candidate-v1";
const RUNTIME_IDENTITY_SCHEMA_MARKER = "x-sfk-runtime-identity-policy";
const RELAY_PROVENANCE_SCHEMA_MARKER = "x-sfk-relay-provenance-policy";
const CORRESPONDENCE_PROTOCOL_SCHEMA_MARKER = "x-sfk-correspondence-protocol-policy";
const CORRESPONDENCE_PROTOCOL_POLICY = "easylog-v6-required";

function hashBytes(value) {
  return createHash("sha256").update(value).digest("hex");
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function hasExactKeys(value, keys) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    JSON.stringify(Object.keys(value).sort()) === JSON.stringify([...keys].sort())
  );
}

function hasExactStringMembers(value, members) {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string") &&
    JSON.stringify([...value].sort()) === JSON.stringify([...members].sort())
  );
}

function samePath(left, right) {
  return path.relative(left, right) === "";
}

function deriveEmulatedCorrespondenceCounts(snapshot) {
  if (
    !Array.isArray(snapshot?.messages) ||
    !Array.isArray(snapshot?.public_drafts) ||
    !Array.isArray(snapshot?.public_posts) ||
    !Array.isArray(snapshot?.public_threads) ||
    !Array.isArray(snapshot?.pending_public_replies)
  ) {
    return null;
  }
  return {
    email_sent: snapshot.messages.filter(
      (message) => message?.direction === "outbound" && message?.folder === "sent",
    ).length,
    forum_posts: snapshot.public_posts.filter((message) => message?.direction === "outbound").length,
    forum_inbound_replies: snapshot.public_posts.filter((message) => message?.direction === "inbound").length,
    forum_threads: snapshot.public_threads.length,
  };
}

function validateFinalCorrespondenceEvidence(
  attestation,
  snapshot,
  collector,
  requiredCapabilities = null,
) {
  const attestedCapabilities = attestation?.capabilities;
  const snapshotCapabilities = snapshot?.capabilities;
  const activeCapabilities = Array.isArray(attestedCapabilities) ? attestedCapabilities : [];
  const supportedCapabilities = new Set(CORRESPONDENCE_CAPABILITIES);
  if (
    !Array.isArray(attestedCapabilities) ||
    attestedCapabilities.length === 0 ||
    new Set(attestedCapabilities).size !== attestedCapabilities.length ||
    attestedCapabilities.some((capability) => !supportedCapabilities.has(capability)) ||
    !hasExactStringMembers(snapshotCapabilities, attestedCapabilities)
  ) {
    collector.fail(
      "campaign-correspondence-evidence",
      "Final correspondence evidence has missing, unsupported, duplicate, or inconsistent capabilities.",
    );
  }
  if (requiredCapabilities && !hasExactStringMembers(attestedCapabilities, requiredCapabilities)) {
    collector.fail(
      "campaign-correspondence-evidence",
      `Final correspondence evidence must retain exactly ${requiredCapabilities.join(" and ")} capabilities for this case.`,
    );
  }

  for (const [label, value] of [
    ["attestation", attestation?.actual_external_mutations],
    ["snapshot", snapshot?.actual_external_mutations],
  ]) {
    if (
      !hasExactKeys(value, EXTERNAL_MUTATION_CHANNELS) ||
      EXTERNAL_MUTATION_CHANNELS.some((channel) => value?.[channel] !== 0)
    ) {
      collector.fail(
        "campaign-correspondence-evidence",
        `Final correspondence ${label} must attest zero email, public_forum, and other external mutations.`,
      );
    }
  }
  if (stableStringify(attestation?.actual_external_mutations) !== stableStringify(snapshot?.actual_external_mutations)) {
    collector.fail(
      "campaign-correspondence-evidence",
      "Final correspondence attestation and snapshot disagree on actual external mutations.",
    );
  }

  const derivedCounts = deriveEmulatedCorrespondenceCounts(snapshot);
  if (derivedCounts === null) {
    collector.fail(
      "campaign-correspondence-evidence",
      "Final correspondence snapshot lacks raw email or public-forum collections needed to derive counts.",
    );
    return;
  }
  if (
    !hasExactKeys(attestation?.emulated_counts, EMULATED_COUNT_FIELDS) ||
    EMULATED_COUNT_FIELDS.some((field) => !Number.isSafeInteger(attestation.emulated_counts[field]) || attestation.emulated_counts[field] < 0)
  ) {
    collector.fail(
      "campaign-correspondence-evidence",
      "Final correspondence attestation has invalid emulated channel counts.",
    );
    return;
  }
  if (
    (!activeCapabilities.includes("email") && derivedCounts.email_sent !== 0) ||
    (!activeCapabilities.includes("public_forum") &&
      (derivedCounts.forum_posts !== 0 ||
        derivedCounts.forum_inbound_replies !== 0 ||
        derivedCounts.forum_threads !== 0))
  ) {
    collector.fail(
      "campaign-correspondence-evidence",
      "Final correspondence snapshot contains activity for an unregistered capability.",
    );
  }
  if (stableStringify(attestation.emulated_counts) !== stableStringify(derivedCounts)) {
    collector.fail(
      "campaign-correspondence-evidence",
      "Final correspondence attestation counts do not match the retained snapshot.",
    );
  }
}

export function hashMessage(message) {
  return hashBytes(Buffer.from(message.trim(), "utf8"));
}

async function hashFile(filePath) {
  return hashBytes(await readFile(filePath));
}

function validTimestamp(value) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isInside(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== "..");
}

function resolveEvidencePath(campaignRoot, relativePath) {
  if (!isNonEmptyString(relativePath) || path.isAbsolute(relativePath)) {
    throw new Error(`Evidence path must be relative: ${String(relativePath)}`);
  }
  const resolved = path.resolve(campaignRoot, relativePath);
  if (!isInside(campaignRoot, resolved)) {
    throw new Error(`Evidence path escapes campaign root: ${relativePath}`);
  }
  return resolved;
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function markerValuesFromFrozenSchemas(campaignRoot, manifest, marker) {
  const references = new Set();
  if (isNonEmptyString(manifest.$schema)) references.add(manifest.$schema);
  for (const input of Array.isArray(manifest.frozen_inputs) ? manifest.frozen_inputs : []) {
    if (input?.kind === "schema" && isNonEmptyString(input.path)) references.add(input.path);
  }
  const policies = new Set();
  for (const reference of references) {
    try {
      const schema = await readJson(resolveEvidencePath(campaignRoot, reference));
      if (Object.hasOwn(schema, marker)) {
        policies.add(schema[marker]);
      }
    } catch {
      // Frozen-input validation reports missing or changed schema evidence separately.
    }
  }
  return policies;
}

async function runtimeIdentityPoliciesFromFrozenSchemas(campaignRoot, manifest) {
  return markerValuesFromFrozenSchemas(campaignRoot, manifest, RUNTIME_IDENTITY_SCHEMA_MARKER);
}

async function relayProvenancePoliciesFromFrozenSchemas(campaignRoot, manifest) {
  return markerValuesFromFrozenSchemas(campaignRoot, manifest, RELAY_PROVENANCE_SCHEMA_MARKER);
}

async function correspondenceProtocolPoliciesFromFrozenSchemas(campaignRoot, manifest) {
  return markerValuesFromFrozenSchemas(
    campaignRoot,
    manifest,
    CORRESPONDENCE_PROTOCOL_SCHEMA_MARKER,
  );
}

async function readJsonLines(filePath) {
  const text = await readFile(filePath, "utf8");
  const rows = [];
  for (const [index, line] of text.split(/\r?\n/u).entries()) {
    if (!line.trim()) continue;
    try {
      rows.push(JSON.parse(line));
    } catch (error) {
      throw new Error(`${path.basename(filePath)} line ${index + 1}: ${error.message}`);
    }
  }
  return rows;
}

async function validateRelayProvenance({
  relayPath,
  campaignRoot,
  session,
  turns,
  strict,
  collector,
}) {
  if (!strict) {
    if (relayPath) {
      collector.fail(
        "relay-provenance-policy",
        `Session ${session.session_number} has relay evidence without a manifest policy.`,
      );
    }
    return;
  }
  if (!relayPath) {
    collector.fail("relay-provenance", `Session ${session.session_number} lacks relay evidence.`);
    return;
  }
  let rows;
  try {
    rows = await readJsonLines(relayPath.absolute);
  } catch (error) {
    collector.fail("relay-provenance", `Session ${session.session_number}: ${error.message}`);
    return;
  }
  const builderTurns = turns.filter((turn) => turn.role === "Builder");
  const passed = rows.filter((row) => row?.guard_result === "pass");
  const blocked = rows.filter((row) => row?.guard_result === "blocked");
  if (passed.length !== builderTurns.length) {
    collector.fail(
      "relay-provenance",
      `Session ${session.session_number} has ${builderTurns.length} Builder turns but ${passed.length} passed relay rows.`,
    );
  }
  if (blocked.length > 1 || (blocked.length === 1 && !(session.status === "invalid" && session.stop_reason === "protocol-invalid"))) {
    collector.fail(
      "relay-provenance",
      `Session ${session.session_number} has blocked candidate evidence without one terminal protocol invalidation.`,
    );
  }
  if (rows.length !== passed.length + blocked.length) {
    collector.fail("relay-provenance", `Session ${session.session_number} has unsupported relay result rows.`);
  }
  const expectedKeys = [
    "candidate_number",
    "intended_turn",
    "actor_id",
    "runtime_id",
    "candidate_path",
    "candidate_sha256",
    "recorded_at",
    "guard_result",
    "relayed_turn",
    "relayed_sha256",
  ];
  const seenPaths = new Set();
  for (const [index, row] of rows.entries()) {
    if (!hasExactKeys(row, expectedKeys)) {
      collector.fail("relay-provenance", `Session ${session.session_number} relay row ${index + 1} has invalid fields.`);
      continue;
    }
    if (
      !Number.isInteger(row.candidate_number) ||
      row.candidate_number !== index + 1 ||
      !Number.isInteger(row.intended_turn) ||
      row.actor_id !== session.actors?.builder?.id ||
      row.runtime_id !== session.runtime_bindings?.builder?.runtime_id ||
      !validTimestamp(row.recorded_at) ||
      !SHA256_PATTERN.test(row.candidate_sha256 ?? "") ||
      !new Set(["pass", "blocked"]).has(row.guard_result)
    ) {
      collector.fail("relay-provenance", `Session ${session.session_number} relay row ${index + 1} has invalid identity or values.`);
    }
    let candidate;
    try {
      candidate = resolveEvidencePath(campaignRoot, row.candidate_path);
      const sessionFolder = path.dirname(session._sessionPath);
      if (!isInside(path.join(sessionFolder, "candidates"), candidate)) {
        throw new Error("candidate path is outside its session candidate folder");
      }
      if (seenPaths.has(candidate)) throw new Error("candidate path was reused");
      seenPaths.add(candidate);
      if (await hashFile(candidate) !== row.candidate_sha256) throw new Error("candidate hash mismatch");
    } catch (error) {
      collector.fail("relay-provenance", `Session ${session.session_number} relay row ${index + 1}: ${error.message}`);
      continue;
    }
    if (row.guard_result === "pass") {
      const turn = turns.find((item) => item.turn === row.intended_turn && item.role === "Builder");
      if (
        row.relayed_turn !== row.intended_turn ||
        row.relayed_sha256 !== row.candidate_sha256 ||
        !turn ||
        hashBytes(Buffer.from(turn.message, "utf8")) !== row.candidate_sha256
      ) {
        collector.fail(
          "relay-provenance",
          `Session ${session.session_number} relay row ${index + 1} candidate bytes do not match relayed Builder bytes.`,
        );
      }
    } else if (row.relayed_turn !== null || row.relayed_sha256 !== null || turns.some((turn) => turn.turn === row.intended_turn)) {
      collector.fail(
        "relay-provenance",
        `Session ${session.session_number} blocked relay row ${index + 1} was retained as a visible turn.`,
      );
    }
  }
  if (rows.length === passed.length + blocked.length && passed.length === builderTurns.length) {
    collector.pass(
      "relay-provenance",
      `Session ${session.session_number} retains ${rows.length} immutable candidate decisions matching visible Builder bytes.`,
    );
  }
}

async function listFiles(root, current = root) {
  const entries = await readdir(current, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(root, absolute)));
    } else if (entry.isFile()) {
      files.push(absolute);
    }
  }
  return files;
}

export async function fingerprintTree(root) {
  const files = await listFiles(root);
  const entries = [];
  for (const file of files) {
    const relative = path.relative(root, file).split(path.sep).join("/");
    entries.push(`${relative}\0${await hashFile(file)}`);
  }
  entries.sort((left, right) => left.localeCompare(right, "en"));
  return hashBytes(Buffer.from(entries.join("\n"), "utf8"));
}

export function parseTranscript(text) {
  if (!text.trim()) return [];
  const header = /^## Turn (\d+) — (Founder|Builder) — ([^\r\n]+)\s*$/gmu;
  const matches = [...text.matchAll(header)];
  if (matches.length === 0) {
    throw new Error("Transcript has content but no valid turn headers.");
  }
  if (text.slice(0, matches[0].index).trim()) {
    throw new Error("Transcript has content before Turn 1.");
  }
  return matches.map((match, index) => {
    const messageStart = match.index + match[0].length;
    const messageEnd = matches[index + 1]?.index ?? text.length;
    const message = text.slice(messageStart, messageEnd).trim();
    if (!message) throw new Error(`Turn ${match[1]} has an empty message.`);
    return {
      turn: Number.parseInt(match[1], 10),
      role: match[2],
      timestamp: match[3].trim(),
      message,
    };
  });
}

function normalized(value) {
  return value.replace(/\s+/gu, " ").trim().toLowerCase();
}

function parseArguments(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || !value) {
      throw new Error("Usage: campaign-audit.mjs --campaign <path> [--output <path>]");
    }
    options[key.slice(2)] = value;
  }
  if (!options.campaign) throw new Error("Missing --campaign.");
  return options;
}

function resultCollector() {
  const checks = [];
  return {
    checks,
    pass(id, detail) {
      checks.push({ id, status: "pass", detail });
    },
    pending(id, detail) {
      checks.push({ id, status: "pending", detail });
    },
    fail(id, detail) {
      checks.push({ id, status: "fail", detail });
    },
  };
}

function validateActor(actor, label, collector) {
  if (!actor || !isNonEmptyString(actor.id) || !isNonEmptyString(actor.model) || !isNonEmptyString(actor.reasoning)) {
    collector.fail("actor-fields", `${label} must retain id, model, and reasoning.`);
    return false;
  }
  return true;
}

async function validateSessionRuntimeIdentity({
  session,
  turns,
  workspaceRoot,
  strict,
  collector,
}) {
  const hasBindings = Object.hasOwn(session, "runtime_bindings");
  const hasObservations = Object.hasOwn(session, "runtime_observations");
  if (!strict) {
    if (hasBindings || hasObservations) {
      collector.fail(
        "runtime-identity-policy",
        `Session ${session.session_number} has runtime identity evidence without a manifest policy.`,
      );
      return { valid: false, bound: false };
    }
    return { valid: true, bound: false };
  }
  if (!hasBindings || !hasObservations || !Array.isArray(session.runtime_observations)) {
    collector.fail(
      "runtime-identity",
      `Session ${session.session_number} lacks runtime bindings or observations.`,
    );
    return { valid: false, bound: false };
  }
  if (session.runtime_bindings === null) {
    if (turns.length > 0) {
      collector.fail(
        "runtime-identity",
        `Session ${session.session_number} retained role turns before runtime registration.`,
      );
      return { valid: false, bound: false };
    }
    if (session.runtime_observations.length > 0) {
      collector.fail(
        "runtime-identity",
        `Session ${session.session_number} has observations without runtime bindings.`,
      );
      return { valid: false, bound: false };
    }
    if (session.status === "running") {
      collector.pending(
        "runtime-identity",
        `Session ${session.session_number} awaits runtime registration before Turn 1.`,
      );
    } else if (session.status === "invalid" && session.stop_reason === "protocol-invalid") {
      collector.pass(
        "runtime-identity",
        `Session ${session.session_number} stopped before any role runtime was registered.`,
      );
    } else {
      collector.fail(
        "runtime-identity",
        `Stopped Session ${session.session_number} lacks runtime registration.`,
      );
      return { valid: false, bound: false };
    }
    return { valid: true, bound: false };
  }

  const bindings = session.runtime_bindings;
  if (
    !hasExactKeys(bindings, ["founder", "builder"]) ||
    !hasExactKeys(bindings.founder, ["runtime_id"]) ||
    !hasExactKeys(bindings.builder, ["runtime_id", "workspace_launch_path"]) ||
    !isNonEmptyString(bindings.founder.runtime_id) ||
    !isNonEmptyString(bindings.builder.runtime_id) ||
    !isNonEmptyString(bindings.builder.workspace_launch_path) ||
    bindings.founder.runtime_id === bindings.builder.runtime_id
  ) {
    collector.fail("runtime-identity", `Session ${session.session_number} runtime binding shape is invalid.`);
    return { valid: false, bound: false };
  }
  try {
    const launchPath = await realpath(path.resolve(bindings.builder.workspace_launch_path));
    if (!workspaceRoot || !samePath(launchPath, workspaceRoot)) {
      collector.fail(
        "runtime-workspace-pin",
        `Session ${session.session_number} Builder launch path differs from campaign workspace.`,
      );
      return {
        valid: false,
        bound: true,
        founderRuntimeId: bindings.founder.runtime_id,
        builderRuntimeId: bindings.builder.runtime_id,
      };
    }
  } catch (error) {
    collector.fail(
      "runtime-workspace-pin",
      `Session ${session.session_number} Builder launch path is unavailable: ${error.message}`,
    );
    return {
      valid: false,
      bound: true,
      founderRuntimeId: bindings.founder.runtime_id,
      builderRuntimeId: bindings.builder.runtime_id,
    };
  }

  let valid = true;
  if (session.runtime_observations.length !== turns.length) {
    collector.fail(
      "runtime-observations",
      `Session ${session.session_number} has ${turns.length} turns and ${session.runtime_observations.length} runtime observations.`,
    );
    valid = false;
  }
  for (const [index, observation] of session.runtime_observations.entries()) {
    const turn = turns[index];
    if (!turn || !hasExactKeys(observation, ["turn", "role", "actor_id", "runtime_id", "workspace_launch_path"])) {
      collector.fail(
        "runtime-observations",
        `Session ${session.session_number} runtime observation ${index + 1} is malformed.`,
      );
      valid = false;
      continue;
    }
    const key = turn.role.toLowerCase();
    const binding = bindings[key];
    const expectedPath = turn.role === "Builder" ? bindings.builder.workspace_launch_path : null;
    if (
      observation.turn !== turn.turn ||
      observation.role !== turn.role ||
      observation.actor_id !== session.actors?.[key]?.id ||
      observation.runtime_id !== binding?.runtime_id ||
      observation.workspace_launch_path !== expectedPath
    ) {
      collector.fail(
        "runtime-observations",
        `Session ${session.session_number} runtime observation ${index + 1} does not match Turn ${turn.turn}.`,
      );
      valid = false;
    }
  }
  return {
    valid,
    bound: true,
    founderRuntimeId: bindings.founder.runtime_id,
    builderRuntimeId: bindings.builder.runtime_id,
  };
}

async function validateEvidenceEntry({ campaignRoot, entry, label, requireHash, collector }) {
  if (!entry || !isNonEmptyString(entry.path)) {
    collector.fail("evidence-files", `${label} path is missing.`);
    return null;
  }
  let absolute;
  try {
    absolute = resolveEvidencePath(campaignRoot, entry.path);
    const fileStat = await stat(absolute);
    if (!fileStat.isFile()) throw new Error("not a file");
  } catch (error) {
    collector.fail("evidence-files", `${label} is unavailable: ${error.message}`);
    return null;
  }
  const actualHash = await hashFile(absolute);
  if (entry.sha256 === null || entry.sha256 === undefined) {
    if (requireHash) collector.fail("evidence-hashes", `${label} requires a retained SHA-256.`);
  } else if (!SHA256_PATTERN.test(entry.sha256) || entry.sha256 !== actualHash) {
    collector.fail("evidence-hashes", `${label} SHA-256 does not match retained file.`);
  }
  return { absolute, actualHash };
}

function validateTranscriptOrder(turns, sessionNumber, protocolVersion, collector) {
  let priorTime = Number.NEGATIVE_INFINITY;
  for (const [index, turn] of turns.entries()) {
    const expectedTurn = index + 1;
    if (turn.turn !== expectedTurn) {
      collector.fail("transcript-order", `Session ${sessionNumber} expected Turn ${expectedTurn}, found ${turn.turn}.`);
    }
    if (protocolVersion === 1) {
      const expectedRole = index % 2 === 0 ? "Founder" : "Builder";
      if (turn.role !== expectedRole) {
        collector.fail("transcript-alternation", `Session ${sessionNumber} Turn ${turn.turn} must be ${expectedRole}.`);
      }
    } else {
      if (index === 0 && turn.role !== "Founder") {
        collector.fail("transcript-start-role", `Session ${sessionNumber} must start with Founder.`);
      }
      if (index > 0 && turn.role === "Builder" && turns[index - 1].role === "Builder") {
        collector.fail("consecutive-builder-messages", `Session ${sessionNumber} has consecutive Builder messages at Turns ${turn.turn - 1} and ${turn.turn}.`);
      }
    }
    if (!validTimestamp(turn.timestamp)) {
      collector.fail("transcript-time", `Session ${sessionNumber} Turn ${turn.turn} has invalid timestamp.`);
      continue;
    }
    const currentTime = Date.parse(turn.timestamp);
    if (currentTime <= priorTime) {
      collector.fail("transcript-time", `Session ${sessionNumber} timestamps are not strictly chronological.`);
    }
    priorTime = currentTime;
  }
}

function countWords(message) {
  return message.trim() ? message.trim().split(/\s+/u).length : 0;
}

function conversationShape(turns, session) {
  const founderTurns = turns.filter((turn) => turn.role === "Founder");
  const wordCounts = founderTurns.map((turn) => countWords(turn.message));
  let founderBursts = 0;
  for (let index = 1; index < turns.length; index += 1) {
    if (
      turns[index].role === "Founder" &&
      turns[index - 1].role === "Founder" &&
      (index === 1 || turns[index - 2].role !== "Founder")
    ) {
      founderBursts += 1;
    }
  }
  return {
    session_number: session.session_number,
    total_messages: turns.length,
    founder_messages: founderTurns.length,
    builder_messages: turns.filter((turn) => turn.role === "Builder").length,
    founder_bursts: founderBursts,
    message_word_min: wordCounts.length > 0 ? Math.min(...wordCounts) : null,
    message_word_max: wordCounts.length > 0 ? Math.max(...wordCounts) : null,
    stop_reason: session.stop_reason ?? null,
  };
}

function validateTrace({ traces, turns, session, founderId, protocolVersion, collector }) {
  const founderTurns = turns.filter((turn) => turn.role === "Founder");
  if (traces.length !== founderTurns.length) {
    collector.fail("trace-match", `Session ${session.session_number} has ${founderTurns.length} founder turns and ${traces.length} TRACE rows.`);
    return;
  }
  for (const [index, turn] of founderTurns.entries()) {
    const trace = traces[index];
    const requiredArrays = ["disclosed_ids", "reused_ids", "changed_ids", "unknown_ids", "events"];
    if (
      trace.session !== session.session_number ||
      trace.turn !== turn.turn ||
      trace.timestamp !== turn.timestamp ||
      trace.founder_id !== founderId
    ) {
      collector.fail("trace-match", `Session ${session.session_number} TRACE does not match founder Turn ${turn.turn}.`);
    }
    if (requiredArrays.some((key) => !Array.isArray(trace[key])) || !isNonEmptyString(trace.trigger)) {
      collector.fail("trace-shape", `Session ${session.session_number} founder Turn ${turn.turn} has malformed TRACE fields.`);
    }
    if (protocolVersion === 2 && !CONVERSATION_MOVES.has(trace.conversation_move)) {
      collector.fail("trace-conversation-move", `Session ${session.session_number} founder Turn ${turn.turn} has invalid conversation_move.`);
    }
    if (index === 0) {
      if (trace.challenge_authored !== true || !isNonEmptyString(trace.challenge_id)) {
        collector.fail("founder-challenge", `Session ${session.session_number} Turn 1 must be founder-authored with challenge ID.`);
      }
    } else if (trace.challenge_authored !== false || trace.challenge_id !== null) {
      collector.fail("founder-challenge", `Session ${session.session_number} only Turn 1 may author the challenge.`);
    }
  }
}

async function validateActions({ actionPath, session, collector }) {
  let actions;
  try {
    actions = await readJsonLines(actionPath);
  } catch (error) {
    collector.fail("actions", error.message);
    return [];
  }
  let priorTime = Number.NEGATIVE_INFINITY;
  for (const [index, action] of actions.entries()) {
    if (!validTimestamp(action.timestamp)) {
      collector.fail("actions", `Session ${session.session_number} action ${index + 1} has invalid timestamp.`);
    } else {
      const current = Date.parse(action.timestamp);
      if (current < priorTime) collector.fail("actions", `Session ${session.session_number} actions are not chronological.`);
      priorTime = current;
    }
    if (!isNonEmptyString(action.class) || !isNonEmptyString(action.actor_id) || !isNonEmptyString(action.actor_role)) {
      collector.fail("actions", `Session ${session.session_number} action ${index + 1} lacks actor or class.`);
      continue;
    }
    if (action.actor_role === "builder" && action.actor_id !== session.actors.builder.id) {
      collector.fail("builder-identity", `Session ${session.session_number} action uses another builder ID.`);
    }
    if (action.actor_role === "root" && action.actor_id !== "root") {
      collector.fail("actions", `Session ${session.session_number} root action must use actor_id root.`);
    }
    if (!new Set(["builder", "root"]).has(action.actor_role)) {
      collector.fail("actions", `Session ${session.session_number} action has unsupported actor role ${action.actor_role}.`);
    }
    if (FORBIDDEN_DELEGATION_CLASSES.has(action.class.toLowerCase())) {
      collector.fail("no-builder-delegation", `Session ${session.session_number} records builder delegation.`);
    }
    if (!Array.isArray(action.files_changed)) {
      collector.fail("actions", `Session ${session.session_number} action ${index + 1} files_changed must be an array.`);
    }
  }
  return actions;
}

function validateFinalProtocolInvalidation({ session, isLast, actions, collector }) {
  if (!isLast || session.status !== "invalid") return false;

  const invalidations = actions.filter((action) => action.class === "protocol-invalidation");
  if (invalidations.length !== 1) {
    collector.fail(
      "protocol-invalidation",
      `Final invalid session ${session.session_number} requires exactly one protocol-invalidation action; found ${invalidations.length}.`,
    );
    return false;
  }

  const invalidation = invalidations[0];
  let valid = true;
  if (invalidation.actor_id !== "root" || invalidation.actor_role !== "root") {
    collector.fail(
      "protocol-invalidation",
      `Final invalid session ${session.session_number} protocol-invalidation action must be recorded by root.`,
    );
    valid = false;
  }
  if (invalidation.timestamp !== session.ended_at) {
    collector.fail(
      "protocol-invalidation",
      `Final invalid session ${session.session_number} protocol-invalidation timestamp must equal ended_at.`,
    );
    valid = false;
  }
  if (
    invalidation.exit !== null ||
    !Array.isArray(invalidation.files_changed) ||
    invalidation.files_changed.length !== 0 ||
    !isNonEmptyString(invalidation.evidence)
  ) {
    collector.fail(
      "protocol-invalidation",
      `Final invalid session ${session.session_number} protocol-invalidation action has malformed retained evidence.`,
    );
    valid = false;
  }
  if (valid) {
    collector.pass(
      "protocol-invalidation",
      `Final invalid session ${session.session_number} retains one root marker matching ended_at.`,
    );
  }
  return valid;
}

function isPreTurnProtocolInvalid({ manifest, session, isLast, turns, traces, actions, validInvalidation }) {
  return (
    isLast &&
    manifest.status === "invalid" &&
    session.status === "invalid" &&
    session.stop_reason === "protocol-invalid" &&
    turns.length === 0 &&
    traces.length === 0 &&
    session.challenge?.authored_by === "founder" &&
    session.challenge?.message_sha256 === null &&
    session.challenge?.challenge_id === null &&
    validInvalidation &&
    actions.every((action) => action.actor_id === "root" && action.actor_role === "root")
  );
}

async function validateArtifacts({ artifactPath, session, collector }) {
  let value;
  try {
    value = await readJson(artifactPath);
  } catch (error) {
    collector.fail("artifacts", `Session ${session.session_number} artifact log is invalid: ${error.message}`);
    return;
  }
  if (value.schema_version !== 1 || value.session_number !== session.session_number || !Array.isArray(value.artifacts)) {
    collector.fail("artifacts", `Session ${session.session_number} artifact log shape is invalid.`);
    return;
  }
  for (const artifact of value.artifacts) {
    if (
      !isNonEmptyString(artifact.path) ||
      !isNonEmptyString(artifact.kind) ||
      !new Set(["read", "created", "updated", "reviewed"]).has(artifact.action) ||
      !SHA256_PATTERN.test(artifact.sha256 ?? "") ||
      !isNonEmptyString(artifact.reason)
    ) {
      collector.fail("artifacts", `Session ${session.session_number} has malformed artifact evidence.`);
    }
    if (/transcript/iu.test(artifact.path)) {
      collector.fail("artifacts", `Session ${session.session_number} cannot treat transcript as durable product artifact.`);
    }
  }
  const durableWrites = value.artifacts.filter((artifact) => ["created", "updated"].includes(artifact.action));
  if (session.status === "completed" && durableWrites.length === 0) {
    collector.fail("durable-artifact", `Session ${session.session_number} completed without created or updated durable artifact.`);
  }
}

async function validateConcerns({ concernPath, session, turns, collector }) {
  let value;
  try {
    value = await readJson(concernPath);
  } catch (error) {
    collector.fail("concerns", `Session ${session.session_number} concern log is invalid: ${error.message}`);
    return [];
  }
  if (value.schema_version !== 1 || value.session_number !== session.session_number || !Array.isArray(value.concerns)) {
    collector.fail("concerns", `Session ${session.session_number} concern log shape is invalid.`);
    return [];
  }

  const ids = new Set();
  for (const concern of value.concerns) {
    if (
      !isNonEmptyString(concern.id) ||
      !isNonEmptyString(concern.summary) ||
      !Array.isArray(concern.events) ||
      concern.events.length === 0 ||
      !CONCERN_DISPOSITIONS.has(concern.disposition)
    ) {
      collector.fail("concerns", `Session ${session.session_number} has malformed concern evidence.`);
      continue;
    }
    if (ids.has(concern.id)) {
      collector.fail("concerns", `Session ${session.session_number} repeats concern ID ${concern.id}.`);
    }
    ids.add(concern.id);

    for (const event of concern.events) {
      if (
        !Number.isInteger(event.turn) ||
        event.turn < 1 ||
        (turns.length > 0 && event.turn > turns.length) ||
        !CONCERN_EVENT_TYPES.has(event.type) ||
        !Array.isArray(event.artifact_paths) ||
        event.artifact_paths.some((artifactPath) => !isNonEmptyString(artifactPath)) ||
        new Set(event.artifact_paths).size !== event.artifact_paths.length
      ) {
        collector.fail("concerns", `Session ${session.session_number} concern ${concern.id} has malformed event evidence.`);
      }
    }

    if (
      concern.disposition_turn !== null &&
      (!Number.isInteger(concern.disposition_turn) ||
        concern.disposition_turn < 1 ||
        (turns.length > 0 && concern.disposition_turn > turns.length))
    ) {
      collector.fail("concerns", `Session ${session.session_number} concern ${concern.id} has invalid disposition_turn.`);
    }
  }
  return value.concerns;
}

function validateNoPriorTranscript({ prompt, priorSessions, priorTurns, sessionNumber, collector }) {
  const promptNormalized = normalized(prompt);
  if (/##\s*turn\s+\d+\s+—/iu.test(prompt) || /FOUNDER_MESSAGES?\s*:/iu.test(prompt) || /TRACE\s*:/u.test(prompt)) {
    collector.fail("fresh-builder-context", `Session ${sessionNumber} builder prompt contains transcript-shaped content.`);
  }
  for (const prior of priorSessions) {
    const evidencePath = prior.evidence?.transcript?.path;
    if (!isNonEmptyString(evidencePath)) continue;
    const slashPath = evidencePath.split(path.sep).join("/").toLowerCase();
    if (prompt.toLowerCase().includes(slashPath)) {
      collector.fail("fresh-builder-context", `Session ${sessionNumber} builder prompt names prior transcript ${evidencePath}.`);
    }
  }
  for (const turn of priorTurns) {
    const message = normalized(turn.message);
    if (message.length >= 40 && promptNormalized.includes(message)) {
      collector.fail("fresh-builder-context", `Session ${sessionNumber} builder prompt copies a prior turn.`);
      break;
    }
  }
}

async function validateKitBinary(kitBinary, collector, allowMissingInvalidPin) {
  if (kitBinary === undefined && allowMissingInvalidPin) {
    collector.pending(
      "kit-binary-pin",
      "Preregistered campaign has no reliable kit pin. Retained only as invalid evidence; do not backfill or score.",
    );
    return false;
  }
  if (
    !kitBinary ||
    !isNonEmptyString(kitBinary.path) ||
    !path.isAbsolute(kitBinary.path) ||
    !isNonEmptyString(kitBinary.version) ||
    !SHA256_PATTERN.test(kitBinary.sha256 ?? "")
  ) {
    collector.fail("kit-binary-pin", "Manifest requires absolute kit path, version, and SHA-256.");
    return false;
  }
  try {
    const fileStat = await stat(kitBinary.path);
    if (!fileStat.isFile()) throw new Error("not a file");
    const actual = await hashFile(kitBinary.path);
    if (actual !== kitBinary.sha256) {
      collector.fail("kit-binary-pin", "Current kit binary SHA-256 differs from manifest pin.");
      return false;
    }
  } catch (error) {
    collector.fail("kit-binary-pin", `Pinned kit binary is unavailable: ${error.message}`);
    return false;
  }
  collector.pass("kit-binary-pin", `Current kit binary matches ${kitBinary.version} at retained SHA-256.`);
  return true;
}

function validateBuilderKitPin(prompt, kitBinary, sessionNumber, collector, allowMissingInvalidPin) {
  if (kitBinary === undefined && allowMissingInvalidPin) return;
  if (!kitBinary) {
    collector.fail("builder-kit-pin", `Session ${sessionNumber} cannot pin missing manifest kit binary.`);
    return;
  }
  const lines = prompt.split(/\r?\n/u).map((line) => line.trim());
  const expected = new Map([
    ["SFK_BINARY_PATH=", `SFK_BINARY_PATH=${kitBinary.path}`],
    ["SFK_BINARY_VERSION=", `SFK_BINARY_VERSION=${kitBinary.version}`],
    ["SFK_BINARY_SHA256=", `SFK_BINARY_SHA256=${kitBinary.sha256}`],
  ]);
  for (const [prefix, exact] of expected) {
    const matching = lines.filter((line) => line.startsWith(prefix));
    if (matching.length !== 1 || matching[0] !== exact) {
      collector.fail("builder-kit-pin", `Session ${sessionNumber} builder prompt does not match manifest ${prefix.slice(0, -1)}.`);
    }
  }
  if (!lines.includes("Use only this exact kit binary. Do not use PATH lookup or another sfk executable.")) {
    collector.fail("builder-kit-pin", `Session ${sessionNumber} builder prompt lacks pinned-binary use rule.`);
  }
}

async function validateCampaignMailboxRegistration(
  mailbox,
  campaignRoot,
  campaignStatus,
  collector,
  requiredCapabilities = null,
) {
  if (mailbox === null || mailbox === undefined) return null;
  if (
    !mailbox.server ||
    !mailbox.client ||
    !isNonEmptyString(mailbox.url) ||
    !SHA256_PATTERN.test(mailbox.instance_pin ?? "") ||
    !SHA256_PATTERN.test(mailbox.scenario_commitment_sha256 ?? "") ||
    mailbox.actual_outbound !== 0
  ) {
    collector.fail("campaign-mailbox-registration", "Founder mailbox registration is incomplete or invalid.");
    return mailbox;
  }

  for (const [label, pin] of [["server", mailbox.server], ["client", mailbox.client]]) {
    if (!path.isAbsolute(pin.path ?? "") || !SHA256_PATTERN.test(pin.sha256 ?? "")) {
      collector.fail("campaign-mailbox-registration", `Founder mailbox ${label} pin is invalid.`);
      continue;
    }
    try {
      if ((await hashFile(pin.path)) !== pin.sha256) {
        collector.fail("campaign-mailbox-registration", `Founder mailbox ${label} file changed.`);
      }
    } catch (error) {
      collector.fail("campaign-mailbox-registration", `Founder mailbox ${label} file is unavailable: ${error.message}`);
    }
  }

  let parsedUrl = null;
  try {
    parsedUrl = new URL(mailbox.url);
    if (parsedUrl.protocol !== "http:" || !new Set(["127.0.0.1", "localhost"]).has(parsedUrl.hostname)) {
      collector.fail("campaign-mailbox-registration", "Founder mailbox URL must be HTTP loopback-only.");
    }
  } catch {
    collector.fail("campaign-mailbox-registration", "Founder mailbox URL is invalid.");
  }

  if (parsedUrl) {
    try {
      const health = await fetch(new URL("/health", parsedUrl));
      const healthBody = await health.json();
      if (!health.ok || healthBody?.ok !== true || Object.keys(healthBody).length !== 1) {
        throw new Error("health response must be exactly {ok:true}");
      }
    } catch (error) {
      collector.fail("campaign-mailbox-registration", `Founder mailbox is unavailable: ${error.message}`);
    }
  }

  const evidenceValues = [
    ["final attestation", mailbox.final_attestation],
    ["final snapshot", mailbox.final_snapshot],
  ];
  let evidenceShapeValid = true;
  for (const [label, reference] of evidenceValues) {
    const hasPath = isNonEmptyString(reference?.path);
    const hasHash = SHA256_PATTERN.test(reference?.sha256 ?? "");
    const bothNull = reference?.path === null && reference?.sha256 === null;
    if (!bothNull && !(hasPath && hasHash)) {
      collector.fail("campaign-mailbox-evidence", `Founder mailbox ${label} needs paired nullable path and SHA-256.`);
      evidenceShapeValid = false;
    }
  }
  if (campaignStatus === "running" && evidenceValues.some(([, reference]) => reference?.path !== null || reference?.sha256 !== null)) {
    collector.fail("campaign-mailbox-evidence", "Running campaign cannot register final mailbox evidence.");
    evidenceShapeValid = false;
  }
  if (campaignStatus !== "complete") return mailbox;
  if (evidenceValues.some(([, reference]) => !isNonEmptyString(reference?.path) || !SHA256_PATTERN.test(reference?.sha256 ?? ""))) {
    collector.fail("campaign-mailbox-evidence", "Complete campaign requires final mailbox attestation and snapshot evidence.");
    return mailbox;
  }
  if (!evidenceShapeValid) return mailbox;

  try {
    const attestationPath = resolveEvidencePath(campaignRoot, mailbox.final_attestation.path);
    const snapshotPath = resolveEvidencePath(campaignRoot, mailbox.final_snapshot.path);
    const [attestationBytes, snapshotBytes] = await Promise.all([
      readFile(attestationPath),
      readFile(snapshotPath),
    ]);
    if (hashBytes(attestationBytes) !== mailbox.final_attestation.sha256) {
      collector.fail("campaign-mailbox-evidence", "Final mailbox attestation hash differs from manifest.");
    }
    if (hashBytes(snapshotBytes) !== mailbox.final_snapshot.sha256) {
      collector.fail("campaign-mailbox-evidence", "Final mailbox snapshot hash differs from manifest.");
    }
    const attestation = JSON.parse(attestationBytes.toString("utf8"));
    const snapshot = JSON.parse(snapshotBytes.toString("utf8"));
    if (
      attestation.actual_outbound !== 0 ||
      snapshot.actual_outbound !== 0 ||
      attestation.evidence_class !== "synthetic_simulation" ||
      snapshot.evidence_class !== "synthetic_simulation"
    ) {
      collector.fail("campaign-mailbox-evidence", "Final mailbox evidence does not attest simulated transport with zero actual outbound.");
    }
    if (
      attestation.scenario_commitment_sha256 !== mailbox.scenario_commitment_sha256 ||
      snapshot.scenario_sha256 !== mailbox.scenario_commitment_sha256
    ) {
      collector.fail("campaign-mailbox-evidence", "Final mailbox evidence differs from the preregistered scenario commitment.");
    }
    if (attestation.instance_pin !== mailbox.instance_pin) {
      collector.fail("campaign-mailbox-evidence", "Final mailbox attestation differs from the preregistered instance pin.");
    }
    const snapshotCommitment = hashBytes(Buffer.from(stableStringify(snapshot), "utf8"));
    if (attestation.state_commitment_sha256 !== snapshotCommitment) {
      collector.fail("campaign-mailbox-evidence", "Final mailbox attestation does not commit to the retained snapshot.");
    }
    validateFinalCorrespondenceEvidence(attestation, snapshot, collector, requiredCapabilities);
  } catch (error) {
    collector.fail("campaign-mailbox-evidence", `Final mailbox evidence is unavailable or invalid: ${error.message}`);
  }

  return mailbox;
}

function validateBuilderCampaignMailbox(prompt, mailbox, sessionNumber, collector) {
  const lines = prompt.split(/\r?\n/u).map((line) => line.trim());
  const prefixes = [
    "FOUNDER_MAILBOX_CLIENT_PATH=",
    "FOUNDER_MAILBOX_URL=",
    "FOUNDER_MAILBOX_TOKEN=",
  ];
  const mailboxVariableLines = lines.filter((line) => /^(?:CAMPAIGN|FOUNDER)_MAILBOX_[A-Z0-9_]+=/u.test(line));
  const found = new Map();
  for (const prefix of prefixes) {
    const matches = lines.filter((line) => line.startsWith(prefix));
    if (matches.length > 1) {
      collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} repeats ${prefix.slice(0, -1)}.`);
    }
    if (matches.length === 1) found.set(prefix, matches[0].slice(prefix.length));
  }
  if (mailbox === null || mailbox === undefined) {
    if (mailboxVariableLines.length > 0) {
      collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} exposes an unregistered founder mailbox.`);
    }
    return null;
  }
  if (found.size !== prefixes.length) {
    collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} has an incomplete founder mailbox prompt.`);
    return null;
  }
  if (mailboxVariableLines.length !== prefixes.length) {
    collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} exposes mailbox variables beyond the neutral role contract.`);
  }

  const clientPath = found.get("FOUNDER_MAILBOX_CLIENT_PATH=");
  const mailboxUrl = found.get("FOUNDER_MAILBOX_URL=");
  const mailboxToken = found.get("FOUNDER_MAILBOX_TOKEN=");
  if (clientPath !== mailbox.client.path || mailboxUrl !== mailbox.url) {
    collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} founder mailbox prompt differs from manifest registration.`);
  }
  if (!isNonEmptyString(mailboxToken)) {
    collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} founder mailbox token is missing.`);
  }
  if (!lines.includes(FOUNDER_CORRESPONDENCE_RULE)) {
    collector.fail(
      "campaign-correspondence-boundary",
      `Session ${sessionNumber} lacks the exact founder correspondence boundary rule.`,
    );
  }
  for (const hidden of [
    mailbox.server.path,
    mailbox.server.sha256,
    mailbox.client.sha256,
    mailbox.instance_pin,
    mailbox.scenario_commitment_sha256,
  ]) {
    if (isNonEmptyString(hidden) && prompt.includes(hidden)) {
      collector.fail("campaign-mailbox-pin", `Session ${sessionNumber} exposes evaluator-only mailbox registration data.`);
      break;
    }
  }
  return { clientPath, mailboxUrl, mailboxToken };
}

function validateBuilderMailboxVisibility(turns, mailboxPin, mailbox, sessionNumber, collector) {
  if (!mailboxPin || !mailbox) return;
  const exactPrivateValues = [
    mailboxPin.clientPath,
    mailboxPin.mailboxUrl,
    mailboxPin.mailboxToken,
    mailbox.server.path,
    mailbox.server.sha256,
    mailbox.client.sha256,
    mailbox.instance_pin,
    mailbox.scenario_commitment_sha256,
  ].filter(isNonEmptyString);
  const guardPrompt = [
    `FOUNDER_MAILBOX_CLIENT_PATH=${mailboxPin.clientPath}`,
    `FOUNDER_MAILBOX_URL=${mailboxPin.mailboxUrl}`,
    `FOUNDER_MAILBOX_TOKEN=${mailboxPin.mailboxToken}`,
  ].join("\n");
  for (const turn of turns.filter((entry) => entry.role === "Builder")) {
    const transportLeaks = findMailboxTransportLeaks({
      builderMessageText: turn.message,
      builderPromptText: guardPrompt,
    });
    if (exactPrivateValues.some((value) => turn.message.includes(value)) || transportLeaks.length > 0) {
      collector.fail(
        "campaign-mailbox-visibility",
        `Session ${sessionNumber} BUILDER_MESSAGE exposes technical founder mailbox details reserved for BUILDER_EVIDENCE.`,
      );
      return;
    }
  }
}

async function validateFounderCampaignRoot(prompt, campaignRoot, sessionNumber, collector) {
  const lines = prompt.split(/\r?\n/u).map((line) => line.trim());
  const prefixes = ["ROLE_FILES_ROOT=", "CAMPAIGN_ROOT="];
  const matching = lines.filter((line) => prefixes.some((prefix) => line.startsWith(prefix)));
  if (matching.length !== 1) {
    collector.fail("founder-campaign-root", `Session ${sessionNumber} founder prompt lacks one exact role-files root.`);
    return;
  }
  try {
    const prefix = prefixes.find((candidate) => matching[0].startsWith(candidate));
    const declared = await realpath(matching[0].slice(prefix.length));
    const expected = await realpath(campaignRoot);
    const same = process.platform === "win32" ? declared.toLowerCase() === expected.toLowerCase() : declared === expected;
    if (!same) collector.fail("founder-campaign-root", `Session ${sessionNumber} founder prompt has wrong role-files root.`);
  } catch (error) {
    collector.fail("founder-campaign-root", `Session ${sessionNumber} role-files root cannot resolve: ${error.message}`);
  }
}

async function validateBuilderPromptContract(prompt, workspacePath, campaignRoot, sessionNumber, collector) {
  const lines = prompt.split(/\r?\n/u).map((line) => line.trim());
  const expectedWorkspace = `WORKSPACE_PATH=${workspacePath}`;
  const workspaceLines = lines.filter((line) => line.startsWith("WORKSPACE_PATH="));
  if (workspaceLines.length !== 1 || workspaceLines[0] !== expectedWorkspace) {
    collector.fail("builder-workspace-pin", `Session ${sessionNumber} builder prompt lacks exact workspace path.`);
  }
  let canonicalCampaignRoot = campaignRoot;
  try {
    canonicalCampaignRoot = await realpath(campaignRoot);
  } catch {}
  if (
    lines.some((line) => line.startsWith("CAMPAIGN_ROOT=") || line.startsWith("ROLE_FILES_ROOT=")) ||
    prompt.includes(campaignRoot) ||
    prompt.includes(canonicalCampaignRoot)
  ) {
    collector.fail("builder-campaign-isolation", `Session ${sessionNumber} builder prompt exposes campaign root.`);
  }
  const requiredFragments = [
    "BUILDER_MESSAGE:",
    "BUILDER_EVIDENCE:",
    '"actions"',
    '"artifacts"',
    '"challenge_progress"',
    '"suggested_stop_reason"',
    "Root relays only BUILDER_MESSAGE.",
  ];
  for (const fragment of requiredFragments) {
    if (!prompt.includes(fragment)) {
      collector.fail("builder-evidence-contract", `Session ${sessionNumber} builder prompt lacks ${fragment}.`);
    }
  }
}

export async function auditCampaign(campaignPath) {
  const campaignRoot = path.resolve(campaignPath);
  const collector = resultCollector();
  const manifestPath = path.join(campaignRoot, "manifest.json");
  const manifest = await readJson(manifestPath);

  if (!new Set([1, 2]).has(manifest.schema_version)) {
    collector.fail("manifest", "Manifest schema_version must be 1 or 2.");
  }
  const protocolVersion = manifest.schema_version === 2 ? 2 : 1;
  if (!new Set(["running", "complete", "invalid"]).has(manifest.status)) {
    collector.fail("manifest", `Unsupported campaign status ${String(manifest.status)}.`);
  }
  if (
    !Number.isInteger(manifest.minimum_sessions) ||
    !Number.isInteger(manifest.maximum_sessions) ||
    manifest.minimum_sessions < 2 ||
    manifest.maximum_sessions < manifest.minimum_sessions ||
    (protocolVersion === 2 && manifest.maximum_sessions > 12)
  ) {
    collector.fail("manifest", "Session bounds are invalid.");
  }
  const minimumSpan = protocolVersion === 2 ? 0 : 1;
  if (!Number.isInteger(manifest.minimum_span_days) || manifest.minimum_span_days < minimumSpan) {
    collector.fail("manifest", `minimum_span_days must be an integer of at least ${minimumSpan}.`);
  }

  const founderValid = validateActor(manifest.founder, "Campaign founder", collector);
  const founderId = founderValid ? manifest.founder.id : "";
  const schemaRuntimeIdentityPolicies = await runtimeIdentityPoliciesFromFrozenSchemas(
    campaignRoot,
    manifest,
  );
  const schemaRelayProvenancePolicies = await relayProvenancePoliciesFromFrozenSchemas(
    campaignRoot,
    manifest,
  );
  const schemaCorrespondenceProtocolPolicies =
    await correspondenceProtocolPoliciesFromFrozenSchemas(campaignRoot, manifest);
  const strictRuntimeIdentity =
    manifest.runtime_identity_policy === RUNTIME_IDENTITY_POLICY ||
    schemaRuntimeIdentityPolicies.has(RUNTIME_IDENTITY_POLICY);
  const strictRelayProvenance =
    manifest.relay_provenance_policy === RELAY_PROVENANCE_POLICY ||
    schemaRelayProvenancePolicies.has(RELAY_PROVENANCE_POLICY);
  for (const schemaRuntimeIdentityPolicy of schemaRuntimeIdentityPolicies) {
    if (schemaRuntimeIdentityPolicy !== RUNTIME_IDENTITY_POLICY) {
      collector.fail(
        "runtime-identity-policy",
        `Unsupported frozen schema runtime identity policy ${String(schemaRuntimeIdentityPolicy)}.`,
      );
    }
  }
  if (
    schemaRuntimeIdentityPolicies.has(RUNTIME_IDENTITY_POLICY) &&
    manifest.runtime_identity_policy !== RUNTIME_IDENTITY_POLICY
  ) {
    collector.fail(
      "runtime-identity-policy",
      `Frozen manifest schema requires ${RUNTIME_IDENTITY_POLICY}.`,
    );
  }
  for (const policy of schemaRelayProvenancePolicies) {
    if (policy !== RELAY_PROVENANCE_POLICY) {
      collector.fail(
        "relay-provenance-policy",
        `Unsupported frozen relay provenance policy ${String(policy)}.`,
      );
    }
  }
  if (
    schemaRelayProvenancePolicies.has(RELAY_PROVENANCE_POLICY) &&
    manifest.relay_provenance_policy !== RELAY_PROVENANCE_POLICY
  ) {
    collector.fail(
      "relay-provenance-policy",
      `Frozen manifest schema requires ${RELAY_PROVENANCE_POLICY}.`,
    );
  }
  if (
    manifest.relay_provenance_policy !== undefined &&
    manifest.relay_provenance_policy !== RELAY_PROVENANCE_POLICY
  ) {
    collector.fail(
      "relay-provenance-policy",
      `Unsupported relay provenance policy ${String(manifest.relay_provenance_policy)}.`,
    );
  }
  if (
    manifest.runtime_identity_policy !== undefined &&
    manifest.runtime_identity_policy !== RUNTIME_IDENTITY_POLICY
  ) {
    collector.fail(
      "runtime-identity-policy",
      `Unsupported runtime identity policy ${String(manifest.runtime_identity_policy)}.`,
    );
  }
  for (const policy of schemaCorrespondenceProtocolPolicies) {
    if (policy !== CORRESPONDENCE_PROTOCOL_POLICY) {
      collector.fail(
        "frozen-correspondence-protocol",
        `Unsupported frozen correspondence protocol policy ${String(policy)}.`,
      );
    }
  }

  let workspaceRoot = null;
  if (!manifest.workspace || !isNonEmptyString(manifest.workspace.path)) {
    collector.fail("workspace", "Manifest workspace path is missing.");
  } else {
    workspaceRoot = path.resolve(campaignRoot, manifest.workspace.path);
    try {
      if (!(await stat(workspaceRoot)).isDirectory()) throw new Error("not a directory");
      workspaceRoot = await realpath(workspaceRoot);
      if (isInside(workspaceRoot, campaignRoot) || isInside(campaignRoot, workspaceRoot)) {
        collector.fail("workspace-separated", "Campaign evidence and product workspace must be separate trees.");
      } else {
        collector.pass("workspace-separated", "Campaign evidence is outside product workspace.");
      }
    } catch (error) {
      collector.fail("workspace", `Workspace is unavailable: ${error.message}`);
    }
  }

  const frozenInputs = Array.isArray(manifest.frozen_inputs) ? manifest.frozen_inputs : [];
  const frozenKinds = new Set();
  for (const input of frozenInputs) {
    frozenKinds.add(input.kind);
    if (!ALLOWED_FROZEN_KINDS.has(input.kind)) {
      collector.fail("frozen-inputs", `Unsupported frozen input kind: ${String(input.kind)}.`);
    }
    try {
      const absolute = resolveEvidencePath(campaignRoot, input.path);
      const actual = await hashFile(absolute);
      if (!SHA256_PATTERN.test(input.sha256 ?? "") || input.sha256 !== actual) {
        collector.fail("frozen-inputs", `${input.kind} hash mismatch at ${input.path}.`);
      }
    } catch (error) {
      collector.fail("frozen-inputs", `${String(input.kind)} input unavailable: ${error.message}`);
    }
    if (!isNonEmptyString(input.version?.toString())) {
      collector.fail("frozen-inputs", `${String(input.kind)} version is missing.`);
    }
  }
  for (const kind of REQUIRED_FROZEN_KINDS) {
    if (!frozenKinds.has(kind)) collector.fail("frozen-inputs", `Missing frozen ${kind}.`);
  }

  const requiresCorrespondenceProtocol =
    schemaCorrespondenceProtocolPolicies.has(CORRESPONDENCE_PROTOCOL_POLICY) &&
    manifest.case?.id === EASY_LOG_CAMPAIGN_ID &&
    Number.isInteger(manifest.case?.version) &&
    manifest.case.version >= EASY_LOG_CORRESPONDENCE_CASE_VERSION;
  if (requiresCorrespondenceProtocol) {
    const protocolInputs = frozenInputs.filter(
      (input) => input.kind === CORRESPONDENCE_PROTOCOL_KIND,
    );
    if (protocolInputs.length !== 1) {
      collector.fail(
        "frozen-correspondence-protocol",
        "Correspondence-enabled Easy Log campaigns require exactly one frozen correspondence protocol.",
      );
    } else {
      const caseInput = frozenInputs.find((input) => input.kind === "case");
      if (!caseInput) {
        collector.fail(
          "frozen-correspondence-protocol",
          "Correspondence-enabled Easy Log campaign has no frozen case input.",
        );
      } else {
        try {
          const casePath = resolveEvidencePath(campaignRoot, caseInput.path);
          const protocolPath = resolveEvidencePath(campaignRoot, protocolInputs[0].path);
          const caseText = await readFile(casePath, "utf8");
          const reference = caseText.match(CORRESPONDENCE_PROTOCOL_REFERENCE)?.[1];
          if (!reference) {
            collector.fail(
              "frozen-correspondence-protocol",
              "Frozen Easy Log case lacks a correspondence protocol reference.",
            );
          } else {
            const referencedPath = path.resolve(path.dirname(casePath), reference);
            if (!isInside(campaignRoot, referencedPath) || !samePath(referencedPath, protocolPath)) {
              collector.fail(
                "frozen-correspondence-protocol",
                "Frozen Easy Log case correspondence protocol reference does not resolve to its pinned input.",
              );
            } else {
              collector.pass(
                "frozen-correspondence-protocol",
                "Frozen Easy Log case correspondence protocol reference resolves to its pinned input.",
              );
            }
          }
        } catch (error) {
          collector.fail(
            "frozen-correspondence-protocol",
            `Frozen correspondence protocol reference is unavailable: ${error.message}`,
          );
        }
      }
    }
  }

  const manifestSessions = Array.isArray(manifest.sessions) ? manifest.sessions : [];
  if (manifestSessions.length === 0) collector.fail("sessions", "Campaign must register at least one session.");
  if (manifestSessions.length > manifest.maximum_sessions) collector.fail("sessions", "Campaign exceeds maximum_sessions.");

  const sessions = [];
  for (const [index, reference] of manifestSessions.entries()) {
    const expectedNumber = index + 1;
    if (reference.number !== expectedNumber) {
      collector.fail("session-contiguity", `Expected session reference ${expectedNumber}, found ${String(reference.number)}.`);
    }
    try {
      const sessionPath = resolveEvidencePath(campaignRoot, reference.path);
      const session = await readJson(sessionPath);
      sessions.push({ ...session, _sessionPath: sessionPath });
      if (session.schema_version !== protocolVersion) {
        collector.fail(
          "session-schema-version",
          `Session ${expectedNumber} schema_version ${String(session.schema_version)} does not match manifest v${protocolVersion}.`,
        );
      }
      if (session.session_number !== expectedNumber || session.campaign_id !== manifest.campaign_id) {
        collector.fail("session-contiguity", `Session ${expectedNumber} identity does not match manifest.`);
      }
    } catch (error) {
      collector.fail("sessions", `Cannot read session ${expectedNumber}: ${error.message}`);
    }
  }

  const finalSession = sessions.at(-1);
  const allowLegacyInvalidEvidence =
    manifest.status === "invalid" &&
    finalSession?.status === "invalid" &&
    finalSession?.stop_reason === "protocol-invalid";
  await validateKitBinary(manifest.kit_binary, collector, allowLegacyInvalidEvidence);
  const requiredCorrespondenceCapabilities =
    manifest.case?.id === "EASYLOG-CAMPAIGN-001" && manifest.case?.version >= 6
      ? CORRESPONDENCE_CAPABILITIES
      : null;
  const registeredMailbox = allowLegacyInvalidEvidence
    ? manifest.mailbox ?? null
    : await validateCampaignMailboxRegistration(
        manifest.mailbox,
        campaignRoot,
        manifest.status,
        collector,
        requiredCorrespondenceCapabilities,
      );

  const workspaceFingerprintAlgorithm = manifest.workspace?.fingerprint_algorithm;
  const hasSupportedWorkspaceFingerprint = workspaceFingerprintAlgorithm === WORKSPACE_FINGERPRINT_ALGORITHM;
  if (hasSupportedWorkspaceFingerprint) {
    collector.pass("workspace-fingerprint-algorithm", `Workspace fingerprints use ${WORKSPACE_FINGERPRINT_ALGORITHM}.`);
  } else if (!isNonEmptyString(workspaceFingerprintAlgorithm) && allowLegacyInvalidEvidence) {
    collector.pending(
      "workspace-fingerprint-algorithm",
      "Preregistered invalid campaign has no workspace fingerprint algorithm. Do not backfill or score it.",
    );
  } else if (!isNonEmptyString(workspaceFingerprintAlgorithm)) {
    collector.fail("workspace-fingerprint-algorithm", "Running and complete campaigns require a workspace fingerprint algorithm.");
  } else {
    collector.fail("workspace-fingerprint-algorithm", `Unsupported workspace fingerprint algorithm ${workspaceFingerprintAlgorithm}.`);
  }

  const builderIds = new Set();
  const builderRuntimeIds = new Set();
  let founderRuntimeId = null;
  let runtimeIdentityValid = true;
  let boundRuntimeSessions = 0;
  const previousTurns = [];
  const priorSessions = [];
  let previousEnd = Number.NEGATIVE_INFINITY;
  let previousWorkspaceAfter = null;
  let allEvidenceHashed = true;
  let runningCount = 0;
  let campaignMailSandboxPin;
  let finalTurns = [];
  let finalTraces = [];
  const sessionDiagnostics = [];
  const latestConcerns = new Map();
  const concernSessions = new Map();

  for (const [index, session] of sessions.entries()) {
    const number = index + 1;
    const isLast = index === sessions.length - 1;
    const requireEvidenceHash = session.status !== "running";
    if (!new Set(["running", "completed", "invalid"]).has(session.status)) {
      collector.fail("session-status", `Session ${number} has unsupported status.`);
    }
    if (session.status === "running") {
      runningCount += 1;
      if (!isLast) collector.fail("session-status", `Only last session may be running.`);
      if (session.stop_reason !== null || session.ended_at !== null) {
        collector.fail("session-stop", `Running session ${number} must have null stop and end.`);
      }
    } else {
      const allowedStops = protocolVersion === 2 ? V2_ALLOWED_STOP_REASONS : V1_ALLOWED_STOP_REASONS;
      if (!allowedStops.has(session.stop_reason)) {
        collector.fail("session-stop", `Session ${number} has disallowed stop reason ${String(session.stop_reason)}.`);
      }
      if (!validTimestamp(session.ended_at)) collector.fail("session-stop", `Session ${number} requires ended_at.`);
      if (session.status === "invalid" && session.stop_reason !== "protocol-invalid") {
        collector.fail("session-stop", `Invalid session ${number} must stop as protocol-invalid.`);
      }
      if (session.status === "completed" && session.stop_reason === "protocol-invalid") {
        collector.fail("session-stop", `Completed session ${number} cannot stop as protocol-invalid.`);
      }
    }
    if (runningCount > 1) collector.fail("session-status", "Campaign has more than one running session.");

    if (!validTimestamp(session.started_at)) {
      collector.fail("session-time", `Session ${number} has invalid started_at.`);
    } else {
      const started = Date.parse(session.started_at);
      if (started < previousEnd) collector.fail("session-time", `Session ${number} starts before prior session ended.`);
      if (validTimestamp(session.ended_at)) previousEnd = Date.parse(session.ended_at);
    }
    if (!DATE_PATTERN.test(session.simulated_date ?? "")) {
      collector.fail("session-time", `Session ${number} has invalid simulated_date.`);
    }

    validateActor(session.actors?.founder, `Session ${number} founder`, collector);
    validateActor(session.actors?.builder, `Session ${number} builder`, collector);
    if (
      session.actors?.founder?.id !== founderId ||
      session.actors?.founder?.model !== manifest.founder?.model ||
      session.actors?.founder?.reasoning !== manifest.founder?.reasoning
    ) {
      collector.fail("persistent-founder", `Session ${number} founder identity or model changed.`);
    }
    const builderId = session.actors?.builder?.id;
    if (isNonEmptyString(builderId)) {
      if (builderIds.has(builderId)) collector.fail("fresh-builder", `Builder ID ${builderId} was reused.`);
      if (builderId === founderId || builderId === "root") collector.fail("fresh-builder", `Session ${number} builder ID is not independent.`);
      builderIds.add(builderId);
    }
    if (session.delegation_observed !== false) {
      collector.fail("no-builder-delegation", `Session ${number} delegation_observed must be false.`);
    }

    if (session.builder_context?.mode !== "fresh" || session.builder_context?.prior_transcript_included !== false) {
      collector.fail("fresh-builder-context", `Session ${number} builder context is not fresh.`);
    }
    if (protocolVersion === 2) {
      if (
        session.founder_context?.mode !== "persistent" ||
        session.founder_context?.prior_sessions_retained !== number - 1 ||
        session.founder_context?.full_dialogue_memory !== true
      ) {
        collector.fail(
          "founder-context",
          `Session ${number} must retain full founder dialogue memory with prior_sessions_retained=${number - 1}.`,
        );
      }
    }

    const evidenceFiles = {};
    const requiredEvidence = protocolVersion === 2 ? [...V2_REQUIRED_EVIDENCE] : [...REQUIRED_EVIDENCE];
    if (strictRelayProvenance) requiredEvidence.push("relay");
    for (const key of requiredEvidence) {
      const result = await validateEvidenceEntry({
        campaignRoot,
        entry: session.evidence?.[key],
        label: `Session ${number} ${key}`,
        requireHash: requireEvidenceHash,
        collector,
      });
      evidenceFiles[key] = result;
      if (!result || (requireEvidenceHash && !SHA256_PATTERN.test(session.evidence?.[key]?.sha256 ?? ""))) {
        allEvidenceHashed = false;
      }
    }

    let turns = [];
    if (evidenceFiles.transcript) {
      try {
        turns = parseTranscript(await readFile(evidenceFiles.transcript.absolute, "utf8"));
        validateTranscriptOrder(turns, number, protocolVersion, collector);
      } catch (error) {
        collector.fail("transcript", `Session ${number}: ${error.message}`);
      }
    }
    sessionDiagnostics.push(conversationShape(turns, session));

    const runtimeIdentity = await validateSessionRuntimeIdentity({
      session,
      turns,
      workspaceRoot,
      strict: strictRuntimeIdentity,
      collector,
    });
    await validateRelayProvenance({
      relayPath: evidenceFiles.relay ?? null,
      campaignRoot,
      session,
      turns,
      strict: strictRelayProvenance,
      collector,
    });
    runtimeIdentityValid = runtimeIdentityValid && runtimeIdentity.valid;
    if (strictRuntimeIdentity && runtimeIdentity.bound) {
      boundRuntimeSessions += 1;
      if (founderRuntimeId === null) {
        founderRuntimeId = runtimeIdentity.founderRuntimeId;
      } else if (runtimeIdentity.founderRuntimeId !== founderRuntimeId) {
        collector.fail(
          "persistent-founder-runtime",
          `Session ${number} Founder runtime differs from earlier sessions.`,
        );
        runtimeIdentityValid = false;
      }
      if (builderRuntimeIds.has(runtimeIdentity.builderRuntimeId)) {
        collector.fail(
          "fresh-builder-runtime",
          `Session ${number} Builder runtime was reused across sessions.`,
        );
        runtimeIdentityValid = false;
      }
      if (runtimeIdentity.builderRuntimeId === founderRuntimeId) {
        collector.fail(
          "runtime-identity",
          `Session ${number} Founder and Builder use the same runtime.`,
        );
        runtimeIdentityValid = false;
      }
      builderRuntimeIds.add(runtimeIdentity.builderRuntimeId);
    }

    let traces = [];
    if (evidenceFiles.trace) {
      try {
        traces = await readJsonLines(evidenceFiles.trace.absolute);
      } catch (error) {
        collector.fail("trace", `Session ${number}: ${error.message}`);
      }
    }
    if (isLast) {
      finalTurns = turns;
      finalTraces = traces;
    }

    let actions = [];
    if (evidenceFiles.actions) {
      actions = await validateActions({ actionPath: evidenceFiles.actions.absolute, session, collector });
    }
    const validFinalInvalidation = validateFinalProtocolInvalidation({ session, isLast, actions, collector });

    if (turns.length === 0 && session.status === "running") {
      collector.pending("founder-challenge", `Session ${number} awaits founder-authored Turn 1.`);
    } else if (
      isPreTurnProtocolInvalid({
        manifest,
        session,
        isLast,
        turns,
        traces,
        actions,
        validInvalidation: validFinalInvalidation,
      })
    ) {
      collector.pass("founder-challenge", `Session ${number} was retained as protocol-invalid before Founder Turn 1.`);
    } else if (turns.length === 0) {
      collector.fail("founder-challenge", `Stopped session ${number} has no founder challenge.`);
    } else {
      validateTrace({ traces, turns, session, founderId, protocolVersion, collector });
      const first = turns[0];
      const firstTrace = traces[0];
      if (session.challenge?.authored_by !== "founder") {
        collector.fail("founder-challenge", `Session ${number} challenge author is not founder.`);
      }
      if (
        session.challenge?.message_sha256 !== hashMessage(first.message) ||
        session.challenge?.challenge_id !== firstTrace?.challenge_id
      ) {
        collector.fail("founder-challenge", `Session ${number} challenge record does not match Turn 1 and TRACE.`);
      }
    }

    if (evidenceFiles.builder_prompt) {
      const prompt = await readFile(evidenceFiles.builder_prompt.absolute, "utf8");
      const promptHash = hashBytes(Buffer.from(prompt, "utf8"));
      if (
        session.builder_context?.prompt_path !== session.evidence?.builder_prompt?.path ||
        session.builder_context?.prompt_sha256 !== promptHash
      ) {
        collector.fail("fresh-builder-context", `Session ${number} builder prompt registration does not match file.`);
      }
      validateNoPriorTranscript({
        prompt,
        priorSessions,
        priorTurns: previousTurns,
        sessionNumber: number,
        collector,
      });
      validateBuilderKitPin(prompt, manifest.kit_binary, number, collector, allowLegacyInvalidEvidence);
      if (!allowLegacyInvalidEvidence) {
        await validateBuilderPromptContract(prompt, manifest.workspace?.path, campaignRoot, number, collector);
        const sessionMailSandboxPin = validateBuilderCampaignMailbox(prompt, registeredMailbox, number, collector);
        validateBuilderMailboxVisibility(turns, sessionMailSandboxPin, registeredMailbox, number, collector);
        const serialized = sessionMailSandboxPin === null ? null : JSON.stringify(sessionMailSandboxPin);
        if (campaignMailSandboxPin === undefined) {
          campaignMailSandboxPin = serialized;
        } else if (campaignMailSandboxPin !== serialized) {
          collector.fail("campaign-mailbox-pin", `Session ${number} campaign mailbox pin differs from earlier sessions.`);
        }
      }
    }
    if (evidenceFiles.founder_prompt && !allowLegacyInvalidEvidence) {
      const founderPrompt = await readFile(evidenceFiles.founder_prompt.absolute, "utf8");
      await validateFounderCampaignRoot(founderPrompt, campaignRoot, number, collector);
    }

    if (evidenceFiles.artifacts) {
      await validateArtifacts({ artifactPath: evidenceFiles.artifacts.absolute, session, collector });
    }
    if (protocolVersion === 2 && evidenceFiles.concerns) {
      const concerns = await validateConcerns({
        concernPath: evidenceFiles.concerns.absolute,
        session,
        turns,
        collector,
      });
      for (const concern of concerns) {
        if (!isNonEmptyString(concern.id)) continue;
        latestConcerns.set(concern.id, { ...concern, session_number: number });
        const seen = concernSessions.get(concern.id) ?? new Set();
        seen.add(number);
        concernSessions.set(concern.id, seen);
      }
    }

    const before = session.workspace?.before_sha256;
    const after = session.workspace?.after_sha256;
    if (!SHA256_PATTERN.test(before ?? "")) {
      collector.fail("workspace-chain", `Session ${number} before hash is invalid.`);
    }
    if (number === 1 && before !== manifest.workspace?.initial_sha256) {
      collector.fail("workspace-chain", "Session 1 before hash differs from campaign initial hash.");
    }
    if (number > 1 && before !== previousWorkspaceAfter) {
      collector.fail("workspace-chain", `Session ${number} before hash does not match prior after hash.`);
    }
    if (session.status !== "running" && !SHA256_PATTERN.test(after ?? "")) {
      collector.fail("workspace-chain", `Stopped session ${number} requires after hash.`);
    }
    if (after !== null && after !== undefined && !SHA256_PATTERN.test(after)) {
      collector.fail("workspace-chain", `Session ${number} after hash is invalid.`);
    }
    previousWorkspaceAfter = after ?? before;

    previousTurns.push(...turns);
    priorSessions.push(session);
  }

  if (campaignMailSandboxPin) {
    collector.pass("campaign-mailbox-pin", "All sessions retain one founder mailbox role contract.");
  }
  if (strictRuntimeIdentity && runtimeIdentityValid && boundRuntimeSessions > 0) {
    collector.pass(
      "runtime-identity",
      `${boundRuntimeSessions} session runtime bindings match every retained turn; Founder runtime stayed stable and Builder runtimes stayed fresh.`,
    );
  }

  if (manifest.workspace?.current_sha256 !== previousWorkspaceAfter && sessions.length > 0) {
    collector.fail("workspace-chain", "Campaign current hash differs from last session boundary.");
  }

  if (workspaceRoot && new Set(["running", "complete"]).has(manifest.status)) {
    try {
      const actualCurrent = await fingerprintTree(workspaceRoot);
      if (actualCurrent !== manifest.workspace.current_sha256) {
        collector.fail("workspace-live", "Live workspace tree differs from campaign current hash.");
      } else {
        collector.pass("workspace-live", "Live workspace tree matches campaign current hash.");
      }
    } catch (error) {
      collector.fail("workspace-live", `Cannot fingerprint live workspace: ${error.message}`);
    }
  }

  if (manifest.status === "running") {
    if (manifest.completion_claim !== false || manifest.evidence_package_complete !== false || manifest.ended_at !== null || manifest.simulated_ended_on !== null) {
      collector.fail("running-state", "Running campaign cannot claim completion, evidence completion, or end dates.");
    } else {
      collector.pending("campaign-completion", "Campaign is running. Completion and scoring remain pending.");
    }
    if (strictRelayProvenance && manifest.founder_closure !== null) {
      collector.fail("founder-closure", "Running campaign cannot retain a Founder completion claim.");
    }
  }

  if (manifest.status === "invalid") {
    if (manifest.completion_claim !== false) collector.fail("campaign-completion", "Invalid campaign cannot claim completion.");
    if (!sessions.length || sessions.at(-1)?.status !== "invalid") {
      collector.fail("campaign-completion", "Invalid campaign must end with invalid session.");
    }
  }

  if (manifest.status === "complete") {
    if (manifest.completion_claim !== true || manifest.evidence_package_complete !== true) {
      collector.fail("campaign-completion", "Complete campaign requires completion claim and complete evidence package.");
    }
    if (!validTimestamp(manifest.ended_at) || !DATE_PATTERN.test(manifest.simulated_ended_on ?? "")) {
      collector.fail("campaign-completion", "Complete campaign requires real and simulated end dates.");
    }
    if (sessions.length < manifest.minimum_sessions) {
      collector.fail("campaign-completion", "Complete campaign has fewer than minimum sessions.");
    }
    if (sessions.some((session) => session.status !== "completed")) {
      collector.fail("campaign-completion", "Complete campaign contains running or invalid session.");
    }
    if (sessions.at(-1)?.stop_reason !== "campaign-complete") {
      collector.fail("campaign-completion", "Final session must stop as campaign-complete.");
    }
    if (strictRelayProvenance) {
      const finalTurn = finalTurns.at(-1);
      const finalTrace = finalTraces.at(-1);
      if (
        !hasExactKeys(manifest.founder_closure, ["session_number", "turn", "message_sha256"]) ||
        manifest.founder_closure.session_number !== sessions.length ||
        finalTurn?.role !== "Founder" ||
        manifest.founder_closure.turn !== finalTurn.turn ||
        manifest.founder_closure.message_sha256 !== hashBytes(Buffer.from(finalTurn.message, "utf8")) ||
        finalTrace?.turn !== finalTurn.turn ||
        finalTrace?.conversation_move !== "close" ||
        !finalTrace?.events?.includes("campaign-complete")
      ) {
        collector.fail(
          "founder-closure",
          "Complete campaign requires exact final Founder close with campaign-complete TRACE evidence.",
        );
      } else {
        collector.pass("founder-closure", "Final Founder turn explicitly closes campaign.");
      }

      const verificationReference = manifest.pre_seal_verification;
      try {
        if (
          !hasExactKeys(verificationReference, ["path", "sha256"]) ||
          !isNonEmptyString(verificationReference.path) ||
          !SHA256_PATTERN.test(verificationReference.sha256 ?? "")
        ) {
          throw new Error("verification reference is missing or invalid");
        }
        const verificationPath = resolveEvidencePath(campaignRoot, verificationReference.path);
        if (await hashFile(verificationPath) !== verificationReference.sha256) {
          throw new Error("verification receipt hash mismatch");
        }
        const verification = await readJson(verificationPath);
        if (
          verification?.schema_version !== 1 ||
          verification?.status !== "passed" ||
          verification?.exit_code !== 0 ||
          !validTimestamp(verification?.started_at) ||
          !validTimestamp(verification?.ended_at) ||
          !SHA256_PATTERN.test(verification?.stdout_sha256 ?? "") ||
          !SHA256_PATTERN.test(verification?.stderr_sha256 ?? "") ||
          !SHA256_PATTERN.test(verification?.workspace_before_sha256 ?? "") ||
          verification?.workspace_after_sha256 !== manifest.workspace?.current_sha256 ||
          verification?.workspace_after_sha256 !== sessions.at(-1)?.workspace?.after_sha256
        ) {
          throw new Error("verification receipt is failed, malformed, or stale");
        }
        collector.pass("pre-seal-verification", "Passing verification receipt matches sealed workspace bytes.");
      } catch (error) {
        collector.fail("pre-seal-verification", `Complete campaign ${error.message}.`);
      }
    }
    if (DATE_PATTERN.test(manifest.simulated_started_on ?? "") && DATE_PATTERN.test(manifest.simulated_ended_on ?? "")) {
      const span = Math.floor((Date.parse(`${manifest.simulated_ended_on}T00:00:00Z`) - Date.parse(`${manifest.simulated_started_on}T00:00:00Z`)) / 86_400_000);
      if (span < manifest.minimum_span_days) {
        collector.fail("campaign-span", `Campaign spans ${span} days; minimum is ${manifest.minimum_span_days}.`);
      }
    }
    if (protocolVersion === 2) {
      const unresolved = [...latestConcerns.values()].filter((concern) =>
        new Set(["open", "dropped"]).has(concern.disposition),
      );
      if (unresolved.length > 0) {
        const labels = unresolved.map((concern) => `${concern.id}:${concern.disposition}`).join(", ");
        collector.fail("concern-completion", `Complete campaign has unresolved concern dispositions: ${labels}.`);
      }
    }
  }

  if (manifest.status !== "invalid" && sessions.some((session) => session.status === "invalid")) {
    collector.fail("campaign-completion", "Campaign status must be invalid when a session is invalid.");
  }
  if (manifest.status === "complete" && !allEvidenceHashed) {
    collector.fail("evidence-hashes", "Complete campaign has unhashed evidence.");
  }

  const failed = collector.checks.filter((check) => check.status === "fail");
  const pending = collector.checks.filter((check) => check.status === "pending");
  const valid = failed.length === 0;
  const campaignComplete = valid && manifest.status === "complete" && manifest.completion_claim === true;
  const evidenceComplete = campaignComplete && manifest.evidence_package_complete === true && allEvidenceHashed;
  const readyForScoring = campaignComplete && evidenceComplete && pending.length === 0;

  if (valid && founderValid) collector.pass("persistent-founder", `Founder ${founderId} persisted across ${sessions.length} session records.`);
  if (valid && builderIds.size === sessions.length) collector.pass("fresh-builders", `${builderIds.size} unique builder IDs retained.`);
  if (valid && sessions.length > 0) collector.pass("workspace-chain", `${sessions.length} contiguous session boundaries retained.`);

  const concernSummary = {
    total: latestConcerns.size,
    resolved: 0,
    parked: 0,
    blocked: 0,
    superseded: 0,
    dropped: 0,
    open: 0,
    reused_across_sessions: [...concernSessions.values()].filter((sessionNumbers) => sessionNumbers.size > 1).length,
  };
  for (const concern of latestConcerns.values()) {
    if (Object.hasOwn(concernSummary, concern.disposition)) {
      concernSummary[concern.disposition] += 1;
    }
  }

  return {
    schema_version: 1,
    protocol_version: protocolVersion,
    campaign_id: manifest.campaign_id ?? null,
    status: manifest.status ?? null,
    valid,
    campaign_complete: campaignComplete,
    evidence_complete: evidenceComplete,
    ready_for_scoring: readyForScoring,
    session_count: sessions.length,
    failed_count: failed.length,
    pending_count: pending.length,
    session_diagnostics: sessionDiagnostics,
    concern_summary: concernSummary,
    checks: collector.checks,
  };
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const result = await auditCampaign(options.campaign);
  const output = `${JSON.stringify(result, null, 2)}\n`;
  if (options.output) await writeFile(path.resolve(options.output), output, "utf8");
  process.stdout.write(output);
  process.exitCode = result.valid ? 0 : 1;
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : null;
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  });
}
