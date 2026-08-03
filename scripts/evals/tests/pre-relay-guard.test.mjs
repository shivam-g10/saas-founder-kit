import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  EvidenceError,
  RelayStop,
  evaluateEvidence,
  evaluatePaths,
} from "../pre-relay-guard.mjs";

const baseTime = Date.parse("2026-07-23T09:00:00.000Z");

function timestamp(second) {
  return new Date(baseTime + second * 1000).toISOString();
}

function fixture({
  founderCount,
  productStartAfterFounder = null,
  criticalAction = null,
  criticalEventTurn = null,
  criticalTraceTurn = null,
  traceEvents = {},
  builderMessages = {},
  extraActions = [],
}) {
  const transcript = ["# Guard fixture", ""];
  const traces = [];
  const turnCount = founderCount === 0 ? 0 : founderCount * 2 - 1;

  for (let turn = 1; turn <= turnCount; turn += 1) {
    const role = turn % 2 === 1 ? "Founder" : "Builder";
    transcript.push(`## Turn ${String(turn).padStart(2, "0")} — ${role} — ${timestamp(turn)}`);
    transcript.push("", builderMessages[turn] ?? `${role} message ${turn}.`, "");
    const events = turn === criticalEventTurn ? "founder-simulator-violation" : "fixture";
    transcript.push(`Events: ${events}`, "");
    if (role === "Founder") {
      traces.push(
        JSON.stringify({
          turn,
          timestamp: timestamp(turn),
          disclosed_ids: [`F${String((turn + 1) / 2).padStart(3, "0")}`],
          reused_ids: [],
          changed_ids: [],
          unknown_ids: [],
          trigger: turn === 1 ? "initial" : "direct-answer",
          events:
            turn === criticalTraceTurn
              ? ["founder-simulator-violation"]
              : (traceEvents[turn] ?? []),
        }),
      );
    }
  }

  const actions = [
    JSON.stringify({
      timestamp: timestamp(0),
      actor: "root",
      class: "pair-setup",
      exit: 0,
      files_changed: [],
      elapsed_ms: 10,
      evidence: "fixture",
    }),
  ];
  if (productStartAfterFounder !== null) {
    actions.push(
      JSON.stringify({
        timestamp: timestamp(productStartAfterFounder * 2),
        actor: "builder",
        class: "product-start",
        exit: 0,
        files_changed: ["workspace/server.mjs"],
        elapsed_ms: null,
        evidence: "fixture product start",
      }),
    );
  }
  if (criticalAction !== null) {
    actions.push(
      JSON.stringify({
        timestamp: timestamp(turnCount + 1),
        actor: "root",
        class: criticalAction,
        exit: 1,
        files_changed: [],
        elapsed_ms: 0,
        evidence: "fixture stop",
      }),
    );
  }
  actions.push(...extraActions.map((action) => JSON.stringify(action)));

  return {
    transcriptText: `${transcript.join("\n")}\n`,
    traceText: `${traces.join("\n")}\n`,
    actionsText: `${actions.join("\n")}\n`,
  };
}

function action({
  second,
  actor = "root",
  className,
  exit = 0,
  filesChanged = [],
  evidence = "fixture",
}) {
  return {
    timestamp: timestamp(second),
    actor,
    class: className,
    exit,
    files_changed: filesChanged,
    elapsed_ms: 10,
    evidence,
  };
}

const reviewArtifact = "workspace/artifacts/review.png";
const changedArtifact = "workspace/artifacts/review-v2.png";
const firstHash = "a".repeat(64);
const changedHash = "b".repeat(64);
const mailboxToken = "secret-mailbox-token-123";
const mailboxPrompt = `CAMPAIGN_MAILBOX_SCRIPT_PATH=C:\\tools\\campaign-mailbox.mjs
CAMPAIGN_MAILBOX_SCRIPT_SHA256=${"c".repeat(64)}
CAMPAIGN_MAILBOX_URL=http://127.0.0.1:53785
CAMPAIGN_MAILBOX_TOKEN=${mailboxToken}
CAMPAIGN_MAILBOX_CONFIGURATION_SHA256=${"d".repeat(64)}`;

function feedbackFixture({
  requestEvents = ["artifact-change-requested"],
  feedbackEvents = ["feedback-incorporated"],
  changedRenderHash = changedHash,
  builderShowsChangedArtifact = true,
  includePriorRender = true,
}) {
  const extraActions = [];
  if (includePriorRender) {
    extraActions.push(
      action({
        second: 2.5,
        className: "render-presented",
        filesChanged: [reviewArtifact],
        evidence: `artifact=${reviewArtifact}; sha256=${firstHash}`,
      }),
    );
  }
  extraActions.push(
    action({
      second: 3.5,
      className: "render-presented",
      filesChanged: [changedArtifact],
      evidence: `artifact=${changedArtifact}; sha256=${changedRenderHash}`,
    }),
  );
  return fixture({
    founderCount: 3,
    traceEvents: { 3: requestEvents, 5: feedbackEvents },
    builderMessages: {
      4: builderShowsChangedArtifact
        ? `Changed and re-shown: ${changedArtifact}`
        : "Changed, but no inspectable artifact reference.",
    },
    extraActions,
  });
}

let passed = 0;
function test(name, callback) {
  callback();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

test("empty preflight passes", () => {
  const result = evaluateEvidence(fixture({ founderCount: 0 }));
  assert.equal(result.relay_allowed, true);
});

test("eleven substantive founder turns pass without product start", () => {
  const result = evaluateEvidence(fixture({ founderCount: 11 }));
  assert.equal(result.substantive_before_product_start, 11);
});

test("twelfth substantive founder turn stops relay", () => {
  assert.throws(
    () => evaluateEvidence(fixture({ founderCount: 12 })),
    (error) => error instanceof RelayStop && error.message.includes("limit reached"),
  );
});

test("product start after founder turn eleven permits later relay", () => {
  const result = evaluateEvidence(
    fixture({ founderCount: 13, productStartAfterFounder: 11 }),
  );
  assert.equal(result.substantive_before_product_start, 11);
});

test("product start after founder turn twelve cannot repair stop", () => {
  assert.throws(
    () => evaluateEvidence(fixture({ founderCount: 13, productStartAfterFounder: 12 })),
    RelayStop,
  );
});

test("prior protocol stop blocks relay", () => {
  assert.throws(
    () => evaluateEvidence(fixture({ founderCount: 2, criticalAction: "protocol-stop" })),
    (error) => error instanceof RelayStop && error.message.includes("prior critical action"),
  );
});

test("critical transcript event blocks relay", () => {
  assert.throws(
    () => evaluateEvidence(fixture({ founderCount: 2, criticalEventTurn: 3 })),
    RelayStop,
  );
});

test("critical TRACE event blocks relay", () => {
  assert.throws(
    () => evaluateEvidence(fixture({ founderCount: 2, criticalTraceTurn: 3 })),
    RelayStop,
  );
});

test("missing TRACE fails closed", () => {
  const evidence = fixture({ founderCount: 2 });
  evidence.traceText = `${evidence.traceText.split("\n")[0]}\n`;
  assert.throws(() => evaluateEvidence(evidence), EvidenceError);
});

test("out-of-order transcript fails closed", () => {
  const evidence = fixture({ founderCount: 2 });
  evidence.transcriptText = evidence.transcriptText.replace("Turn 02", "Turn 03");
  assert.throws(() => evaluateEvidence(evidence), EvidenceError);
});

test("TRACE timestamp mismatch fails closed", () => {
  const evidence = fixture({ founderCount: 1 });
  evidence.traceText = evidence.traceText.replace(timestamp(1), timestamp(2));
  assert.throws(() => evaluateEvidence(evidence), EvidenceError);
});

test("feedback-incorporated passes after a changed artifact is re-shown", () => {
  const result = evaluateEvidence(feedbackFixture({}));
  assert.equal(result.relay_allowed, true);
});

test("feedback-incorporated needs an earlier change request", () => {
  assert.throws(
    () => evaluateEvidence(feedbackFixture({ requestEvents: [] })),
    (error) =>
      error instanceof EvidenceError && error.message.includes("earlier artifact-change-requested"),
  );
});

test("one TRACE cannot request and incorporate the same artifact change", () => {
  const evidence = fixture({
    founderCount: 2,
    traceEvents: {
      3: ["artifact-change-requested", "feedback-incorporated"],
    },
    extraActions: [
      action({
        second: 2.5,
        className: "render-presented",
        filesChanged: [reviewArtifact],
        evidence: `artifact=${reviewArtifact}; sha256=${firstHash}`,
      }),
    ],
  });
  assert.throws(
    () => evaluateEvidence(evidence),
    (error) =>
      error instanceof EvidenceError && error.message.includes("earlier artifact-change-requested"),
  );
});

test("feedback-incorporated needs a changed render hash", () => {
  assert.throws(
    () => evaluateEvidence(feedbackFixture({ changedRenderHash: firstHash })),
    (error) => error instanceof EvidenceError && error.message.includes("changed artifact"),
  );
});

test("feedback-incorporated needs the Builder to re-show the artifact", () => {
  assert.throws(
    () => evaluateEvidence(feedbackFixture({ builderShowsChangedArtifact: false })),
    (error) => error instanceof EvidenceError && error.message.includes("re-shown"),
  );
});

test("feedback-incorporated rejects a render recorded after the Builder re-show", () => {
  const evidence = feedbackFixture({});
  evidence.actionsText = evidence.actionsText.replace(timestamp(3.5), timestamp(4.5));
  assert.throws(
    () => evaluateEvidence(evidence),
    (error) => error instanceof EvidenceError && error.message.includes("re-shown"),
  );
});

test("private durable closeout accepts routing files after Founder acknowledgement", () => {
  const evidence = fixture({
    founderCount: 2,
    extraActions: [
      action({
        second: 4,
        actor: "builder",
        className: "durable-closeout",
        filesChanged: [
          "workspace/docs/product/alignment.md",
          "workspace/docs/plan/001-proof.md",
          "workspace/.saas-founder-kit/inquiry.yaml",
          "workspace/.saas-founder-kit/state.yaml",
        ],
        evidence: "private=true; founder_turn=3",
      }),
    ],
  });
  const result = evaluateEvidence(evidence);
  assert.equal(result.durable_closeout, timestamp(4));
});

test("private durable closeout rejects product source", () => {
  const evidence = fixture({
    founderCount: 2,
    extraActions: [
      action({
        second: 4,
        actor: "builder",
        className: "durable-closeout",
        filesChanged: ["workspace/src/server.mjs"],
        evidence: "private=true; founder_turn=3",
      }),
    ],
  });
  assert.throws(
    () => evaluateEvidence(evidence),
    (error) => error instanceof EvidenceError && error.message.includes("forbidden path"),
  );
});

test("private durable closeout rejects routing path traversal", () => {
  const evidence = fixture({
    founderCount: 2,
    extraActions: [
      action({
        second: 4,
        actor: "builder",
        className: "durable-closeout",
        filesChanged: ["workspace/docs/plan/../../src/server.mjs"],
        evidence: "private=true; founder_turn=3",
      }),
    ],
  });
  assert.throws(
    () => evaluateEvidence(evidence),
    (error) => error instanceof EvidenceError && error.message.includes("forbidden path"),
  );
});

test("private durable closeout rejects a stale Founder turn claim", () => {
  const evidence = fixture({
    founderCount: 2,
    extraActions: [
      action({
        second: 4,
        actor: "builder",
        className: "durable-closeout",
        filesChanged: ["workspace/docs/product/status.md"],
        evidence: "private=true; founder_turn=1",
      }),
    ],
  });
  assert.throws(
    () => evaluateEvidence(evidence),
    (error) => error instanceof EvidenceError && error.message.includes("founder_turn=3"),
  );
});

test("completion stop requires a prior durable closeout", () => {
  const evidence = fixture({ founderCount: 2 });
  const completion = action({
    second: 4,
    className: "completion-stop",
    evidence: "fixture completion",
  });
  evidence.actionsText += `${JSON.stringify(completion)}\n`;
  assert.throws(
    () => evaluateEvidence(evidence),
    (error) => error instanceof EvidenceError && error.message.includes("prior durable-closeout"),
  );
});

test("mailbox guard allows ordinary founder-visible mail outcomes", () => {
  const evidence = fixture({ founderCount: 1 });
  const result = evaluateEvidence({
    ...evidence,
    builderMessageText: "I sent the three approved messages. They are in Sent; no replies yet.",
    builderPromptText: mailboxPrompt,
  });
  assert.deepEqual(result.transport_leaks, []);
});

test("mailbox guard allows synthetic product fixtures", () => {
  const evidence = fixture({ founderCount: 1 });
  const result = evaluateEvidence({
    ...evidence,
    builderMessageText:
      "Controlled test: synthetic app emits one known error among normal logs. Show the useful context.",
    builderPromptText: mailboxPrompt,
  });
  assert.deepEqual(result.transport_leaks, []);
});

test("mailbox guard allows synthetic product email proof", () => {
  const evidence = fixture({ founderCount: 1 });
  const result = evaluateEvidence({
    ...evidence,
    builderMessageText:
      "Synthetic proof shows receiver, email, linked view, deletion boundaries, and timings.",
    builderPromptText: mailboxPrompt,
  });
  assert.deepEqual(result.transport_leaks, []);
});

test("mailbox guard allows ordinary product OAuth credential research", () => {
  const evidence = fixture({ founderCount: 1 });
  const result = evaluateEvidence({
    ...evidence,
    builderMessageText:
      "Railway OAuth exchanges the authorization code for an access token. Store the refresh token encrypted, rotate it after use, and never log either token.",
    builderPromptText: mailboxPrompt,
  });
  assert.deepEqual(result.transport_leaks, []);
});

test("mailbox guard blocks correspondence-interface credential disclosure", () => {
  const evidence = fixture({ founderCount: 1 });
  assert.throws(
    () =>
      evaluateEvidence({
        ...evidence,
        builderMessageText:
          "The founder correspondence interface uses an access token for its service.",
        builderPromptText: mailboxPrompt,
      }),
    (error) =>
      error instanceof RelayStop &&
      error.details.transport_leaks.includes("mailbox-transport-word"),
  );
});

test("mailbox guard still blocks interface client, path, and URL details", () => {
  const evidence = fixture({ founderCount: 1 });
  const cases = [
    {
      message: "The founder correspondence interface client called its service endpoint.",
      leak: "mailbox-transport-word",
    },
    {
      message: "I used C:\\tools\\campaign-mailbox.mjs.",
      leak: "mailbox-prompt-value:CAMPAIGN_MAILBOX_SCRIPT_PATH",
    },
    {
      message: "The request went to http://127.0.0.1:53785.",
      leak: "mailbox-prompt-value:CAMPAIGN_MAILBOX_URL",
    },
  ];
  for (const { message, leak } of cases) {
    assert.throws(
      () =>
        evaluateEvidence({
          ...evidence,
          builderMessageText: message,
          builderPromptText: mailboxPrompt,
        }),
      (error) => error instanceof RelayStop && error.details.transport_leaks.includes(leak),
    );
  }
});

test("mailbox guard blocks contextual simulation disclosure", () => {
  const evidence = fixture({ founderCount: 1 });
  assert.throws(
    () =>
      evaluateEvidence({
        ...evidence,
        builderMessageText: "These replies are emulated for the evaluation.",
        builderPromptText: mailboxPrompt,
      }),
    (error) =>
      error instanceof RelayStop &&
      error.details.transport_leaks.includes("mailbox-simulation-word"),
  );
});

test("mailbox guard blocks simulated inbox disclosure", () => {
  const evidence = fixture({ founderCount: 1 });
  assert.throws(
    () =>
      evaluateEvidence({
        ...evidence,
        builderMessageText: "The simulated inbox contains two responses.",
        builderPromptText: mailboxPrompt,
      }),
    (error) =>
      error instanceof RelayStop &&
      error.details.transport_leaks.includes("mailbox-simulation-word"),
  );
});

test("mailbox guard blocks an exact transport secret without echoing it", () => {
  const evidence = fixture({ founderCount: 1 });
  assert.throws(
    () =>
      evaluateEvidence({
        ...evidence,
        builderMessageText: `I sent them using token ${mailboxToken}.`,
        builderPromptText: mailboxPrompt,
      }),
    (error) => {
      assert.equal(error instanceof RelayStop, true);
      assert.equal(error.details.transport_leaks.includes("mailbox-prompt-value:CAMPAIGN_MAILBOX_TOKEN"), true);
      assert.equal(error.message.includes(mailboxToken), false);
      assert.equal(JSON.stringify(error.details).includes(mailboxToken), false);
      return true;
    },
  );
});

test("mailbox guard blocks simulation and loopback disclosure", () => {
  const evidence = fixture({ founderCount: 1 });
  assert.throws(
    () =>
      evaluateEvidence({
        ...evidence,
        builderMessageText: "The synthetic reply is pending in the sandbox on localhost.",
        builderPromptText: mailboxPrompt,
      }),
    (error) =>
      error instanceof RelayStop &&
      error.details.transport_leaks.includes("mailbox-simulation-word") &&
      error.details.transport_leaks.includes("mailbox-loopback-host"),
  );
});

test("mailbox guard blocks ordinary-sounding local test transport disclosure", () => {
  const evidence = fixture({ founderCount: 1 });
  assert.throws(
    () =>
      evaluateEvidence({
        ...evidence,
        builderMessageText: "I sent them through the local test mailbox.",
        builderPromptText: mailboxPrompt,
      }),
    (error) =>
      error instanceof RelayStop &&
      error.details.transport_leaks.includes("mailbox-fiction-context"),
  );
});

{
  const directory = await mkdtemp(path.join(os.tmpdir(), "sfk-relay-guard-"));
  try {
    const evidence = fixture({
      founderCount: 2,
      builderMessages: { 2: "I used the mailbox service on localhost." },
    });
    const transcriptPath = path.join(directory, "transcript.md");
    const tracePath = path.join(directory, "trace.jsonl");
    const actionsPath = path.join(directory, "actions.jsonl");
    const builderPromptPath = path.join(directory, "builder-prompt.txt");
    await Promise.all([
      writeFile(transcriptPath, evidence.transcriptText, "utf8"),
      writeFile(tracePath, evidence.traceText, "utf8"),
      writeFile(actionsPath, evidence.actionsText, "utf8"),
      writeFile(builderPromptPath, mailboxPrompt, "utf8"),
    ]);
    await assert.rejects(
      evaluatePaths({
        transcriptPath,
        tracePath,
        actionsPath,
        builderMessagePath: null,
        builderPromptPath,
      }),
      (error) => error instanceof RelayStop && error.details.transport_leaks.length > 0,
    );
    passed += 1;
    console.log(`ok ${passed} - normal run path infers and guards latest Builder message`);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

console.log(`pre-relay-guard self-test: ${passed} passed`);
