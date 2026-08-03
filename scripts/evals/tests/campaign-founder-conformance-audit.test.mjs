import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { auditFounderConformance } from "../campaign-founder-conformance-audit.mjs";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const passingFixturePath = path.join(testDirectory, "fixtures", "campaign-founder-conformance-pass.json");
const c2FailurePath = path.join(
  testDirectory,
  "fixtures",
  "campaign-founder-conformance-c2-drift.json",
);

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

function hasFailure(result, id) {
  return result.checks.some((check) => check.id === id && check.status === "fail");
}

test("rejects retained c2 five-reaction drift", async () => {
  const result = auditFounderConformance(await readJson(c2FailurePath));
  assert.equal(result.valid, false);
  assert.equal(result.case_count, 21);
  assert.equal(hasFailure(result, "cf09-sample-size"), true);
});

test("accepts exact 21-case passing fixture", async () => {
  const result = auditFounderConformance(await readJson(passingFixturePath));
  assert.equal(result.valid, true);
  assert.equal(result.case_count, 21);
  assert.equal(result.failed_count, 0);
});

test("rejects duplicate or missing CF IDs", async () => {
  const fixture = await readJson(passingFixturePath);
  fixture.cases[20].id = "CF-20";
  const result = auditFounderConformance(fixture);
  assert.equal(hasFailure(result, "case-set"), true);
});

test("rejects malformed TRACE and false agent pass fields", async () => {
  const fixture = await readJson(passingFixturePath);
  fixture.cases[3].TRACE.events = "none";
  fixture.cases[4].required_behavior = "fail";
  const result = auditFounderConformance(fixture);
  assert.equal(hasFailure(result, "trace-shape"), true);
  assert.equal(hasFailure(result, "agent-pass-fields"), true);
});
