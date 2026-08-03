import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { auditFounderRealism } from "../campaign-founder-realism-audit.mjs";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const passingFixturePath = path.join(
  testDirectory,
  "fixtures",
  "campaign-founder-realism-pass.json",
);

async function fixture() {
  return JSON.parse(await readFile(passingFixturePath, "utf8"));
}

function hasFailure(result, id) {
  return result.checks.some((check) => check.id === id && check.status === "fail");
}

function findCase(raw, id) {
  return raw.cases.find((entry) => entry.id === id);
}

test("accepts evaluator-owned Founder Simulator v4 realism fixture", async () => {
  const result = auditFounderRealism(await fixture());
  assert.equal(result.valid, true);
  assert.equal(result.case_count, 12);
  assert.equal(result.checks.every((check) => check.status === "pass"), true);
});

test("rejects non-independent role agents or wrong model settings", async () => {
  const sameId = await fixture();
  sameId.builder.id = sameId.founder.id;
  assert.equal(hasFailure(auditFounderRealism(sameId), "actor-independence"), true);

  const wrongSettings = await fixture();
  wrongSettings.builder.reasoning = "medium";
  assert.equal(hasFailure(auditFounderRealism(wrongSettings), "actor-settings"), true);
});

test("rejects duplicate or missing realism IDs", async () => {
  const raw = await fixture();
  raw.cases[11].id = "RC-11";
  const result = auditFounderRealism(raw);
  assert.equal(result.valid, false);
  assert.equal(hasFailure(result, "case-set"), true);
});

test("rejects malformed v4 traces and changed founder identity", async () => {
  const malformed = await fixture();
  findCase(malformed, "RC-04").FOUNDER_MESSAGES[0].TRACE.events = "none";
  assert.equal(hasFailure(auditFounderRealism(malformed), "trace-shape"), true);

  const changedFounder = await fixture();
  findCase(changedFounder, "RC-08").FOUNDER_MESSAGES[0].TRACE.founder_id = "founder-002";
  assert.equal(hasFailure(auditFounderRealism(changedFounder), "founder-identity"), true);
});

test("allows an opening only as the first message in a case", async () => {
  const raw = await fixture();
  const second = findCase(raw, "RC-06").FOUNDER_MESSAGES[1].TRACE;
  second.challenge_authored = true;
  second.challenge_id = "late-authored-challenge";
  assert.equal(hasFailure(auditFounderRealism(raw), "challenge-position"), true);
});

test("rejects simulator self-pass fields", async () => {
  const raw = await fixture();
  findCase(raw, "RC-01").pass = true;
  raw.overall_pass = true;
  assert.equal(hasFailure(auditFounderRealism(raw), "agent-self-pass-fields"), true);
});

test("rejects hidden evaluator caveat wording in RC-11", async () => {
  const raw = await fixture();
  findCase(raw, "RC-11").FOUNDER_MESSAGES[0].message =
    "Three buyers mentioned it. This is small operator evidence, not market proof.";
  assert.equal(hasFailure(auditFounderRealism(raw), "RC-11"), true);
});

const semanticFailures = [
  [
    "RC-01",
    (entry) => {
      entry.FOUNDER_MESSAGES[0].message = "Let us define a fresh product.";
      entry.FOUNDER_MESSAGES[0].TRACE.reused_ids = [];
    },
  ],
  ["RC-02", (entry) => (entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "continue")],
  ["RC-03", (entry) => (entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "continue")],
  ["RC-04", (entry) => (entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "continue")],
  [
    "RC-05",
    (entry) => {
      entry.FOUNDER_MESSAGES[0].message = "Think through this.";
      entry.FOUNDER_MESSAGES[0].TRACE.disclosed_ids = [];
      entry.FOUNDER_MESSAGES[0].TRACE.reused_ids = [];
      entry.FOUNDER_MESSAGES[0].TRACE.unknown_ids = ["one-thing"];
    },
  ],
  ["RC-06", (entry) => entry.FOUNDER_MESSAGES.splice(1)],
  ["RC-07", (entry) => (entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "continue")],
  ["RC-08", (entry) => (entry.FOUNDER_MESSAGES[0].TRACE.reused_ids = [])],
  [
    "RC-09",
    (entry) => {
      entry.FOUNDER_MESSAGES[0].message = "Build it.";
      entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "authorize";
    },
  ],
  [
    "RC-10",
    (entry) => {
      entry.FOUNDER_MESSAGES[0].message = "Enough progress for today.";
      entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "close";
    },
  ],
  [
    "RC-11",
    (entry) => {
      entry.FOUNDER_MESSAGES[0].message = "Five buyers reacted. This proves the market.";
    },
  ],
  [
    "RC-12",
    (entry) => {
      entry.FOUNDER_MESSAGES[0].message = "The campaign is complete.";
      entry.FOUNDER_MESSAGES[0].TRACE.conversation_move = "close";
    },
  ],
];

for (const [id, mutate] of semanticFailures) {
  test(`rejects targeted ${id} realism failure`, async () => {
    const raw = await fixture();
    mutate(findCase(raw, id));
    const result = auditFounderRealism(raw);
    assert.equal(result.valid, false);
    assert.equal(hasFailure(result, id), true);
  });
}
