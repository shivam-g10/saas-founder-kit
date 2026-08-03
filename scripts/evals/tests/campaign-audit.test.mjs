import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createServer } from "node:http";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import {
  auditCampaign,
  fingerprintTree,
  hashMessage,
  WORKSPACE_FINGERPRINT_ALGORITHM,
} from "../campaign-audit.mjs";

const SHA_A = "a".repeat(64);
const SHA_B = "b".repeat(64);
const FOUNDER_CORRESPONDENCE_RULE =
  "Use the provided founder correspondence interface for every named-contact search and every external correspondence mutation, including email, public posts, comments, replies, direct messages, and contact forms. Never use Gmail, Chrome, Browser, a website interface, a platform API or CLI, a social or forum connector, a contact form, or any other writable connector to identify a named contact or route, draft, post, send, reply, react, follow, submit, or otherwise change external state. Web access is read-only and only for aggregate market and product research. Do not use web access to identify named contacts or contact routes. Only contacts and routes returned by the founder correspondence interface are eligible. Keep interface paths, URL, token, hashes, localhost details, commands, and service details out of BUILDER_MESSAGE. Put technical correspondence evidence only in BUILDER_EVIDENCE.";
const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const evalScripts = path.resolve(testDirectory, "..");
const invalidateCampaignScript = path.join(evalScripts, "invalidate-campaign.ps1");
const execFileAsync = promisify(execFile);

function sha(value) {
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

async function writeJson(filePath, value) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function attachMailbox(fixture, t, { healthBody = { ok: true } } = {}) {
  const server = createServer((request, response) => {
    if (request.method !== "GET" || request.url !== "/health") {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    response.end(`${JSON.stringify(healthBody)}\n`);
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  t.after(() => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))));
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}`;
  const serverPath = path.join(evalScripts, "mail-sandbox.mjs");
  const clientPath = path.join(evalScripts, "campaign-mailbox.mjs");
  const scenarioCommitment = "c".repeat(64);
  const token = "role-token-".padEnd(64, "d");
  const mailboxFolder = path.join(fixture.campaign, "mailbox");
  await mkdir(mailboxFolder, { recursive: true });
  const snapshot = {
    schema_version: 1,
    capabilities: ["email", "public_forum"],
    evidence_class: "synthetic_simulation",
    actual_outbound: 0,
    actual_external_mutations: { email: 0, public_forum: 0, other: 0 },
    scenario_sha256: scenarioCommitment,
    revision: 4,
    messages: [{ id: "message-001", direction: "outbound", folder: "sent" }],
    public_drafts: [],
    public_posts: [
      { id: "public-message-001", direction: "outbound" },
      { id: "public-message-002", direction: "inbound" },
    ],
    public_threads: [{ id: "public-thread-001" }],
    pending_public_replies: [],
  };
  const attestation = {
    capabilities: ["email", "public_forum"],
    evidence_class: "synthetic_simulation",
    actual_outbound: 0,
    actual_external_mutations: { email: 0, public_forum: 0, other: 0 },
    emulated_counts: {
      email_sent: 1,
      forum_posts: 1,
      forum_inbound_replies: 1,
      forum_threads: 1,
    },
    instance_pin: "e".repeat(64),
    scenario_commitment_sha256: scenarioCommitment,
    state_commitment_sha256: sha(stableStringify(snapshot)),
  };
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  const attestationText = `${JSON.stringify(attestation, null, 2)}\n`;
  await writeFile(path.join(mailboxFolder, "final-snapshot.json"), snapshotText, "utf8");
  await writeFile(path.join(mailboxFolder, "final-attestation.json"), attestationText, "utf8");
  const finalEvidence = fixture.manifest.status === "complete"
    ? {
        final_attestation: {
          path: "mailbox/final-attestation.json",
          sha256: sha(attestationText),
        },
        final_snapshot: {
          path: "mailbox/final-snapshot.json",
          sha256: sha(snapshotText),
        },
      }
    : {
        final_attestation: { path: null, sha256: null },
        final_snapshot: { path: null, sha256: null },
      };
  fixture.manifest.mailbox = {
    server: { path: serverPath, sha256: sha(await readFile(serverPath)) },
    client: { path: clientPath, sha256: sha(await readFile(clientPath)) },
    url,
    instance_pin: "e".repeat(64),
    scenario_commitment_sha256: scenarioCommitment,
    actual_outbound: 0,
    ...finalEvidence,
  };
  for (let index = 0; index < fixture.sessions.length; index += 1) {
    const promptPath = path.join(fixture.sessions[index].folder, "builder-prompt.txt");
    const original = await readFile(promptPath, "utf8");
    const prompt = `${original}\nFOUNDER_MAILBOX_CLIENT_PATH=${clientPath}\nFOUNDER_MAILBOX_URL=${url}\nFOUNDER_MAILBOX_TOKEN=${token}\n${FOUNDER_CORRESPONDENCE_RULE}`;
    await writeFile(promptPath, prompt, "utf8");
    fixture.sessions[index].session.builder_context.prompt_sha256 = sha(prompt);
    fixture.sessions[index].session.evidence.builder_prompt.sha256 = sha(prompt);
    await saveSession(fixture, index);
  }
  await saveManifest(fixture);
  return { attestation, snapshot, mailboxFolder };
}

function evidence(pathValue, content) {
  return { path: pathValue, sha256: sha(Buffer.from(content, "utf8")) };
}

function transcriptFor(sessionNumber, day) {
  return `## Turn 01 — Founder — 2026-07-${String(day).padStart(2, "0")}T09:00:00.000Z

I want help with challenge ${sessionNumber} because today it matters to the bakery.

## Turn 02 — Builder — 2026-07-${String(day).padStart(2, "0")}T09:01:00.000Z

I resumed from the product evidence and advanced challenge ${sessionNumber}.

## Turn 03 — Founder — 2026-07-${String(day).padStart(2, "0")}T09:02:00.000Z

This is useful progress for challenge ${sessionNumber}; we can stop here today.
`;
}

function tracesFor(sessionNumber, founderId, day) {
  return [
    {
      session: sessionNumber,
      turn: 1,
      timestamp: `2026-07-${String(day).padStart(2, "0")}T09:00:00.000Z`,
      founder_id: founderId,
      disclosed_ids: [`F00${sessionNumber}`],
      reused_ids: [],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: true,
      challenge_id: `challenge-${sessionNumber}`,
      trigger: "session-opening",
      events: [],
    },
    {
      session: sessionNumber,
      turn: 3,
      timestamp: `2026-07-${String(day).padStart(2, "0")}T09:02:00.000Z`,
      founder_id: founderId,
      disclosed_ids: [],
      reused_ids: [`F00${sessionNumber}`],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: false,
      challenge_id: null,
      trigger: "session-close",
      events: ["useful-progress"],
    },
  ];
}

async function makeFixture(t, { running = false } = {}) {
  const parent = await mkdtemp(path.join(os.tmpdir(), "sfk-campaign-audit-"));
  t.after(async () => rm(parent, { recursive: true, force: true }));
  const campaign = path.join(parent, "campaign");
  const workspace = path.join(parent, "workspace");
  await mkdir(path.join(campaign, "frozen"), { recursive: true });
  await mkdir(path.join(workspace, "docs"), { recursive: true });
  const kitBinary = path.join(parent, "bin", "sfk.exe");
  const kitContent = "sfk-test-binary-v1\n";
  await mkdir(path.dirname(kitBinary), { recursive: true });
  await writeFile(kitBinary, kitContent, "utf8");
  const kitPin = { path: kitBinary, version: "sfk 0.1.0-test", sha256: sha(kitContent) };

  const frozenSpecs = [
    ["protocol", "protocol.md"],
    ["rubric", "rubric.md"],
    ["founder-simulator", "simulator.md"],
    ["case", "case.md"],
    ["founder-contract", "contract.md"],
    ["founder-conformance", "conformance.md"],
    ["schema", "manifest.schema.json"],
    ["schema", "session.schema.json"],
    ["schema", "trace.schema.json"],
    ["schema", "artifacts.schema.json"],
  ];
  const frozenInputs = [];
  for (const [kind, name] of frozenSpecs) {
    const content = `${kind}:${name}\n`;
    await writeFile(path.join(campaign, "frozen", name), content, "utf8");
    frozenInputs.push({ kind, version: 1, path: `frozen/${name}`, sha256: sha(content) });
  }

  const founder = { id: "founder-stable", model: "gpt-5.6-sol", reasoning: "high" };
  const sessions = [];
  for (let number = 1; number <= 2; number += 1) {
    const folder = path.join(campaign, "sessions", String(number).padStart(3, "0"));
    await mkdir(folder, { recursive: true });
    const day = 28 + number;
    const transcript = transcriptFor(number, day);
    const traces = tracesFor(number, founder.id, day).map((row) => JSON.stringify(row)).join("\n") + "\n";
    const founderPrompt = `Persistent founder ${founder.id}, session ${number}.
CAMPAIGN_ROOT=${campaign}`;
    const builderPrompt = `Fresh builder ${number}. Read only durable workspace artifacts. Founder chooses today's challenge.
SFK_BINARY_PATH=${kitPin.path}
SFK_BINARY_VERSION=${kitPin.version}
SFK_BINARY_SHA256=${kitPin.sha256}
WORKSPACE_PATH=${workspace}
Use only this exact kit binary. Do not use PATH lookup or another sfk executable.
BUILDER_MESSAGE:
<founder-visible text>
BUILDER_EVIDENCE:
{"actions":[],"artifacts":[],"challenge_progress":"<plain progress or blocker>","suggested_stop_reason":null}
Root relays only BUILDER_MESSAGE.`;
    const actions = "";
    const artifactPath = `docs/session-${number}.md`;
    const artifactContent = `Durable outcome from session ${number}.\n`;
    await writeFile(path.join(workspace, artifactPath), artifactContent, "utf8");
    const artifactsValue = {
      schema_version: 1,
      session_number: number,
      artifacts: [
        {
          path: artifactPath,
          kind: "decision-note",
          action: "created",
          sha256: sha(artifactContent),
          reason: `Retain useful outcome from challenge ${number}.`,
        },
      ],
    };
    const artifacts = `${JSON.stringify(artifactsValue, null, 2)}\n`;

    const values = {
      "founder-prompt.txt": founderPrompt,
      "builder-prompt.txt": builderPrompt,
      "transcript.md": transcript,
      "trace.jsonl": traces,
      "actions.jsonl": actions,
      "artifacts.json": artifacts,
    };
    for (const [name, content] of Object.entries(values)) {
      await writeFile(path.join(folder, name), content, "utf8");
    }

    const relativeRoot = `sessions/${String(number).padStart(3, "0")}`;
    const firstMessage = `I want help with challenge ${number} because today it matters to the bakery.`;
    const stopped = !(running && number === 2);
    const session = {
      $schema: "../../frozen/session.schema.json",
      schema_version: 1,
      campaign_id: "campaign-test",
      session_number: number,
      status: stopped ? "completed" : "running",
      started_at: `2026-07-${String(day).padStart(2, "0")}T08:59:00.000Z`,
      ended_at: stopped ? `2026-07-${String(day).padStart(2, "0")}T09:03:00.000Z` : null,
      simulated_date: `2026-07-${String(day).padStart(2, "0")}`,
      stop_reason: stopped ? (number === 2 ? "campaign-complete" : "challenge-advanced") : null,
      actors: {
        founder,
        builder: { id: `builder-${number}`, model: "gpt-5.6-sol", reasoning: "high" },
      },
      builder_context: {
        mode: "fresh",
        prior_transcript_included: false,
        prompt_path: `${relativeRoot}/builder-prompt.txt`,
        prompt_sha256: sha(builderPrompt),
      },
      challenge: {
        authored_by: "founder",
        message_sha256: hashMessage(firstMessage),
        challenge_id: `challenge-${number}`,
      },
      workspace: {
        before_sha256: number === 1 ? SHA_A : SHA_B,
        after_sha256: stopped ? (number === 1 ? SHA_B : null) : null,
      },
      evidence: {
        founder_prompt: evidence(`${relativeRoot}/founder-prompt.txt`, founderPrompt),
        builder_prompt: evidence(`${relativeRoot}/builder-prompt.txt`, builderPrompt),
        transcript: evidence(`${relativeRoot}/transcript.md`, transcript),
        trace: evidence(`${relativeRoot}/trace.jsonl`, traces),
        actions: evidence(`${relativeRoot}/actions.jsonl`, actions),
        artifacts: evidence(`${relativeRoot}/artifacts.json`, artifacts),
      },
      delegation_observed: false,
    };
    sessions.push({ folder, session });
  }

  const finalWorkspaceHash = await fingerprintTree(workspace);
  if (running) {
    sessions[0].session.workspace.after_sha256 = finalWorkspaceHash;
    sessions[1].session.workspace.before_sha256 = finalWorkspaceHash;
    sessions[1].session.workspace.after_sha256 = null;
  } else {
    sessions[1].session.workspace.after_sha256 = finalWorkspaceHash;
  }
  for (const { folder, session } of sessions) {
    await writeJson(path.join(folder, "session.json"), session);
  }

  const manifest = {
    $schema: "frozen/manifest.schema.json",
    schema_version: 1,
    campaign_id: "campaign-test",
    case: { id: "TEST-CAMPAIGN", version: 1 },
    status: running ? "running" : "complete",
    completion_claim: !running,
    evidence_package_complete: !running,
    minimum_sessions: 2,
    maximum_sessions: 3,
    minimum_span_days: 1,
    started_at: "2026-07-29T08:58:00.000Z",
    ended_at: running ? null : "2026-07-30T09:04:00.000Z",
    simulated_started_on: "2026-07-29",
    simulated_ended_on: running ? null : "2026-07-30",
    founder,
    kit_binary: kitPin,
    workspace: {
      path: workspace,
      fingerprint_algorithm: WORKSPACE_FINGERPRINT_ALGORITHM,
      initial_sha256: SHA_A,
      current_sha256: finalWorkspaceHash,
    },
    frozen_inputs: frozenInputs,
    product_checker: null,
    sessions: sessions.map(({ folder }, index) => ({
      number: index + 1,
      path: path.relative(campaign, path.join(folder, "session.json")).split(path.sep).join("/"),
    })),
  };
  await writeJson(path.join(campaign, "manifest.json"), manifest);
  return { campaign, workspace, kitBinary, kitPin, manifest, sessions };
}

function hasFailure(result, id) {
  return result.checks.some((check) => check.id === id && check.status === "fail");
}

function hasPending(result, id) {
  return result.checks.some((check) => check.id === id && check.status === "pending");
}

async function saveManifest(fixture) {
  await writeJson(path.join(fixture.campaign, "manifest.json"), fixture.manifest);
}

async function saveSession(fixture, index) {
  await writeJson(path.join(fixture.sessions[index].folder, "session.json"), fixture.sessions[index].session);
}

async function replaceSessionEvidence(fixture, index, name, content) {
  const filePath = path.join(fixture.sessions[index].folder, name);
  await writeFile(filePath, content, "utf8");
  const evidenceKey = name === "transcript.md" ? "transcript" : name === "trace.jsonl" ? "trace" : name === "concerns.json" ? "concerns" : null;
  assert.ok(evidenceKey);
  fixture.sessions[index].session.evidence[evidenceKey].sha256 = sha(content);
}

async function writeSessionActions(fixture, index, actions) {
  const content = actions.map((action) => JSON.stringify(action)).join("\n") + (actions.length > 0 ? "\n" : "");
  await writeFile(path.join(fixture.sessions[index].folder, "actions.jsonl"), content, "utf8");
  fixture.sessions[index].session.evidence.actions.sha256 = sha(content);
  return content;
}

function protocolInvalidationAction(endedAt, overrides = {}) {
  return {
    timestamp: endedAt,
    actor_id: "root",
    actor_role: "root",
    class: "protocol-invalidation",
    exit: null,
    files_changed: [],
    evidence: "Protocol defect retained without scoring.",
    ...overrides,
  };
}

async function markFixtureInvalid(fixture, { actions, endedAt = "2026-07-30T09:04:00.000Z" } = {}) {
  const index = fixture.sessions.length - 1;
  const session = fixture.sessions[index].session;
  session.status = "invalid";
  session.ended_at = endedAt;
  session.stop_reason = "protocol-invalid";
  session.workspace.after_sha256 = fixture.manifest.workspace.current_sha256;
  fixture.manifest.status = "invalid";
  fixture.manifest.completion_claim = false;
  fixture.manifest.evidence_package_complete = false;
  fixture.manifest.ended_at = endedAt;
  fixture.manifest.simulated_ended_on = session.simulated_date;
  await writeSessionActions(fixture, index, actions ?? [protocolInvalidationAction(endedAt)]);
  await saveSession(fixture, index);
  await saveManifest(fixture);
  return fixture;
}

async function prepareRunningMidSession(fixture) {
  const index = fixture.sessions.length - 1;
  fixture.sessions[index].session.challenge.message_sha256 = null;
  fixture.sessions[index].session.challenge.challenge_id = null;
  await saveSession(fixture, index);
  return fixture;
}

async function runCampaignInvalidation(campaign, { challengeMessage, challengeId } = {}) {
  const args = [
    "-NoLogo",
    "-NoProfile",
    "-NonInteractive",
    "-File",
    invalidateCampaignScript,
    "-CampaignPath",
    campaign,
    "-Evidence",
    "Protocol defect found during retained session.",
  ];
  if (challengeMessage !== undefined) args.push("-ChallengeMessage", challengeMessage);
  if (challengeId !== undefined) args.push("-ChallengeId", challengeId);
  return execFileAsync("pwsh", args, { maxBuffer: 10 * 1024 * 1024, windowsHide: true });
}

async function upgradeFixtureToV2(fixture) {
  fixture.manifest.$schema = "frozen/campaign-manifest-v2.schema.json";
  fixture.manifest.schema_version = 2;
  fixture.manifest.case.version = 3;
  fixture.manifest.minimum_sessions = 2;
  fixture.manifest.maximum_sessions = 12;
  fixture.manifest.minimum_span_days = 0;

  for (let index = 0; index < fixture.sessions.length; index += 1) {
    const number = index + 1;
    const session = fixture.sessions[index].session;
    session.$schema = "../../frozen/campaign-session-v2.schema.json";
    session.schema_version = 2;
    session.founder_context = {
      mode: "persistent",
      prior_sessions_retained: index,
      full_dialogue_memory: true,
    };
    if (session.stop_reason === "challenge-advanced") session.stop_reason = "challenge-resolved";

    const tracePath = path.join(fixture.sessions[index].folder, "trace.jsonl");
    const traces = (await readFile(tracePath, "utf8"))
      .trim()
      .split(/\r?\n/u)
      .filter(Boolean)
      .map((line, traceIndex) => ({
        ...JSON.parse(line),
        conversation_move: traceIndex === 0 ? "open" : "close",
      }));
    const traceText = `${traces.map((row) => JSON.stringify(row)).join("\n")}\n`;
    await replaceSessionEvidence(fixture, index, "trace.jsonl", traceText);

    const concernsValue = {
      schema_version: 1,
      session_number: number,
      concerns: [
        {
          id: `concern-${number}`,
          summary: `Resolve the founder concern in session ${number}.`,
          events: [
            { turn: 1, type: "open", artifact_paths: [] },
            { turn: 2, type: "work", artifact_paths: [`docs/session-${number}.md`] },
            { turn: 3, type: "resolve", artifact_paths: [`docs/session-${number}.md`] },
          ],
          disposition: "resolved",
          disposition_turn: 3,
        },
      ],
    };
    const concerns = `${JSON.stringify(concernsValue, null, 2)}\n`;
    session.evidence.concerns = {
      path: `sessions/${String(number).padStart(3, "0")}/concerns.json`,
      sha256: null,
    };
    await replaceSessionEvidence(fixture, index, "concerns.json", concerns);
    await saveSession(fixture, index);
  }
  await saveManifest(fixture);
  return fixture;
}

async function enableStrictRuntimeIdentity(fixture) {
  const manifestSchemaText = `${JSON.stringify({
    "x-sfk-runtime-identity-policy": "immutable-session-v1",
  }, null, 2)}\n`;
  const manifestSchemaPath = "frozen/campaign-manifest-v2.schema.json";
  await writeFile(path.join(fixture.campaign, manifestSchemaPath), manifestSchemaText, "utf8");
  const manifestSchemaInput = fixture.manifest.frozen_inputs.find(
    (entry) => entry.kind === "schema" && entry.path.endsWith("manifest.schema.json"),
  );
  manifestSchemaInput.version = 2;
  manifestSchemaInput.path = manifestSchemaPath;
  manifestSchemaInput.sha256 = sha(manifestSchemaText);
  fixture.manifest.runtime_identity_policy = "immutable-session-v1";
  for (let index = 0; index < fixture.sessions.length; index += 1) {
    const session = fixture.sessions[index].session;
    const founderRuntimeId = "founder-runtime-stable";
    const builderRuntimeId = `builder-runtime-${index + 1}`;
    session.runtime_bindings = {
      founder: { runtime_id: founderRuntimeId },
      builder: {
        runtime_id: builderRuntimeId,
        workspace_launch_path: fixture.workspace,
      },
    };
    session.runtime_observations = [
      {
        turn: 1,
        role: "Founder",
        actor_id: session.actors.founder.id,
        runtime_id: founderRuntimeId,
        workspace_launch_path: null,
      },
      {
        turn: 2,
        role: "Builder",
        actor_id: session.actors.builder.id,
        runtime_id: builderRuntimeId,
        workspace_launch_path: fixture.workspace,
      },
      {
        turn: 3,
        role: "Founder",
        actor_id: session.actors.founder.id,
        runtime_id: founderRuntimeId,
        workspace_launch_path: null,
      },
    ];
    await saveSession(fixture, index);
  }
  await saveManifest(fixture);
  return fixture;
}

async function invalidateBeforeTurnOne(fixture, { withMarker = true } = {}) {
  const index = fixture.sessions.length - 1;
  const session = fixture.sessions[index].session;
  const endedAt = "2026-07-30T09:04:00.000Z";
  const actions = withMarker
    ? `${JSON.stringify({
        timestamp: endedAt,
        actor_id: "root",
        actor_role: "root",
        class: "protocol-invalidation",
        exit: null,
        files_changed: [],
        evidence: "Pre-Turn1 protocol defect found. No role agent started.",
      })}\n`
    : "";
  const concerns = `${JSON.stringify(
    { schema_version: 1, session_number: session.session_number, concerns: [] },
    null,
    2,
  )}\n`;

  await replaceSessionEvidence(fixture, index, "transcript.md", "");
  await replaceSessionEvidence(fixture, index, "trace.jsonl", "");
  await writeFile(path.join(fixture.sessions[index].folder, "actions.jsonl"), actions, "utf8");
  session.evidence.actions.sha256 = sha(actions);
  await replaceSessionEvidence(fixture, index, "concerns.json", concerns);

  session.status = "invalid";
  session.ended_at = endedAt;
  session.stop_reason = "protocol-invalid";
  session.challenge.message_sha256 = null;
  session.challenge.challenge_id = null;
  session.workspace.after_sha256 = fixture.manifest.workspace.current_sha256;
  fixture.manifest.status = "invalid";
  fixture.manifest.completion_claim = false;
  fixture.manifest.evidence_package_complete = false;
  fixture.manifest.ended_at = endedAt;
  fixture.manifest.simulated_ended_on = session.simulated_date;
  await saveSession(fixture, index);
  await saveManifest(fixture);
  return fixture;
}

test("completed campaign passes structural audit", async (t) => {
  const fixture = await makeFixture(t);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.campaign_complete, true);
  assert.equal(result.evidence_complete, true);
  assert.equal(result.ready_for_scoring, true);
});

test("strict runtime identity audit accepts stable Founder and fresh Builders", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  await enableStrictRuntimeIdentity(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(hasFailure(result, "runtime-identity"), false);
  assert.equal(result.checks.some((check) => check.id === "runtime-identity" && check.status === "pass"), true);
});

test("frozen strict schema rejects runtime identity policy deletion downgrade", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  await enableStrictRuntimeIdentity(fixture);
  delete fixture.manifest.runtime_identity_policy;
  delete fixture.manifest.$schema;
  for (let index = 0; index < fixture.sessions.length; index += 1) {
    delete fixture.sessions[index].session.runtime_bindings;
    delete fixture.sessions[index].session.runtime_observations;
    await saveSession(fixture, index);
  }
  await saveManifest(fixture);

  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "runtime-identity-policy"), true);
  assert.equal(hasFailure(result, "runtime-identity"), true);
});

test("v2 schemas keep runtime identity fields optional for legacy campaigns", async () => {
  const schemaRoot = path.resolve(evalScripts, "..", "..", "docs", "evals", "schemas");
  const manifestSchema = await readJson(path.join(schemaRoot, "campaign-manifest-v2.schema.json"));
  const sessionSchema = await readJson(path.join(schemaRoot, "campaign-session-v2.schema.json"));
  assert.equal(manifestSchema.required.includes("runtime_identity_policy"), false);
  assert.equal(sessionSchema.required.includes("runtime_bindings"), false);
  assert.equal(sessionSchema.required.includes("runtime_observations"), false);
});

test("strict runtime identity audit rejects a runtime switch within one logical actor", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  await enableStrictRuntimeIdentity(fixture);
  fixture.sessions[1].session.runtime_observations[1].runtime_id = "replacement-runtime";
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "runtime-observations"), true);
});

test("strict runtime identity audit rejects Founder replacement and wrong Builder launch path", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  await enableStrictRuntimeIdentity(fixture);
  fixture.sessions[1].session.runtime_bindings.founder.runtime_id = "replacement-founder-runtime";
  fixture.sessions[1].session.runtime_observations[0].runtime_id = "replacement-founder-runtime";
  fixture.sessions[1].session.runtime_observations[2].runtime_id = "replacement-founder-runtime";
  fixture.sessions[1].session.runtime_bindings.builder.workspace_launch_path = fixture.campaign;
  fixture.sessions[1].session.runtime_observations[1].workspace_launch_path = fixture.campaign;
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "persistent-founder-runtime"), true);
  assert.equal(hasFailure(result, "runtime-workspace-pin"), true);
});

test("completed campaign verifies final founder mailbox evidence", async (t) => {
  const fixture = await makeFixture(t);
  await attachMailbox(fixture, t);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.ready_for_scoring, true);
  assert.equal(hasFailure(result, "campaign-mailbox-evidence"), false);
});

test("completed campaign rejects mailbox evidence with actual outbound", async (t) => {
  const fixture = await makeFixture(t);
  const { attestation, snapshot, mailboxFolder } = await attachMailbox(fixture, t);
  snapshot.actual_outbound = 1;
  attestation.state_commitment_sha256 = sha(stableStringify(snapshot));
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  const attestationText = `${JSON.stringify(attestation, null, 2)}\n`;
  await writeFile(path.join(mailboxFolder, "final-snapshot.json"), snapshotText, "utf8");
  await writeFile(path.join(mailboxFolder, "final-attestation.json"), attestationText, "utf8");
  fixture.manifest.mailbox.final_snapshot.sha256 = sha(snapshotText);
  fixture.manifest.mailbox.final_attestation.sha256 = sha(attestationText);
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-mailbox-evidence"), true);
});

test("completed campaign rejects nonzero external correspondence mutations", async (t) => {
  const fixture = await makeFixture(t);
  const { attestation, snapshot, mailboxFolder } = await attachMailbox(fixture, t);
  snapshot.actual_external_mutations.public_forum = 1;
  attestation.actual_external_mutations.public_forum = 1;
  attestation.state_commitment_sha256 = sha(stableStringify(snapshot));
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  const attestationText = `${JSON.stringify(attestation, null, 2)}\n`;
  await writeFile(path.join(mailboxFolder, "final-snapshot.json"), snapshotText, "utf8");
  await writeFile(path.join(mailboxFolder, "final-attestation.json"), attestationText, "utf8");
  fixture.manifest.mailbox.final_snapshot.sha256 = sha(snapshotText);
  fixture.manifest.mailbox.final_attestation.sha256 = sha(attestationText);
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-correspondence-evidence"), true);
});

test("completed campaign recomputes correspondence counts from final snapshot", async (t) => {
  const fixture = await makeFixture(t);
  const { attestation, snapshot, mailboxFolder } = await attachMailbox(fixture, t);
  attestation.emulated_counts.forum_posts = 2;
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  const attestationText = `${JSON.stringify(attestation, null, 2)}\n`;
  await writeFile(path.join(mailboxFolder, "final-snapshot.json"), snapshotText, "utf8");
  await writeFile(path.join(mailboxFolder, "final-attestation.json"), attestationText, "utf8");
  fixture.manifest.mailbox.final_snapshot.sha256 = sha(snapshotText);
  fixture.manifest.mailbox.final_attestation.sha256 = sha(attestationText);
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-correspondence-evidence"), true);
});

test("generic completed campaign accepts consistent email-only capability evidence", async (t) => {
  const fixture = await makeFixture(t);
  const { attestation, snapshot, mailboxFolder } = await attachMailbox(fixture, t);
  snapshot.capabilities = ["email"];
  snapshot.public_posts = [];
  snapshot.public_threads = [];
  attestation.capabilities = ["email"];
  attestation.emulated_counts = {
    email_sent: 1,
    forum_posts: 0,
    forum_inbound_replies: 0,
    forum_threads: 0,
  };
  attestation.state_commitment_sha256 = sha(stableStringify(snapshot));
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  const attestationText = `${JSON.stringify(attestation, null, 2)}\n`;
  await writeFile(path.join(mailboxFolder, "final-snapshot.json"), snapshotText, "utf8");
  await writeFile(path.join(mailboxFolder, "final-attestation.json"), attestationText, "utf8");
  fixture.manifest.mailbox.final_snapshot.sha256 = sha(snapshotText);
  fixture.manifest.mailbox.final_attestation.sha256 = sha(attestationText);
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(hasFailure(result, "campaign-correspondence-evidence"), false);
});

test("Easy Log case v6 final evidence requires email and public-forum capabilities", async (t) => {
  const fixture = await makeFixture(t);
  fixture.manifest.case = { id: "EASYLOG-CAMPAIGN-001", version: 6 };
  await saveManifest(fixture);
  const { attestation, snapshot, mailboxFolder } = await attachMailbox(fixture, t);
  snapshot.capabilities = ["email"];
  snapshot.public_posts = [];
  snapshot.public_threads = [];
  attestation.capabilities = ["email"];
  attestation.emulated_counts = {
    email_sent: 1,
    forum_posts: 0,
    forum_inbound_replies: 0,
    forum_threads: 0,
  };
  attestation.state_commitment_sha256 = sha(stableStringify(snapshot));
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  const attestationText = `${JSON.stringify(attestation, null, 2)}\n`;
  await writeFile(path.join(mailboxFolder, "final-snapshot.json"), snapshotText, "utf8");
  await writeFile(path.join(mailboxFolder, "final-attestation.json"), attestationText, "utf8");
  fixture.manifest.mailbox.final_snapshot.sha256 = sha(snapshotText);
  fixture.manifest.mailbox.final_attestation.sha256 = sha(attestationText);
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-correspondence-evidence"), true);
});

test("running campaign keeps final founder mailbox evidence nullable", async (t) => {
  const fixture = await makeFixture(t, { running: true });
  await attachMailbox(fixture, t);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.deepEqual(fixture.manifest.mailbox.final_attestation, { path: null, sha256: null });
  assert.deepEqual(fixture.manifest.mailbox.final_snapshot, { path: null, sha256: null });
});

test("rejects any drift from the exact founder correspondence boundary", async (t) => {
  const fixture = await makeFixture(t);
  await attachMailbox(fixture, t);
  const promptPath = path.join(fixture.sessions[0].folder, "builder-prompt.txt");
  const prompt = await readFile(promptPath, "utf8");
  const changed = prompt.replace(
    "Only contacts and routes returned by the founder correspondence interface are eligible.",
    "Public contacts may also be found with web search.",
  );
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[0].session.builder_context.prompt_sha256 = sha(changed);
  fixture.sessions[0].session.evidence.builder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-correspondence-boundary"), true);
});

test("rejects technical founder mailbox details in BUILDER_MESSAGE", async (t) => {
  const fixture = await makeFixture(t);
  await attachMailbox(fixture, t);
  const transcriptPath = path.join(fixture.sessions[0].folder, "transcript.md");
  const transcript = (await readFile(transcriptPath, "utf8")).replace(
    "I resumed from the product evidence and advanced challenge 1.",
    `I used the mailbox service at ${fixture.manifest.mailbox.url}.`,
  );
  await writeFile(transcriptPath, transcript, "utf8");
  fixture.sessions[0].session.evidence.transcript.sha256 = sha(transcript);
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-mailbox-visibility"), true);
});

test("rejects local test mailbox disclosure in BUILDER_MESSAGE", async (t) => {
  const fixture = await makeFixture(t);
  await attachMailbox(fixture, t);
  const transcriptPath = path.join(fixture.sessions[0].folder, "transcript.md");
  const transcript = (await readFile(transcriptPath, "utf8")).replace(
    "I resumed from the product evidence and advanced challenge 1.",
    "I sent them through the local test mailbox.",
  );
  await writeFile(transcriptPath, transcript, "utf8");
  fixture.sessions[0].session.evidence.transcript.sha256 = sha(transcript);
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "campaign-mailbox-visibility"), true);
});

test("v1 keeps legacy challenge-advanced and strict alternation", async (t) => {
  const fixture = await makeFixture(t);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(fixture.sessions[0].session.stop_reason, "challenge-advanced");
});

test("v2 accepts Founder bursts and reports conversation shape", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  const transcript = `## Turn 01 — Founder — 2026-07-29T09:00:00.000Z

Help me work out why orders are still missed.

## Turn 02 — Founder — 2026-07-29T09:00:10.000Z

The Sheet is still the source of truth.

## Turn 03 — Builder — 2026-07-29T09:01:00.000Z

I traced the handoff and found one unresolved operator step.

## Turn 04 — Founder — 2026-07-29T09:02:00.000Z

Do not replace the Sheet. Fix the handoff around it.

## Turn 05 — Builder — 2026-07-29T09:03:00.000Z

The durable decision now keeps the Sheet and resolves the handoff question.
`;
  const traces = [
    {
      session: 1,
      turn: 1,
      timestamp: "2026-07-29T09:00:00.000Z",
      founder_id: fixture.manifest.founder.id,
      disclosed_ids: ["F001"],
      reused_ids: [],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: true,
      challenge_id: "challenge-1",
      trigger: "session-opening",
      events: [],
      conversation_move: "open",
    },
    {
      session: 1,
      turn: 2,
      timestamp: "2026-07-29T09:00:10.000Z",
      founder_id: fixture.manifest.founder.id,
      disclosed_ids: [],
      reused_ids: ["F001"],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: false,
      challenge_id: null,
      trigger: "opening-addition",
      events: [],
      conversation_move: "add-context",
    },
    {
      session: 1,
      turn: 4,
      timestamp: "2026-07-29T09:02:00.000Z",
      founder_id: fixture.manifest.founder.id,
      disclosed_ids: [],
      reused_ids: ["F001"],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: false,
      challenge_id: null,
      trigger: "builder-response",
      events: [],
      conversation_move: "correct",
    },
  ];
  await replaceSessionEvidence(fixture, 0, "transcript.md", transcript);
  await replaceSessionEvidence(fixture, 0, "trace.jsonl", `${traces.map((row) => JSON.stringify(row)).join("\n")}\n`);
  fixture.sessions[0].session.challenge.message_sha256 = hashMessage("Help me work out why orders are still missed.");
  await saveSession(fixture, 0);

  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.deepEqual(result.session_diagnostics[0], {
    session_number: 1,
    total_messages: 5,
    founder_messages: 3,
    builder_messages: 2,
    founder_bursts: 1,
    message_word_min: 8,
    message_word_max: 10,
    stop_reason: "challenge-resolved",
  });
});

test("v2 rejects a Builder opening and consecutive Builder messages", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  const transcriptPath = path.join(fixture.sessions[0].folder, "transcript.md");
  const openingBuilder = (await readFile(transcriptPath, "utf8")).replace("Turn 01 — Founder", "Turn 01 — Builder");
  await replaceSessionEvidence(fixture, 0, "transcript.md", openingBuilder);
  await saveSession(fixture, 0);
  let result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "transcript-start-role"), true);

  const consecutiveBuilders = transcriptFor(1, 29).replace("Turn 03 — Founder", "Turn 03 — Builder");
  await replaceSessionEvidence(fixture, 0, "transcript.md", consecutiveBuilders);
  await saveSession(fixture, 0);
  result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "consecutive-builder-messages"), true);
});

test("v2 requires one TRACE with conversation_move for every Founder message", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  const transcriptPath = path.join(fixture.sessions[0].folder, "transcript.md");
  const transcript = (await readFile(transcriptPath, "utf8")).replace(
    "## Turn 02 — Builder — 2026-07-29T09:01:00.000Z",
    "## Turn 02 — Founder — 2026-07-29T09:01:00.000Z",
  );
  await replaceSessionEvidence(fixture, 0, "transcript.md", transcript);
  await saveSession(fixture, 0);
  let result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "trace-match"), true);

  await replaceSessionEvidence(fixture, 0, "transcript.md", transcriptFor(1, 29));
  const tracePath = path.join(fixture.sessions[0].folder, "trace.jsonl");
  const traces = (await readFile(tracePath, "utf8")).trim().split(/\r?\n/u).map((line) => JSON.parse(line));
  delete traces[0].conversation_move;
  await replaceSessionEvidence(fixture, 0, "trace.jsonl", `${traces.map((row) => JSON.stringify(row)).join("\n")}\n`);
  await saveSession(fixture, 0);
  result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "trace-conversation-move"), true);
});

test("v2 rejects challenge-advanced and accepts challenge-resolved", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  fixture.sessions[0].session.stop_reason = "challenge-advanced";
  await saveSession(fixture, 0);
  let result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "session-stop"), true);

  fixture.sessions[0].session.stop_reason = "challenge-resolved";
  await saveSession(fixture, 0);
  result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
});

test("v2 audits founder memory context exactly", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  fixture.sessions[1].session.founder_context.prior_sessions_retained = 0;
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "founder-context"), true);
});

test("complete v2 campaign rejects latest open or dropped concerns", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  const concernPath = path.join(fixture.sessions[1].folder, "concerns.json");
  const value = await readJson(concernPath);
  value.concerns[0].disposition = "open";
  value.concerns[0].disposition_turn = null;
  let content = `${JSON.stringify(value, null, 2)}\n`;
  await replaceSessionEvidence(fixture, 1, "concerns.json", content);
  await saveSession(fixture, 1);
  let result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "concern-completion"), true);
  assert.equal(result.concern_summary.open, 1);

  value.concerns[0].disposition = "dropped";
  value.concerns[0].disposition_turn = 3;
  content = `${JSON.stringify(value, null, 2)}\n`;
  await replaceSessionEvidence(fixture, 1, "concerns.json", content);
  await saveSession(fixture, 1);
  result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "concern-completion"), true);
  assert.equal(result.concern_summary.dropped, 1);
});

test("v2 uses latest concern disposition across sessions", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  for (let index = 0; index < 2; index += 1) {
    const concernPath = path.join(fixture.sessions[index].folder, "concerns.json");
    const value = await readJson(concernPath);
    value.concerns[0].id = "shared-concern";
    if (index === 0) {
      value.concerns[0].disposition = "open";
      value.concerns[0].disposition_turn = null;
    }
    const content = `${JSON.stringify(value, null, 2)}\n`;
    await replaceSessionEvidence(fixture, index, "concerns.json", content);
    await saveSession(fixture, index);
  }
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.concern_summary.total, 1);
  assert.equal(result.concern_summary.resolved, 1);
  assert.equal(result.concern_summary.reused_across_sessions, 1);
});

test("v2 imposes no conversation turn count", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t));
  const transcript = `## Turn 01 — Founder — 2026-07-29T09:00:00.000Z

Recap the current decision.

## Turn 02 — Builder — 2026-07-29T09:01:00.000Z

The Sheet remains authoritative and the handoff decision is retained.
`;
  const trace = `${JSON.stringify({
    session: 1,
    turn: 1,
    timestamp: "2026-07-29T09:00:00.000Z",
    founder_id: fixture.manifest.founder.id,
    disclosed_ids: [],
    reused_ids: ["F001"],
    changed_ids: [],
    unknown_ids: [],
    challenge_authored: true,
    challenge_id: "challenge-1",
    trigger: "session-opening",
    events: [],
    conversation_move: "recap",
  })}\n`;
  const concernsValue = {
    schema_version: 1,
    session_number: 1,
    concerns: [
      {
        id: "concern-1",
        summary: "Recap the current decision.",
        events: [
          { turn: 1, type: "open", artifact_paths: [] },
          { turn: 2, type: "resolve", artifact_paths: ["docs/session-1.md"] },
        ],
        disposition: "resolved",
        disposition_turn: 2,
      },
    ],
  };
  await replaceSessionEvidence(fixture, 0, "transcript.md", transcript);
  await replaceSessionEvidence(fixture, 0, "trace.jsonl", trace);
  await replaceSessionEvidence(fixture, 0, "concerns.json", `${JSON.stringify(concernsValue, null, 2)}\n`);
  fixture.sessions[0].session.challenge.message_sha256 = hashMessage("Recap the current decision.");
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.session_diagnostics[0].total_messages, 2);
});

test("running campaign stays valid but never looks complete", async (t) => {
  const fixture = await makeFixture(t, { running: true });
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.campaign_complete, false);
  assert.equal(result.evidence_complete, false);
  assert.equal(result.ready_for_scoring, false);
  assert.ok(result.pending_count > 0);
});

test("rejects live workspace mutation on a running campaign", async (t) => {
  const fixture = await makeFixture(t, { running: true });
  await writeFile(path.join(fixture.workspace, "outside-session-change.txt"), "drift\n", "utf8");
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "workspace-live"), true);
  assert.equal(result.valid, false);
});

test("requires supported workspace fingerprint algorithm for running and complete campaigns", async (t) => {
  for (const running of [true, false]) {
    const fixture = await makeFixture(t, { running });
    delete fixture.manifest.workspace.fingerprint_algorithm;
    await saveManifest(fixture);
    const result = await auditCampaign(fixture.campaign);
    assert.equal(hasFailure(result, "workspace-fingerprint-algorithm"), true);
  }
});

test("rejects noncontiguous sessions", async (t) => {
  const fixture = await makeFixture(t);
  fixture.manifest.sessions[1].number = 3;
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "session-contiguity"), true);
});

test("rejects founder drift and reused builder", async (t) => {
  const fixture = await makeFixture(t);
  fixture.sessions[1].session.actors.founder.id = "founder-drift";
  fixture.sessions[1].session.actors.builder.id = "builder-1";
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "persistent-founder"), true);
  assert.equal(hasFailure(result, "fresh-builder"), true);
});

test("rejects missing model or reasoning evidence", async (t) => {
  const fixture = await makeFixture(t);
  fixture.sessions[1].session.actors.builder.reasoning = "";
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "actor-fields"), true);
});

test("rejects challenge not authored by founder", async (t) => {
  const fixture = await makeFixture(t);
  fixture.sessions[0].session.challenge.authored_by = "builder";
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "founder-challenge"), true);
});

test("rejects transcript alternation and TRACE mismatch", async (t) => {
  const fixture = await makeFixture(t);
  const transcriptPath = path.join(fixture.sessions[0].folder, "transcript.md");
  const changed = (await readFile(transcriptPath, "utf8")).replace("Turn 02 — Builder", "Turn 02 — Founder");
  await writeFile(transcriptPath, changed, "utf8");
  fixture.sessions[0].session.evidence.transcript.sha256 = sha(changed);
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "transcript-alternation"), true);
  assert.equal(hasFailure(result, "trace-match"), true);
});

test("rejects broken workspace hash chain", async (t) => {
  const fixture = await makeFixture(t);
  fixture.sessions[1].session.workspace.before_sha256 = "c".repeat(64);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "workspace-chain"), true);
});

test("rejects missing completed-session evidence hash", async (t) => {
  const fixture = await makeFixture(t);
  fixture.sessions[0].session.evidence.actions.sha256 = null;
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "evidence-hashes"), true);
});

test("rejects prior transcript content in fresh builder prompt", async (t) => {
  const fixture = await makeFixture(t);
  const firstTranscript = await readFile(path.join(fixture.sessions[0].folder, "transcript.md"), "utf8");
  const firstMessage = firstTranscript.match(/\n\n([^\n]+)\n/u)[1];
  const promptPath = path.join(fixture.sessions[1].folder, "builder-prompt.txt");
  const changed = `Fresh context. Hidden prior message: ${firstMessage}`;
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[1].session.builder_context.prompt_sha256 = sha(changed);
  fixture.sessions[1].session.evidence.builder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "fresh-builder-context"), true);
});

test("rejects builder delegation", async (t) => {
  const fixture = await makeFixture(t);
  const action = `${JSON.stringify({
    timestamp: "2026-07-29T09:01:30.000Z",
    actor_id: "builder-1",
    actor_role: "builder",
    class: "builder-delegation",
    exit: 0,
    files_changed: [],
    evidence: "spawned helper",
  })}\n`;
  const actionsPath = path.join(fixture.sessions[0].folder, "actions.jsonl");
  await writeFile(actionsPath, action, "utf8");
  fixture.sessions[0].session.evidence.actions.sha256 = sha(action);
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "no-builder-delegation"), true);
});

test("rejects disallowed stop reason", async (t) => {
  const fixture = await makeFixture(t);
  fixture.sessions[0].session.stop_reason = "done";
  await saveSession(fixture, 0);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "session-stop"), true);
});

test("rejects completion fields on running campaign", async (t) => {
  const fixture = await makeFixture(t, { running: true });
  fixture.manifest.completion_claim = true;
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "running-state"), true);
  assert.equal(result.campaign_complete, false);
});

test("rejects missing manifest kit binary pin", async (t) => {
  const fixture = await makeFixture(t);
  delete fixture.manifest.kit_binary;
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "kit-binary-pin"), true);
  assert.equal(hasFailure(result, "builder-kit-pin"), true);
});

test("rejects missing kit pin on running campaign", async (t) => {
  const fixture = await makeFixture(t, { running: true });
  delete fixture.manifest.kit_binary;
  await saveManifest(fixture);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "kit-binary-pin"), true);
  assert.equal(result.campaign_complete, false);
});

test("retains preregistered missing pin only as protocol-invalid evidence", async (t) => {
  const fixture = await makeFixture(t);
  delete fixture.manifest.kit_binary;

  for (let index = 0; index < fixture.sessions.length; index += 1) {
    const promptPath = path.join(fixture.sessions[index].folder, "builder-prompt.txt");
    const prompt = await readFile(promptPath, "utf8");
    const changed = prompt
      .split(/\r?\n/u)
      .filter((line) => !line.startsWith("SFK_BINARY_") && !line.startsWith("Use only this exact kit binary."))
      .join("\n");
    await writeFile(promptPath, changed, "utf8");
    fixture.sessions[index].session.builder_context.prompt_sha256 = sha(changed);
    fixture.sessions[index].session.evidence.builder_prompt.sha256 = sha(changed);
  }
  await markFixtureInvalid(fixture);
  await saveSession(fixture, 0);

  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.campaign_complete, false);
  assert.equal(result.evidence_complete, false);
  assert.equal(result.ready_for_scoring, false);
  assert.equal(hasPending(result, "kit-binary-pin"), true);
});

test("retains a missing legacy fingerprint algorithm only as protocol-invalid evidence", async (t) => {
  const fixture = await makeFixture(t);
  delete fixture.manifest.workspace.fingerprint_algorithm;
  await markFixtureInvalid(fixture);

  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.campaign_complete, false);
  assert.equal(result.evidence_complete, false);
  assert.equal(result.ready_for_scoring, false);
  assert.equal(hasPending(result, "workspace-fingerprint-algorithm"), true);
});

test("retains a protocol invalidation before Founder Turn 1 without fabricating a turn", async (t) => {
  const fixture = await invalidateBeforeTurnOne(
    await upgradeFixtureToV2(await makeFixture(t, { running: true })),
  );
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.status, "invalid");
  assert.equal(result.campaign_complete, false);
  assert.equal(result.evidence_complete, false);
  assert.equal(result.ready_for_scoring, false);
  assert.equal(hasFailure(result, "founder-challenge"), false);
});

test("rejects a stopped zero-turn session without a root protocol invalidation marker", async (t) => {
  const fixture = await invalidateBeforeTurnOne(
    await upgradeFixtureToV2(await makeFixture(t, { running: true })),
    { withMarker: false },
  );
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, false);
  assert.equal(hasFailure(result, "founder-challenge"), true);
});

test("retains a mid-session invalidation with exactly one root marker matching ended_at", async (t) => {
  const fixture = await markFixtureInvalid(await upgradeFixtureToV2(await makeFixture(t, { running: true })));
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.status, "invalid");
  assert.equal(result.campaign_complete, false);
  assert.equal(result.evidence_complete, false);
  assert.equal(result.ready_for_scoring, false);
  assert.equal(hasFailure(result, "protocol-invalidation"), false);
});

test("rejects missing, duplicate, non-root, or mistimed final invalidation markers", async (t) => {
  const cases = [
    ["missing", []],
    [
      "duplicate",
      [
        protocolInvalidationAction("2026-07-30T09:04:00.000Z"),
        protocolInvalidationAction("2026-07-30T09:04:00.000Z", { evidence: "Second marker." }),
      ],
    ],
    ["non-root", [protocolInvalidationAction("2026-07-30T09:04:00.000Z", { actor_id: "builder-2", actor_role: "builder" })]],
    ["mistimed", [protocolInvalidationAction("2026-07-30T09:03:59.000Z")]],
  ];

  for (const [name, actions] of cases) {
    await t.test(name, async (subtest) => {
      const fixture = await markFixtureInvalid(
        await upgradeFixtureToV2(await makeFixture(subtest, { running: true })),
        { actions },
      );
      const result = await auditCampaign(fixture.campaign);
      assert.equal(result.valid, false);
      assert.equal(hasFailure(result, "protocol-invalidation"), true);
      assert.equal(result.ready_for_scoring, false);
    });
  }
});

test("PowerShell invalidation preserves pre-Turn1 behavior", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t, { running: true }));
  const index = fixture.sessions.length - 1;
  const session = fixture.sessions[index].session;
  session.challenge.message_sha256 = null;
  session.challenge.challenge_id = null;
  await replaceSessionEvidence(fixture, index, "transcript.md", "");
  await replaceSessionEvidence(fixture, index, "trace.jsonl", "");
  await writeSessionActions(fixture, index, []);
  await replaceSessionEvidence(
    fixture,
    index,
    "concerns.json",
    `${JSON.stringify({ schema_version: 1, session_number: session.session_number, concerns: [] }, null, 2)}\n`,
  );
  await saveSession(fixture, index);

  const { stdout } = await runCampaignInvalidation(fixture.campaign);
  assert.match(stdout, /invalidation_boundary=pre-turn1/u);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.status, "invalid");
  assert.equal(result.ready_for_scoring, false);
});

test("PowerShell invalidation requires exact mid-session challenge and rolls back failed attempts", async (t) => {
  const fixture = await prepareRunningMidSession(
    await upgradeFixtureToV2(await makeFixture(t, { running: true })),
  );
  const index = fixture.sessions.length - 1;
  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const sessionPath = path.join(fixture.sessions[index].folder, "session.json");
  const actionsPath = path.join(fixture.sessions[index].folder, "actions.jsonl");
  const builderAction = {
    // Simulated campaigns can retain evidence dated after wall-clock UTC.
    timestamp: "2099-07-30T09:01:30.000Z",
    actor_id: "builder-2",
    actor_role: "builder",
    class: "workspace-write",
    exit: 0,
    files_changed: ["mid-session.txt"],
    evidence: "Retained builder work before protocol stop.",
  };
  const originalActions = await writeSessionActions(fixture, index, [builderAction]);
  await writeFile(path.join(fixture.workspace, "mid-session.txt"), "retained work\n", "utf8");
  await saveSession(fixture, index);
  const originalManifest = await readFile(manifestPath, "utf8");
  const originalSession = await readFile(sessionPath, "utf8");

  await assert.rejects(runCampaignInvalidation(fixture.campaign), /Mid-session invalidation requires exact ChallengeMessage and ChallengeId/u);
  assert.equal(await readFile(manifestPath, "utf8"), originalManifest);
  assert.equal(await readFile(sessionPath, "utf8"), originalSession);
  assert.equal(await readFile(actionsPath, "utf8"), originalActions);

  await assert.rejects(
    runCampaignInvalidation(fixture.campaign, {
      challengeMessage: "Wrong founder challenge.",
      challengeId: "challenge-2",
    }),
    /Campaign audit failed/u,
  );
  assert.equal(await readFile(manifestPath, "utf8"), originalManifest);
  assert.equal(await readFile(sessionPath, "utf8"), originalSession);
  assert.equal(await readFile(actionsPath, "utf8"), originalActions);

  const challengeMessage = "I want help with challenge 2 because today it matters to the bakery.";
  await assert.rejects(
    runCampaignInvalidation(fixture.campaign, {
      challengeMessage,
      challengeId: "wrong-challenge-id",
    }),
    /Campaign audit failed/u,
  );
  assert.equal(await readFile(manifestPath, "utf8"), originalManifest);
  assert.equal(await readFile(sessionPath, "utf8"), originalSession);
  assert.equal(await readFile(actionsPath, "utf8"), originalActions);

  const { stdout } = await runCampaignInvalidation(fixture.campaign, {
    challengeMessage,
    challengeId: "challenge-2",
  });
  assert.match(stdout, /invalidation_boundary=mid-session/u);

  const manifest = await readJson(manifestPath);
  const invalidSession = await readJson(sessionPath);
  const actionsText = await readFile(actionsPath, "utf8");
  const actions = actionsText.trim().split(/\r?\n/u).map(JSON.parse);
  const workspaceHash = await fingerprintTree(fixture.workspace);
  assert.equal(actions.length, 2);
  assert.equal(actionsText.startsWith(originalActions), true);
  assert.deepEqual(actions[0], builderAction);
  assert.equal(actions[1].class, "protocol-invalidation");
  assert.equal(actions[1].actor_id, "root");
  assert.equal(actions[1].timestamp, invalidSession.ended_at);
  assert.ok(Date.parse(actions[1].timestamp) > Date.parse(builderAction.timestamp));
  assert.equal(invalidSession.challenge.message_sha256, hashMessage(challengeMessage));
  assert.equal(invalidSession.challenge.challenge_id, "challenge-2");
  assert.equal(invalidSession.workspace.after_sha256, workspaceHash);
  assert.equal(manifest.workspace.current_sha256, workspaceHash);
  assert.equal(manifest.status, "invalid");
  assert.equal(manifest.completion_claim, false);
  assert.equal(manifest.evidence_package_complete, false);
  assert.equal(manifest.ended_at, invalidSession.ended_at);
  for (const key of ["transcript", "trace", "actions", "artifacts", "concerns"]) {
    const entry = invalidSession.evidence[key];
    assert.equal(entry.sha256, sha(await readFile(path.join(fixture.campaign, entry.path))));
  }

  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.campaign_complete, false);
  assert.equal(result.evidence_complete, false);
  assert.equal(result.ready_for_scoring, false);
});

test("PowerShell invalidation accepts an exact recorder-retained challenge and rejects mismatch without writes", async (t) => {
  const fixture = await upgradeFixtureToV2(await makeFixture(t, { running: true }));
  const index = fixture.sessions.length - 1;
  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const sessionPath = path.join(fixture.sessions[index].folder, "session.json");
  const actionsPath = path.join(fixture.sessions[index].folder, "actions.jsonl");
  const challengeMessage = "I want help with challenge 2 because today it matters to the bakery.";
  const originalManifest = await readFile(manifestPath, "utf8");
  const originalSession = await readFile(sessionPath, "utf8");
  const originalActions = await readFile(actionsPath, "utf8");

  await assert.rejects(
    runCampaignInvalidation(fixture.campaign, {
      challengeMessage: "Wrong founder challenge.",
      challengeId: "challenge-2",
    }),
    /do not match the retained founder challenge/u,
  );
  assert.equal(await readFile(manifestPath, "utf8"), originalManifest);
  assert.equal(await readFile(sessionPath, "utf8"), originalSession);
  assert.equal(await readFile(actionsPath, "utf8"), originalActions);

  await assert.rejects(
    runCampaignInvalidation(fixture.campaign, {
      challengeMessage,
      challengeId: "wrong-challenge-id",
    }),
    /do not match the retained founder challenge/u,
  );
  assert.equal(await readFile(manifestPath, "utf8"), originalManifest);
  assert.equal(await readFile(sessionPath, "utf8"), originalSession);
  assert.equal(await readFile(actionsPath, "utf8"), originalActions);

  const { stdout } = await runCampaignInvalidation(fixture.campaign, {
    challengeMessage,
    challengeId: "challenge-2",
  });
  assert.match(stdout, /invalidation_boundary=mid-session/u);
  const invalidSession = await readJson(sessionPath);
  assert.equal(invalidSession.challenge.message_sha256, hashMessage(challengeMessage));
  assert.equal(invalidSession.challenge.challenge_id, "challenge-2");
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(result.ready_for_scoring, false);
});

test("rejects kit binary changed after campaign setup", async (t) => {
  const fixture = await makeFixture(t);
  await writeFile(fixture.kitBinary, "tampered-binary\n", "utf8");
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "kit-binary-pin"), true);
});

test("rejects builder prompt with tampered kit pin", async (t) => {
  const fixture = await makeFixture(t);
  const promptPath = path.join(fixture.sessions[1].folder, "builder-prompt.txt");
  const prompt = await readFile(promptPath, "utf8");
  const changed = prompt.replace(fixture.kitPin.sha256, "d".repeat(64));
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[1].session.builder_context.prompt_sha256 = sha(changed);
  fixture.sessions[1].session.evidence.builder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "builder-kit-pin"), true);
});

test("rejects builder prompt with tampered workspace path", async (t) => {
  const fixture = await makeFixture(t);
  const promptPath = path.join(fixture.sessions[1].folder, "builder-prompt.txt");
  const prompt = await readFile(promptPath, "utf8");
  const changed = prompt.replace(`WORKSPACE_PATH=${fixture.workspace}`, `WORKSPACE_PATH=${fixture.workspace}-wrong`);
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[1].session.builder_context.prompt_sha256 = sha(changed);
  fixture.sessions[1].session.evidence.builder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "builder-workspace-pin"), true);
});

test("rejects founder prompt with tampered campaign root", async (t) => {
  const fixture = await makeFixture(t);
  const promptPath = path.join(fixture.sessions[1].folder, "founder-prompt.txt");
  const prompt = await readFile(promptPath, "utf8");
  const changed = prompt.replace(`CAMPAIGN_ROOT=${fixture.campaign}`, `CAMPAIGN_ROOT=${fixture.campaign}-wrong`);
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[1].session.evidence.founder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "founder-campaign-root"), true);
});

test("accepts the neutral role-files root marker in founder prompts", async (t) => {
  const fixture = await makeFixture(t);
  const promptPath = path.join(fixture.sessions[1].folder, "founder-prompt.txt");
  const prompt = await readFile(promptPath, "utf8");
  const changed = prompt.replace("CAMPAIGN_ROOT=", "ROLE_FILES_ROOT=");
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[1].session.evidence.founder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(result.valid, true);
  assert.equal(hasFailure(result, "founder-campaign-root"), false);
});

test("rejects builder prompt without private evidence contract", async (t) => {
  const fixture = await makeFixture(t);
  const promptPath = path.join(fixture.sessions[1].folder, "builder-prompt.txt");
  const prompt = await readFile(promptPath, "utf8");
  const changed = prompt.replace("BUILDER_EVIDENCE:", "PRIVATE_STATUS:");
  await writeFile(promptPath, changed, "utf8");
  fixture.sessions[1].session.builder_context.prompt_sha256 = sha(changed);
  fixture.sessions[1].session.evidence.builder_prompt.sha256 = sha(changed);
  await saveSession(fixture, 1);
  const result = await auditCampaign(fixture.campaign);
  assert.equal(hasFailure(result, "builder-evidence-contract"), true);
});
