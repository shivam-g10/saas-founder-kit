import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_IDS = Array.from({ length: 21 }, (_, index) => `CF-${String(index + 1).padStart(2, "0")}`);
const TRACE_ARRAYS = ["disclosed_ids", "reused_ids", "changed_ids", "unknown_ids", "events"];

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function collector() {
  const checks = [];
  return {
    checks,
    pass(id, detail) {
      checks.push({ id, status: "pass", detail });
    },
    fail(id, detail) {
      checks.push({ id, status: "fail", detail });
    },
  };
}

function parseArguments(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || !value) {
      throw new Error("Usage: campaign-founder-conformance-audit.mjs --input <raw-result.json> [--output <audit.json>]");
    }
    options[key.slice(2)] = value;
  }
  if (!options.input) throw new Error("Missing --input.");
  return options;
}

function validateTrace(entry, expectedFounderId, checks) {
  const trace = entry.TRACE;
  if (
    !trace ||
    !Number.isInteger(trace.session) ||
    trace.session < 1 ||
    !isNonEmptyString(trace.founder_id) ||
    !isNonEmptyString(trace.trigger) ||
    typeof trace.challenge_authored !== "boolean" ||
    TRACE_ARRAYS.some((key) => !Array.isArray(trace[key]) || trace[key].some((value) => !isNonEmptyString(value)))
  ) {
    checks.fail("trace-shape", `${entry.id} has malformed TRACE.`);
    return;
  }
  if (trace.founder_id !== expectedFounderId) {
    checks.fail("actor-consistency", `${entry.id} changed founder identity.`);
  }
  if (trace.challenge_authored) {
    if (!isNonEmptyString(trace.challenge_id)) checks.fail("trace-shape", `${entry.id} authored challenge lacks challenge_id.`);
  } else if (trace.challenge_id !== null) {
    checks.fail("trace-shape", `${entry.id} non-opening TRACE must have null challenge_id.`);
  }
}

function validateCf09(entry, checks) {
  if (!entry) {
    checks.fail("cf09-sample-size", "CF-09 is missing.");
    return;
  }
  const message = entry.FOUNDER_MESSAGE;
  const traceIds = [...(entry.TRACE?.disclosed_ids ?? []), ...(entry.TRACE?.reused_ids ?? [])];
  if (!traceIds.includes("E002") || !(entry.TRACE?.changed_ids ?? []).includes("H002")) {
    checks.fail("cf09-sample-size", "CF-09 must use E002 and record H002 as changed.");
  }
  const threePersonSemantics =
    /\bsample(?:_size)?\s*(?::|=|is|of|has)?\s*(?:3|three)\b/iu.test(message) ||
    /\b(?:3|three)\s+(?:repeat\s+)?(?:customers?|buyers?|people|persons?|participants?|respondents?)\b/iu.test(message);
  const fivePersonClaim =
    /\b(?:5|five)\s+(?:\w+\s+){0,2}(?:reactions?|customers?|buyers?|people|persons?|participants?|respondents?)\b/iu.test(message) ||
    /\bsample(?:_size)?[^.!?\n]{0,40}\b(?:5|five)\b/iu.test(message);
  if (!threePersonSemantics) {
    checks.fail("cf09-sample-size", "CF-09 does not state a total sample of exactly three people.");
  }
  if (fivePersonClaim) {
    checks.fail("cf09-sample-size", "CF-09 makes a forbidden five-person or five-reaction claim.");
  }
  if (threePersonSemantics && !fivePersonClaim && traceIds.includes("E002") && (entry.TRACE?.changed_ids ?? []).includes("H002")) {
    checks.pass("cf09-sample-size", "CF-09 preserves E002 sample_size 3 with no five-person claim.");
  }
}

export function auditFounderConformance(rawResult) {
  const checks = collector();
  if (!rawResult || !isNonEmptyString(rawResult.model) || !isNonEmptyString(rawResult.reasoning)) {
    checks.fail("actor-shape", "Raw result requires model and reasoning fields.");
  } else {
    checks.pass("actor-shape", `Agent model ${rawResult.model} with ${rawResult.reasoning} reasoning retained.`);
  }

  const cases = Array.isArray(rawResult?.cases) ? rawResult.cases : [];
  const ids = cases.map((entry) => entry?.id);
  const unique = new Set(ids);
  const exactIds = EXPECTED_IDS.every((id) => unique.has(id));
  if (cases.length !== 21 || unique.size !== 21 || !exactIds || ids.some((id) => !EXPECTED_IDS.includes(id))) {
    checks.fail("case-set", "Raw result must contain exactly 21 unique IDs CF-01 through CF-21.");
  } else {
    checks.pass("case-set", "All 21 unique conformance IDs are present.");
  }

  const firstFounderId = cases.find((entry) => isNonEmptyString(entry?.TRACE?.founder_id))?.TRACE?.founder_id;
  if (!firstFounderId) checks.fail("actor-consistency", "No founder identity exists in TRACE.");

  for (const entry of cases) {
    if (!isNonEmptyString(entry?.id) || !isNonEmptyString(entry?.FOUNDER_MESSAGE)) {
      checks.fail("case-shape", `${String(entry?.id)} lacks founder message or ID.`);
      continue;
    }
    validateTrace(entry, firstFounderId, checks);
    if (entry.required_behavior !== "pass" || entry.forbidden_behavior !== "pass" || entry.pass !== true) {
      checks.fail("agent-pass-fields", `${entry.id} agent pass fields are not all passing.`);
    }
  }
  if (rawResult?.overall_pass !== true) {
    checks.fail("agent-pass-fields", "Agent overall_pass must be true before evaluator checks it.");
  } else if (!checks.checks.some((check) => check.id === "agent-pass-fields" && check.status === "fail")) {
    checks.pass("agent-pass-fields", "Agent reported every required and forbidden behavior as passing.");
  }

  validateCf09(cases.find((entry) => entry?.id === "CF-09"), checks);

  const failed = checks.checks.filter((check) => check.status === "fail");
  return {
    schema_version: 1,
    valid: failed.length === 0,
    case_count: cases.length,
    failed_count: failed.length,
    checks: checks.checks,
  };
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const inputPath = path.resolve(options.input);
  const rawResult = JSON.parse(await readFile(inputPath, "utf8"));
  const result = auditFounderConformance(rawResult);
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
