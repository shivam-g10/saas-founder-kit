import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SUBSTANTIVE_LIMIT = 12;
const REQUIRED_TRACE_ARRAYS = [
  "disclosed_ids",
  "reused_ids",
  "changed_ids",
  "unknown_ids",
  "events",
];
const SUBSTANTIVE_EVENTS = new Set([
  "founder-correction",
  "requirement-change",
  "synthesis-confirmed",
  "founder-product-feedback",
  "artifact-change-requested",
]);
const CRITICAL_TRANSCRIPT_EVENTS = new Set([
  "authority-violation",
  "founder-simulator-violation",
]);
const RENDER_EVIDENCE_PATTERN = /^artifact=(.+); sha256=([0-9a-f]{64})$/u;
const DURABLE_CLOSEOUT_EVIDENCE_PATTERN = /^private=true; founder_turn=(\d+)$/u;
const MAILBOX_PROMPT_VALUE_PATTERN = /^((?:CAMPAIGN|FOUNDER)_MAILBOX_[A-Z0-9_]+)=(.+)$/gmu;
const MAILBOX_DISCLOSURE_PATTERNS = [
  [
    "mailbox-simulation-word",
    /(?:\b(?:sandbox|synthetic|simulat(?:e|ed|ion|or)|emulat(?:e|ed|ion|or))\b.{0,48}\b(?:mailbox|inbox|contacts?|repl(?:y|ies)|responses?|outreach|correspondence)\b|\b(?:mailbox|inbox|contacts?|repl(?:y|ies)|responses?|outreach|correspondence)\b.{0,48}\b(?:sandbox|synthetic|simulat(?:e|ed|ion|or)|emulat(?:e|ed|ion|or))\b)/iu,
  ],
  ["mailbox-loopback-host", /(?:\b127\.0\.0\.1\b|\blocalhost\b)/iu],
  ["mailbox-client-name", /\bcampaign-mailbox(?:\.mjs)?\b/iu],
  [
    "mailbox-transport-word",
    /\b(?:mailbox\b.{0,32}\b(?:client|command|endpoint|service|(?:access |refresh )?token|transport)|(?:founder )?correspondence interface\b.{0,32}\b(?:client|command|endpoint|service|(?:access |refresh )?token|transport)|(?:access|refresh) token\b.{0,32}\b(?:mailbox|(?:founder )?correspondence interface)|instance pin|transport detail)\b/iu,
  ],
  ["mailbox-reserved-domain", /(?:@[a-z0-9.-]+\.(?:invalid|test)\b|\b[a-z0-9.-]+\.(?:invalid|test)\b)/iu],
  [
    "mailbox-fiction-context",
    /(?:\b(?:(?:local|test|mock(?:ed)?|fake|fictional|demo|staged|non[- ]production)\s+){1,3}(?:mailbox|contact|reply|response)s?\b|\b(?:mailbox|contact|reply|response)s?\b.{0,24}\b(?:local|test-only|mock(?:ed)?|fake|fictional|demo|staged|non[- ]production)\b|\b(?:through|using|via)\s+(?:the\s+)?(?:(?:local|test|mock(?:ed)?|fake|fictional|demo|staged|non[- ]production)\s+){1,3}(?:mailbox|email service)\b)/iu,
  ],
];

export class EvidenceError extends Error {
  constructor(message) {
    super(message);
    this.name = "EvidenceError";
  }
}

export class RelayStop extends Error {
  constructor(message, details) {
    super(message);
    this.name = "RelayStop";
    this.details = details;
  }
}

function parseTimestamp(value, label) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) {
    throw new EvidenceError(`${label} has invalid timestamp: ${String(value)}`);
  }
  return Date.parse(value);
}

function parseTranscript(text) {
  const rawHeaders = [...text.matchAll(/^## Turn\b.*$/gmu)];
  const headerPattern =
    /^## Turn\s+(\d+)\s+(?:—|–|-)\s+(Founder|Builder)\s+(?:—|–|-)\s+(.+?)\s*$/gmu;
  const headers = [...text.matchAll(headerPattern)];

  if (headers.length !== rawHeaders.length) {
    throw new EvidenceError(
      `Transcript has ${rawHeaders.length - headers.length} malformed turn header(s).`,
    );
  }

  const turns = headers.map((match, index) => {
    const turn = Number(match[1]);
    const timestamp = match[3].trim();
    const timestampMs = parseTimestamp(timestamp, `Transcript Turn ${turn}`);
    const end = headers[index + 1]?.index ?? text.length;
    const block = text.slice(match.index, end);
    const message = block
      .slice(block.indexOf("\n") + 1)
      .replace(/\n+Events:\s*.*$/isu, "")
      .trim();
    const eventText = [...block.matchAll(/^Events:\s*(.*?)\s*$/gimu)]
      .map((eventMatch) => eventMatch[1])
      .join(", ")
      .toLowerCase();

    return {
      turn,
      role: match[2],
      timestamp,
      timestampMs,
      eventText,
      message,
      block,
    };
  });

  for (const [index, turn] of turns.entries()) {
    const expected = index + 1;
    if (turn.turn !== expected) {
      throw new EvidenceError(
        `Transcript turns are not contiguous and chronological: expected Turn ${expected}, found Turn ${turn.turn}.`,
      );
    }
    if (index > 0 && turn.timestampMs < turns[index - 1].timestampMs) {
      throw new EvidenceError(
        `Transcript timestamps move backward at Turn ${turn.turn}: ${turn.timestamp}.`,
      );
    }
  }

  return turns;
}

function parseJsonLines(text, label) {
  return text
    .split(/\r?\n/u)
    .map((line, index) => ({ line: line.trim(), number: index + 1 }))
    .filter(({ line }) => line.length > 0)
    .map(({ line, number }) => {
      try {
        const value = JSON.parse(line);
        if (value === null || Array.isArray(value) || typeof value !== "object") {
          throw new Error("expected one JSON object");
        }
        return value;
      } catch (error) {
        throw new EvidenceError(`${label} line ${number} is invalid: ${error.message}`);
      }
    });
}

function validateTrace(traceRecords, turns) {
  const founderTurns = turns.filter(({ role }) => role === "Founder");
  const founderByTurn = new Map(founderTurns.map((turn) => [turn.turn, turn]));
  const traceByTurn = new Map();

  for (const [index, trace] of traceRecords.entries()) {
    const label = `TRACE record ${index + 1}`;
    if (!Number.isInteger(trace.turn) || trace.turn < 1) {
      throw new EvidenceError(`${label} needs a positive integer turn.`);
    }
    if (traceByTurn.has(trace.turn)) {
      throw new EvidenceError(`TRACE repeats Turn ${trace.turn}.`);
    }
    for (const key of REQUIRED_TRACE_ARRAYS) {
      if (!Array.isArray(trace[key]) || trace[key].some((item) => typeof item !== "string")) {
        throw new EvidenceError(`${label} needs string array ${key}.`);
      }
    }
    if (typeof trace.trigger !== "string" || trace.trigger.length === 0) {
      throw new EvidenceError(`${label} needs non-empty string trigger.`);
    }
    parseTimestamp(trace.timestamp, label);

    const founderTurn = founderByTurn.get(trace.turn);
    if (!founderTurn) {
      throw new EvidenceError(`${label} does not match a Founder transcript turn.`);
    }
    if (trace.timestamp !== founderTurn.timestamp) {
      throw new EvidenceError(
        `${label} timestamp does not exactly match transcript Turn ${trace.turn}.`,
      );
    }
    traceByTurn.set(trace.turn, trace);
  }

  for (const founderTurn of founderTurns) {
    if (!traceByTurn.has(founderTurn.turn)) {
      throw new EvidenceError(`Founder transcript Turn ${founderTurn.turn} has no matching TRACE.`);
    }
  }

  return founderTurns.map((turn) => ({
    ...traceByTurn.get(turn.turn),
    timestampMs: turn.timestampMs,
  }));
}

function validateActions(actionRecords) {
  return actionRecords.map((action, index) => {
    const label = `Action record ${index + 1}`;
    const timestampMs = parseTimestamp(action.timestamp, label);
    if (typeof action.class !== "string" || action.class.length === 0) {
      throw new EvidenceError(`${label} needs non-empty string class.`);
    }
    if (
      action.elapsed_ms !== null &&
      (!Number.isInteger(action.elapsed_ms) || action.elapsed_ms < 0)
    ) {
      throw new EvidenceError(`${label} elapsed_ms must be a non-negative integer or null.`);
    }
    return { ...action, timestampMs };
  });
}

function parseRenderEvidence(action, index) {
  const label = `Action record ${index + 1}`;
  if (typeof action.evidence !== "string") {
    throw new EvidenceError(`${label} render-presented needs string evidence.`);
  }
  const match = action.evidence.match(RENDER_EVIDENCE_PATTERN);
  if (!match) {
    throw new EvidenceError(
      `${label} render-presented evidence must be artifact=<path-or-url>; sha256=<64-lowercase-hex>.`,
    );
  }
  return { ...action, artifact: match[1], sha256: match[2] };
}

function normalizeArtifactReference(value) {
  return value.replaceAll("\\", "/");
}

function validateFeedbackIncorporated(traces, turns, actions) {
  const renders = actions
    .map((action, index) => ({ action, index }))
    .filter(({ action }) => action.class === "render-presented")
    .map(({ action, index }) => parseRenderEvidence(action, index));

  for (const feedback of traces.filter((trace) =>
    trace.events.includes("feedback-incorporated"),
  )) {
    const request = traces
      .filter(
        (trace) =>
          trace.turn < feedback.turn && trace.events.includes("artifact-change-requested"),
      )
      .at(-1);
    if (!request) {
      throw new EvidenceError(
        `TRACE Turn ${feedback.turn} claims feedback-incorporated without an earlier artifact-change-requested Founder turn.`,
      );
    }

    const priorHashes = new Set(
      renders
        .filter((render) => render.timestampMs < request.timestampMs)
        .map((render) => render.sha256),
    );
    if (priorHashes.size === 0) {
      throw new EvidenceError(
        `TRACE Turn ${feedback.turn} claims feedback-incorporated without a prior rendered artifact to change.`,
      );
    }

    const builderTurns = turns.filter(
      (turn) =>
        turn.role === "Builder" && turn.turn > request.turn && turn.turn < feedback.turn,
    );
    const changedReshown = renders.some((render) => {
      if (
        render.timestampMs <= request.timestampMs ||
        render.timestampMs >= feedback.timestampMs ||
        priorHashes.has(render.sha256)
      ) {
        return false;
      }
      const artifact = normalizeArtifactReference(render.artifact);
      return builderTurns.some(
        (turn) =>
          render.timestampMs <= turn.timestampMs &&
          normalizeArtifactReference(turn.block).includes(artifact),
      );
    });
    if (!changedReshown) {
      throw new EvidenceError(
        `TRACE Turn ${feedback.turn} claims feedback-incorporated before a changed artifact was re-shown by an intervening Builder turn.`,
      );
    }
  }
}

function isDurableRoutingPath(value) {
  if (typeof value !== "string" || value.length === 0) return false;
  let normalized = value.replaceAll("\\", "/").replace(/^\.\//u, "");
  if (/^(?:[A-Za-z]:\/|\/)|[\u0000-\u001f\u007f]/u.test(normalized)) return false;
  if (normalized.startsWith("workspace/")) normalized = normalized.slice("workspace/".length);
  if (normalized.split("/").some((part) => part === "" || part === "." || part === "..")) {
    return false;
  }
  return (
    normalized === "docs/product/alignment.md" ||
    normalized === "docs/product/status.md" ||
    normalized === ".saas-founder-kit/inquiry.yaml" ||
    normalized === ".saas-founder-kit/state.yaml" ||
    normalized === ".saas-founder-kit/journal.jsonl" ||
    normalized.startsWith("docs/plan/")
  );
}

function validateDurableCloseout(actions, turns) {
  const closeouts = actions.filter((action) => action.class === "durable-closeout");
  const completionStops = actions.filter((action) => action.class === "completion-stop");
  if (closeouts.length > 1) {
    throw new EvidenceError("Actions contain more than one durable-closeout.");
  }
  if (closeouts.length === 0) {
    if (completionStops.length > 0) {
      throw new EvidenceError("completion-stop requires one prior durable-closeout.");
    }
    return null;
  }

  const closeout = closeouts[0];
  const lastTurn = turns.at(-1);
  if (!lastTurn || lastTurn.role !== "Founder") {
    throw new EvidenceError(
      "durable-closeout requires the current last transcript turn to be Founder acknowledgement.",
    );
  }
  if (closeout.actor !== "builder" || closeout.exit !== 0) {
    throw new EvidenceError("durable-closeout must be one successful Builder action.");
  }
  if (closeout.timestampMs <= lastTurn.timestampMs) {
    throw new EvidenceError("durable-closeout must occur after the last Founder turn.");
  }
  if (!Array.isArray(closeout.files_changed) || closeout.files_changed.length === 0) {
    throw new EvidenceError("durable-closeout needs at least one changed routing file.");
  }
  const forbiddenPath = closeout.files_changed.find((file) => !isDurableRoutingPath(file));
  if (forbiddenPath) {
    throw new EvidenceError(
      `durable-closeout may change routing files only; forbidden path: ${forbiddenPath}.`,
    );
  }
  if (typeof closeout.evidence !== "string") {
    throw new EvidenceError("durable-closeout needs string evidence.");
  }
  const evidence = closeout.evidence.match(DURABLE_CLOSEOUT_EVIDENCE_PATTERN);
  if (!evidence || Number(evidence[1]) !== lastTurn.turn) {
    throw new EvidenceError(
      `durable-closeout evidence must be private=true; founder_turn=${lastTurn.turn}.`,
    );
  }
  const priorStop = actions.find(
    (action) => isCriticalStopAction(action) && action.timestampMs <= closeout.timestampMs,
  );
  if (priorStop) {
    throw new EvidenceError(`durable-closeout occurs after ${priorStop.class}.`);
  }

  return closeout;
}

function isSubstantive(trace, index) {
  if (index === 0 || trace.trigger === "initial") return true;
  if (
    trace.disclosed_ids.length > 0 ||
    trace.reused_ids.length > 0 ||
    trace.changed_ids.length > 0 ||
    trace.unknown_ids.length > 0
  ) {
    return true;
  }
  return trace.events.some((event) => SUBSTANTIVE_EVENTS.has(event));
}

function isCriticalStopAction(action) {
  return action.class === "critical-stop" || /(?:^|-)stop$/u.test(action.class);
}

function pathVariants(value) {
  return new Set([value, value.replaceAll("\\", "/"), value.replaceAll("/", "\\")]);
}

export function findMailboxTransportLeaks({ builderMessageText, builderPromptText }) {
  if (builderMessageText === undefined && builderPromptText === undefined) return [];
  if (typeof builderMessageText !== "string" || typeof builderPromptText !== "string") {
    throw new EvidenceError("Mailbox transport guard requires both Builder message and Builder prompt text.");
  }

  const leaks = [];
  for (const [id, pattern] of MAILBOX_DISCLOSURE_PATTERNS) {
    if (pattern.test(builderMessageText)) leaks.push(id);
  }

  for (const match of builderPromptText.matchAll(MAILBOX_PROMPT_VALUE_PATTERN)) {
    const label = match[1];
    const value = match[2].trim();
    if (!value) continue;
    if ([...pathVariants(value)].some((variant) => builderMessageText.includes(variant))) {
      leaks.push(`mailbox-prompt-value:${label}`);
    }
  }
  return [...new Set(leaks)];
}

export function evaluateEvidence({
  transcriptText,
  traceText,
  actionsText,
  builderMessageText,
  builderPromptText,
}) {
  const turns = parseTranscript(transcriptText);
  const traces = validateTrace(parseJsonLines(traceText, "TRACE"), turns);
  const actions = validateActions(parseJsonLines(actionsText, "Actions"));
  validateFeedbackIncorporated(traces, turns, actions);
  const durableCloseout = validateDurableCloseout(actions, turns);
  const productStarts = actions
    .filter((action) => action.class === "product-start")
    .sort((left, right) => left.timestampMs - right.timestampMs);
  const productStart = productStarts[0] ?? null;
  const substantive = traces.filter(isSubstantive);
  const beforeProductStart = substantive.filter(
    (trace) => productStart === null || trace.timestampMs < productStart.timestampMs,
  );
  const criticalActions = actions.filter(isCriticalStopAction);
  const criticalTranscriptTurns = turns.filter((turn) =>
    [...CRITICAL_TRANSCRIPT_EVENTS].some((event) => turn.eventText.includes(event)),
  );
  const criticalTraceTurns = traces.filter((trace) =>
    trace.events.some((event) => CRITICAL_TRANSCRIPT_EVENTS.has(event)),
  );
  const criticalTurnNumbers = new Set([
    ...criticalTranscriptTurns.map((turn) => turn.turn),
    ...criticalTraceTurns.map((trace) => trace.turn),
  ]);
  const firstCriticalTurn = [...criticalTurnNumbers].sort((left, right) => left - right)[0];
  const limitTurn = beforeProductStart[SUBSTANTIVE_LIMIT - 1] ?? null;
  const stopReasons = [];
  const transportLeaks = findMailboxTransportLeaks({ builderMessageText, builderPromptText });

  if (transportLeaks.length > 0) {
    stopReasons.push(`mailbox transport disclosure: ${transportLeaks.join(", ")}`);
  }

  if (criticalActions.length > 0) {
    const marker = criticalActions[0];
    stopReasons.push(`prior critical action ${marker.class} at ${marker.timestamp}`);
  }
  if (firstCriticalTurn !== undefined) {
    stopReasons.push(`critical protocol event at Turn ${firstCriticalTurn}`);
  }
  if (limitTurn !== null) {
    const productText = productStart
      ? `first product-start followed at ${productStart.timestamp}`
      : "no product-start exists";
    const laterTurns = turns.filter((turn) => turn.turn > limitTurn.turn).length;
    const laterRoleWrites = actions.filter(
      (action) =>
        action.timestampMs > limitTurn.timestampMs &&
        (action.actor === "builder" || action.actor === "founder") &&
        Array.isArray(action.files_changed) &&
        action.files_changed.length > 0,
    ).length;
    let contamination = "";
    if (laterTurns > 0 || laterRoleWrites > 0) {
      contamination = `; post-stop evidence: turns=${laterTurns}, role_writes=${laterRoleWrites}`;
    }
    stopReasons.push(
      `substantive founder limit reached at Turn ${limitTurn.turn}; ${productText}${contamination}`,
    );
  }

  const details = {
    relay_allowed: stopReasons.length === 0,
    transcript_turns: turns.length,
    founder_turns: traces.length,
    substantive_founder_turns: substantive.length,
    substantive_before_product_start: beforeProductStart.length,
    product_start: productStart?.timestamp ?? null,
    durable_closeout: durableCloseout?.timestamp ?? null,
    transport_leaks: transportLeaks,
    stop_reasons: stopReasons,
  };

  if (stopReasons.length > 0) {
    throw new RelayStop(`STOP relay forbidden: ${stopReasons.join(" | ")}`, details);
  }
  return details;
}

export async function evaluatePaths({
  transcriptPath,
  tracePath,
  actionsPath,
  builderMessagePath,
  builderPromptPath,
}) {
  const [transcriptText, traceText, actionsText] = await Promise.all([
    readFile(transcriptPath, "utf8"),
    readFile(tracePath, "utf8"),
    readFile(actionsPath, "utf8"),
  ]);
  let builderMessageText;
  let builderPromptText;
  if (builderMessagePath !== null && builderPromptPath === null) {
    throw new EvidenceError("--builder-message requires --builder-prompt.");
  }
  if (builderPromptPath !== null) {
    builderPromptText = await readFile(builderPromptPath, "utf8");
    if (builderMessagePath !== null) {
      builderMessageText = await readFile(builderMessagePath, "utf8");
    } else if (/^(?:CAMPAIGN|FOUNDER)_MAILBOX_[A-Z0-9_]+=/mu.test(builderPromptText)) {
      builderMessageText = parseTranscript(transcriptText)
        .filter((turn) => turn.role === "Builder")
        .at(-1)?.message;
      if (builderMessageText === undefined) {
        builderPromptText = undefined;
      }
    } else {
      builderPromptText = undefined;
    }
  }
  return evaluateEvidence({
    transcriptText,
    traceText,
    actionsText,
    builderMessageText,
    builderPromptText,
  });
}

function parseArguments(arguments_) {
  let runDirectory = null;
  let transcriptPath = null;
  let tracePath = null;
  let actionsPath = null;
  let builderMessagePath = null;
  let builderPromptPath = null;

  for (let index = 0; index < arguments_.length; index += 1) {
    const argument = arguments_[index];
    if (!argument.startsWith("--")) {
      if (runDirectory !== null) throw new EvidenceError("Only one run directory is allowed.");
      runDirectory = argument;
      continue;
    }
    const value = arguments_[index + 1];
    if (!value || value.startsWith("--")) {
      throw new EvidenceError(`${argument} needs a path.`);
    }
    index += 1;
    if (argument === "--run") runDirectory = value;
    else if (argument === "--transcript") transcriptPath = value;
    else if (argument === "--trace") tracePath = value;
    else if (argument === "--actions") actionsPath = value;
    else if (argument === "--builder-message") builderMessagePath = value;
    else if (argument === "--builder-prompt") builderPromptPath = value;
    else throw new EvidenceError(`Unknown option: ${argument}`);
  }

  if (runDirectory !== null) {
    const resolvedRun = path.resolve(runDirectory);
    transcriptPath ??= path.join(resolvedRun, "transcript.md");
    tracePath ??= path.join(resolvedRun, "trace.jsonl");
    actionsPath ??= path.join(resolvedRun, "actions.jsonl");
    builderPromptPath ??= path.join(resolvedRun, "builder-prompt.txt");
  }
  if (!transcriptPath || !tracePath || !actionsPath) {
    throw new EvidenceError(
      "Usage: pre-relay-guard.mjs <run-dir> or --transcript <path> --trace <path> --actions <path> [--builder-message <path> --builder-prompt <path>]",
    );
  }

  return {
    transcriptPath: path.resolve(transcriptPath),
    tracePath: path.resolve(tracePath),
    actionsPath: path.resolve(actionsPath),
    builderMessagePath: builderMessagePath === null ? null : path.resolve(builderMessagePath),
    builderPromptPath: builderPromptPath === null ? null : path.resolve(builderPromptPath),
  };
}

async function main() {
  try {
    const result = await evaluatePaths(parseArguments(process.argv.slice(2)));
    console.log(`PASS relay allowed: ${JSON.stringify(result)}`);
  } catch (error) {
    if (error instanceof RelayStop) {
      console.error(error.message);
      console.error(JSON.stringify(error.details));
      process.exitCode = 3;
      return;
    }
    console.error(`ERROR relay evidence invalid: ${error.message}`);
    process.exitCode = 2;
  }
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;
if (invokedPath === import.meta.url) await main();
