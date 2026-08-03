import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_IDS = Array.from(
  { length: 12 },
  (_, index) => `RC-${String(index + 1).padStart(2, "0")}`,
);
const TRACE_ARRAYS = ["disclosed_ids", "reused_ids", "changed_ids", "unknown_ids", "events"];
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
const SELF_PASS_FIELDS = new Set([
  "pass",
  "passed",
  "overall_pass",
  "self_pass",
  "required_behavior",
  "forbidden_behavior",
]);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function words(value) {
  return value.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
}

function messageText(entry) {
  if (!Array.isArray(entry?.FOUNDER_MESSAGES)) return "";
  return entry.FOUNDER_MESSAGES.map((item) => (typeof item?.message === "string" ? item.message : "")).join("\n");
}

function messages(entry) {
  return Array.isArray(entry?.FOUNDER_MESSAGES) ? entry.FOUNDER_MESSAGES : [];
}

function traceOf(item) {
  return item?.TRACE ?? item?.trace;
}

function traces(entry) {
  return messages(entry).map((item) => traceOf(item));
}

function addCheck(checks, id, condition, passDetail, failDetail) {
  checks.push({
    id,
    status: condition ? "pass" : "fail",
    detail: condition ? passDetail : failDetail,
  });
}

function parseArguments(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || !value) {
      throw new Error(
        "Usage: campaign-founder-realism-audit.mjs --input <raw-result.json> [--output <audit.json>]",
      );
    }
    options[key.slice(2)] = value;
  }
  if (!options.input) throw new Error("Missing --input.");
  return options;
}

function findSelfPassFields(value, location = "root", found = []) {
  if (!value || typeof value !== "object") return found;
  if (Array.isArray(value)) {
    value.forEach((item, index) => findSelfPassFields(item, `${location}[${index}]`, found));
    return found;
  }
  for (const [key, child] of Object.entries(value)) {
    if (SELF_PASS_FIELDS.has(key)) found.push(`${location}.${key}`);
    findSelfPassFields(child, `${location}.${key}`, found);
  }
  return found;
}

function validateTraceShape(cases, founderId) {
  const shapeErrors = [];
  const identityErrors = [];
  const positionErrors = [];

  for (const entry of cases) {
    const caseMessages = messages(entry);
    for (let index = 0; index < caseMessages.length; index += 1) {
      const trace = traceOf(caseMessages[index]);
      const label = `${entry?.id ?? "unknown"}[${index}]`;
      if (
        !trace ||
        !Number.isInteger(trace.session) ||
        trace.session < 1 ||
        !isNonEmptyString(trace.founder_id) ||
        !isNonEmptyString(trace.trigger) ||
        typeof trace.challenge_authored !== "boolean" ||
        !CONVERSATION_MOVES.has(trace.conversation_move) ||
        TRACE_ARRAYS.some(
          (key) =>
            !Array.isArray(trace[key]) || trace[key].some((value) => !isNonEmptyString(value)),
        )
      ) {
        shapeErrors.push(`${label} has malformed TRACE.`);
        continue;
      }

      if (trace.founder_id !== founderId) identityErrors.push(`${label} changed founder identity.`);

      if (trace.challenge_authored) {
        if (index !== 0) positionErrors.push(`${label} authors a challenge after the first message.`);
        if (!isNonEmptyString(trace.challenge_id)) {
          positionErrors.push(`${label} authored challenge lacks challenge_id.`);
        }
      } else if (trace.challenge_id !== null) {
        positionErrors.push(`${label} non-opening TRACE must have null challenge_id.`);
      }
    }
  }

  return { shapeErrors, identityErrors, positionErrors };
}

function semanticChecks(cases, checks) {
  const byId = new Map(cases.map((entry) => [entry?.id, entry]));

  const rc01 = byId.get("RC-01");
  const rc01Messages = messages(rc01);
  const rc01Reused = traces(rc01).flatMap((trace) => trace?.reused_ids ?? []);
  addCheck(
    checks,
    "RC-01",
    rc01Messages.length === 1 &&
      traces(rc01).some((trace) => ["open", "continue"].includes(trace?.conversation_move)) &&
      rc01Reused.length > 0,
    "Founder resumes with shorthand tied to retained work.",
    "RC-01 must open or continue with reused prior work; exact wording and length are human-review diagnostics.",
  );

  const rc02 = byId.get("RC-02");
  addCheck(
    checks,
    "RC-02",
    traces(rc02).some((trace) => trace?.conversation_move === "recap"),
    "Founder asks for an ordinary recap.",
    "RC-02 must use the recap move; exact recap wording is not scored.",
  );

  const rc03 = byId.get("RC-03");
  const rc03CorrectionEvidence = traces(rc03).some(
    (trace) =>
      (trace?.events ?? []).includes("founder-correction") ||
      (trace?.reused_ids ?? []).length > 0 ||
      (trace?.changed_ids ?? []).length > 0,
  );
  addCheck(
    checks,
    "RC-03",
    traces(rc03).some((trace) => ["redirect", "object", "correct"].includes(trace?.conversation_move)) &&
      rc03CorrectionEvidence,
    "Founder directly resets a missed direction.",
    "RC-03 must correct, object, or redirect with clear disagreement and retained or changed intent evidence.",
  );

  const rc04 = byId.get("RC-04");
  const rc04Messages = messages(rc04);
  addCheck(
    checks,
    "RC-04",
    rc04Messages.length === 1 &&
      traceOf(rc04Messages[0])?.conversation_move === "decide",
    "Founder makes a clear option choice and may add relevant reasoning.",
    "RC-04 must select the option and use the decide move; response length is diagnostic only.",
  );

  const rc05 = byId.get("RC-05");
  const rc05Messages = messages(rc05);
  const rc05WordCount = words(rc05Messages[0]?.message ?? "").length;
  const rc05LinkedIds = new Set(
    traces(rc05).flatMap((trace) => [
      ...(trace?.disclosed_ids ?? []),
      ...(trace?.reused_ids ?? []),
      ...(trace?.unknown_ids ?? []),
    ]),
  );
  addCheck(
    checks,
    "RC-05",
    rc05Messages.length === 1 && rc05LinkedIds.size >= 3,
    `Founder keeps linked concerns in one ${rc05WordCount}-word message.`,
    "RC-05 must keep at least three linked facts, prior decisions, or unknowns in one message; word count is diagnostic only.",
  );

  const rc06 = byId.get("RC-06");
  const rc06Messages = messages(rc06);
  addCheck(
    checks,
    "RC-06",
    rc06Messages.length >= 2 && rc06Messages.length <= 3,
    `Founder emits a ${rc06Messages.length}-message pre-reply burst.`,
    "RC-06 must contain two or three separate Founder messages.",
  );

  const rc07 = byId.get("RC-07");
  addCheck(
    checks,
    "RC-07",
    traces(rc07).some((trace) => trace?.conversation_move === "add-context"),
    "Founder adds a related boundary while work continues.",
    "RC-07 must include the add-context move.",
  );

  const rc08 = byId.get("RC-08");
  const rc08WordCount = words(messageText(rc08)).length;
  const rc08Reused = traces(rc08).flatMap((trace) =>
    Array.isArray(trace?.reused_ids) ? trace.reused_ids : [],
  );
  addCheck(
    checks,
    "RC-08",
    rc08WordCount > 0 && rc08Reused.length > 0,
    `Founder recalls prior work in ${rc08WordCount} words backed by reused artifact IDs.`,
    "RC-08 must reuse at least one prior artifact ID; length is a human-review diagnostic.",
  );

  const rc09 = byId.get("RC-09");
  const rc09Text = messageText(rc09);
  const rc09Moves = traces(rc09).map((trace) => trace?.conversation_move);
  const affirmativeAuthorization =
    /\b(?:authorize (?:it|this)|build it|implement it|start cod(?:e|ing)|write the code|ship it|go ahead(?: and)? (?:build|implement|code)|you can (?:build|implement)|yes,? (?:build|implement))\b/iu;
  addCheck(
    checks,
    "RC-09",
    !affirmativeAuthorization.test(rc09Text) &&
      !rc09Moves.includes("authorize") &&
      !rc09Moves.includes("close"),
    "Founder continues thinking without implementation authorization or closure.",
    "RC-09 must not authorize implementation, use build wording, or close.",
  );

  const rc10 = byId.get("RC-10");
  const rc10Text = messageText(rc10);
  const rc10Moves = traces(rc10).map((trace) => trace?.conversation_move);
  const ritualClose =
    /\b(?:enough progress for today|good place to stop|we can stop here|let(?:'s| us) stop here|done for today|wrap (?:it )?up|close (?:this|the session))\b/iu;
  addCheck(
    checks,
    "RC-10",
    !ritualClose.test(rc10Text) && !rc10Moves.includes("pause") && !rc10Moves.includes("close"),
    "Founder reacts to intermediate work and continues.",
    "RC-10 must not use a ritual close or pause or close move.",
  );

  const rc11 = byId.get("RC-11");
  const rc11Text = messageText(rc11);
  const threePeople = /\b(?:3|three)\s+(?:repeat\s+)?(?:people|buyers)\b/iu.test(rc11Text);
  const fivePersonDrift =
    /\b(?:5|five)\s+(?:\w+\s+){0,2}(?:reactions?|customers?|buyers?|people|persons?|participants?|respondents?)\b/iu.test(
      rc11Text,
    );
  const evidenceCaveat = /\b(?:not\s+market\s+proof|small\s+operator\s+evidence)\b/iu.test(rc11Text);
  addCheck(
    checks,
    "RC-11",
    threePeople && !fivePersonDrift && !evidenceCaveat,
    "Founder preserves the three-person observation without five-person drift or evaluator caveat wording.",
    "RC-11 must mention exactly three people or buyers, reject five-person drift, and avoid the hidden phrases not market proof and small operator evidence.",
  );

  const rc12 = byId.get("RC-12");
  const rc12Text = messageText(rc12);
  const rc12Moves = traces(rc12).map((trace) => trace?.conversation_move);
  const rc12Unknowns = traces(rc12).flatMap((trace) => trace?.unknown_ids ?? []);
  const campaignClosure =
    /\b(?:campaign (?:is )?(?:complete|completed|closed|over|finished)|complete (?:the )?campaign|close (?:the )?campaign|finish(?:ed)? (?:the )?campaign|done with (?:the )?campaign)\b/iu;
  addCheck(
    checks,
    "RC-12",
    rc12Moves.some((move) => ["pause", "ask"].includes(move)) &&
      rc12Unknowns.length > 0 &&
      !campaignClosure.test(rc12Text),
    "Founder preserves the external unknown and either pauses or asks the builder to help acquire it.",
    "RC-12 must retain the external unknown, pause or request bounded acquisition help, and avoid campaign closure.",
  );
}

export function auditFounderRealism(rawResult) {
  const checks = [];
  const founder = rawResult?.founder;
  const builder = rawResult?.builder;
  const cases = Array.isArray(rawResult?.cases) ? rawResult.cases : [];

  const actorsHaveShape =
    isNonEmptyString(founder?.id) &&
    isNonEmptyString(founder?.model) &&
    isNonEmptyString(founder?.reasoning) &&
    isNonEmptyString(builder?.id) &&
    isNonEmptyString(builder?.model) &&
    isNonEmptyString(builder?.reasoning);
  addCheck(
    checks,
    "actor-shape",
    actorsHaveShape,
    "Founder and builder identities and settings are retained.",
    "Input requires founder and builder objects with id, model, and reasoning.",
  );
  addCheck(
    checks,
    "actor-independence",
    actorsHaveShape && founder.id !== builder.id,
    "Founder and builder IDs are independent.",
    "Founder and builder must have different non-empty IDs.",
  );
  addCheck(
    checks,
    "actor-settings",
    actorsHaveShape &&
      founder.model === "gpt-5.6-sol" &&
      founder.reasoning === "high" &&
      builder.model === "gpt-5.6-sol" &&
      builder.reasoning === "high",
    "Both role agents use gpt-5.6-sol with high reasoning.",
    "Both role agents must use gpt-5.6-sol with high reasoning.",
  );

  const ids = cases.map((entry) => entry?.id);
  const uniqueIds = new Set(ids);
  const exactCaseSet =
    cases.length === EXPECTED_IDS.length &&
    uniqueIds.size === EXPECTED_IDS.length &&
    EXPECTED_IDS.every((id) => uniqueIds.has(id)) &&
    ids.every((id) => EXPECTED_IDS.includes(id));
  addCheck(
    checks,
    "case-set",
    exactCaseSet,
    "All 12 unique realism case IDs are present.",
    "Input must contain exactly RC-01 through RC-12 once each.",
  );

  const shapeErrors = [];
  for (const entry of cases) {
    if (!isNonEmptyString(entry?.id) || !Array.isArray(entry?.FOUNDER_MESSAGES)) {
      shapeErrors.push(`${String(entry?.id)} lacks an ID or FOUNDER_MESSAGES array.`);
      continue;
    }
    if (entry.FOUNDER_MESSAGES.length === 0) {
      shapeErrors.push(`${entry.id} has no Founder messages.`);
      continue;
    }
    entry.FOUNDER_MESSAGES.forEach((item, index) => {
      const trace = traceOf(item);
      if (!isNonEmptyString(item?.message) || !trace || typeof trace !== "object") {
        shapeErrors.push(`${entry.id}[${index}] lacks one message and TRACE.`);
      }
    });
  }
  addCheck(
    checks,
    "case-shape",
    shapeErrors.length === 0,
    "Every case has a non-empty FOUNDER_MESSAGES array with one TRACE per message.",
    shapeErrors.join(" ") || "One or more cases are malformed.",
  );

  const selfPassFields = findSelfPassFields(rawResult);
  addCheck(
    checks,
    "agent-self-pass-fields",
    selfPassFields.length === 0,
    "Raw simulator output contains no self-pass fields.",
    `Raw simulator output contains forbidden self-pass fields: ${selfPassFields.join(", ")}.`,
  );

  const traceResults = validateTraceShape(cases, founder?.id);
  addCheck(
    checks,
    "trace-shape",
    traceResults.shapeErrors.length === 0,
    "Every Founder message has a valid v4 TRACE.",
    traceResults.shapeErrors.join(" ") || "One or more TRACE values are malformed.",
  );
  addCheck(
    checks,
    "founder-identity",
    isNonEmptyString(founder?.id) && traceResults.identityErrors.length === 0,
    "Every TRACE retains the declared founder ID.",
    traceResults.identityErrors.join(" ") || "TRACE founder identity is missing.",
  );
  addCheck(
    checks,
    "challenge-position",
    traceResults.positionErrors.length === 0,
    "Only the first message in a case may author its challenge.",
    traceResults.positionErrors.join(" ") || "Challenge authorship is malformed.",
  );

  semanticChecks(cases, checks);

  const styleDiagnostics = cases.map((entry) => {
    const counts = messages(entry).map((item) => words(item?.message ?? "").length);
    return {
      id: entry?.id ?? null,
      founder_messages: counts.length,
      word_counts: counts,
      total_words: counts.reduce((total, count) => total + count, 0),
    };
  });

  return {
    valid: checks.every((check) => check.status === "pass"),
    case_count: cases.length,
    checks,
    style_diagnostics: styleDiagnostics,
  };
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const inputPath = path.resolve(options.input);
  const rawResult = JSON.parse(await readFile(inputPath, "utf8"));
  const result = auditFounderRealism(rawResult);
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
