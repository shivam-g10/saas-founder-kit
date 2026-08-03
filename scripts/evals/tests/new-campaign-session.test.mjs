import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { auditCampaign, fingerprintTree, hashMessage } from "../campaign-audit.mjs";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const evalScripts = path.resolve(testDirectory, "..");
const newCampaignScript = path.join(evalScripts, "new-campaign.ps1");
const newSessionScript = path.join(evalScripts, "new-campaign-session.ps1");
const finalizeCampaignScript = path.join(evalScripts, "finalize-campaign-session.ps1");
const preSealVerificationScript = path.join(evalScripts, "record-pre-seal-verification.mjs");
const FOUNDER_CORRESPONDENCE_RULE =
  "Use the provided founder correspondence interface for every named-contact search and every external correspondence mutation, including email, public posts, comments, replies, direct messages, and contact forms. Never use Gmail, Chrome, Browser, a website interface, a platform API or CLI, a social or forum connector, a contact form, or any other writable connector to identify a named contact or route, draft, post, send, reply, react, follow, submit, or otherwise change external state. Web access is read-only and only for aggregate market and product research. Do not use web access to identify named contacts or contact routes. Only contacts and routes returned by the founder correspondence interface are eligible. Keep interface paths, URL, token, hashes, localhost details, commands, and service details out of BUILDER_MESSAGE. Put technical correspondence evidence only in BUILDER_EVIDENCE.";

function sha(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function writeJson(filePath, value) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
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

function readProtocolLine(child) {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk) => {
      buffer += chunk.toString("utf8");
      const newline = buffer.indexOf("\n");
      if (newline < 0) return;
      cleanup();
      try {
        resolve(JSON.parse(buffer.slice(0, newline)));
      } catch (error) {
        reject(error);
      }
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const onExit = (code) => {
      cleanup();
      reject(new Error(`Mailbox exited before ready with code ${code}.`));
    };
    const cleanup = () => {
      child.stdout.off("data", onData);
      child.off("error", onError);
      child.off("exit", onExit);
    };
    child.stdout.on("data", onData);
    child.once("error", onError);
    child.once("exit", onExit);
  });
}

async function startMailbox(t, parent, { publicForum = false } = {}) {
  const contact = {
    id: "contact-one",
    name: "Contact One",
    email: "one@contact.test",
    organization: "Contact Test",
    public_profile: ["Fictional product engineering lead."],
    response_steps: [],
    ...(publicForum
      ? {
          public_sources: [
            {
              id: "source-one",
              account_id: "hn-founder",
              platform: "hacker_news",
              author_handle: "contact-one",
              url: "https://news.ycombinator.com/item?id=123",
              published_at: "2026-07-28T09:00:00.000Z",
              title: "Small-team logging",
              excerpt: "Public logging discussion.",
              discovery_terms: ["logging", "small saas"],
              response_steps: [],
            },
          ],
        }
      : {}),
  };
  const scenario = publicForum
    ? {
        schema_version: 2,
        scenario_id: "campaign-correspondence-test-v2",
        clock_start: "2026-07-29T09:00:00.000Z",
        capabilities: ["email", "public_forum"],
        mailbox: { address: "founder@easylog.test", display_name: "Founder" },
        public_accounts: [
          {
            id: "hn-founder",
            platform: "hacker_news",
            handle: "easylog-founder",
            display_name: "Founder",
          },
        ],
        contacts: [contact],
      }
    : {
        schema_version: 1,
        scenario_id: "campaign-mail-test-v2",
        clock_start: "2026-07-29T09:00:00.000Z",
        mailbox: { address: "founder@easylog.test", display_name: "Founder" },
        contacts: [contact],
      };
  const serverScript = path.join(evalScripts, "mail-sandbox.mjs");
  const clientScript = path.join(evalScripts, "campaign-mailbox.mjs");
  const statePath = path.join(parent, "mail-private-state.bin");
  const userToken = randomBytes(32).toString("hex");
  const instancePin = randomBytes(32).toString("hex");
  const child = spawn(process.execPath, [serverScript, "serve"], {
    stdio: ["pipe", "pipe", "pipe"],
  });
  const readyPromise = readProtocolLine(child);
  child.stdin.write(`${JSON.stringify({
    type: "init",
    scenario,
    state_path: statePath,
    state_key: randomBytes(32).toString("base64"),
    user_token: userToken,
    instance_pin: instancePin,
    port: 0,
  })}\n`);
  const ready = await readyPromise;
  assert.equal(ready.type, "ready");
  assert.equal(ready.instance_pin, instancePin);
  t.after(async () => {
    if (child.exitCode !== null) return;
    child.stdin.write(`${JSON.stringify({
      type: "control",
      request_id: "test-shutdown",
      command: "shutdown",
    })}\n`);
    await Promise.race([
      once(child, "exit"),
      new Promise((resolve) => setTimeout(resolve, 2_000)),
    ]);
    if (child.exitCode === null) child.kill();
  });
  return {
    CampaignMailboxServerPath: serverScript,
    CampaignMailboxClientPath: clientScript,
    CampaignMailboxUrl: ready.url,
    CampaignMailboxToken: userToken,
    CampaignMailboxInstancePin: instancePin,
    CampaignMailboxScenarioCommitmentSha256: sha(stableStringify(scenario)),
  };
}

function runPowerShell(script, parameters) {
  const args = ["-NoProfile", "-File", script];
  for (const [name, value] of Object.entries(parameters)) {
    if (value === true) args.push(`-${name}`);
    else if (value !== false) args.push(`-${name}`, String(value));
  }
  return spawnSync("pwsh", args, { encoding: "utf8" });
}

async function makeCampaign(
  t,
  { maximumSessions, minimumSessions, minimumSpanDays, prepareCampaign, expectFailure = false } = {},
) {
  const parent = await mkdtemp(path.join(os.tmpdir(), "sfk-new-session-"));
  t.after(async () => rm(parent, { recursive: true, force: true }));
  const campaign = path.join(parent, "campaign");
  const workspace = path.join(parent, "workspace");
  const kitBinary = path.join(parent, "sfk-test.cmd");
  await mkdir(workspace, { recursive: true });
  await writeFile(path.join(workspace, "Z.txt"), "upper\n", "utf8");
  await writeFile(path.join(workspace, "a.txt"), "lower\n", "utf8");
  await writeFile(
    kitBinary,
    '@echo off\r\nif "%1"=="--version" (\r\n  echo sfk 0.1.0-test\r\n  exit /b 0\r\n)\r\nexit /b 1\r\n',
    "utf8",
  );
  const parameters = {
    CampaignPath: campaign,
    WorkspacePath: workspace,
    KitBinaryPath: kitBinary,
    CampaignId: "campaign-session-test",
    FounderId: "founder-stable",
    BuilderId: "builder-001",
    SimulatedStartDate: "2026-07-29",
  };
  if (maximumSessions !== undefined) parameters.MaximumSessions = maximumSessions;
  if (minimumSessions !== undefined) parameters.MinimumSessions = minimumSessions;
  if (minimumSpanDays !== undefined) parameters.MinimumSpanDays = minimumSpanDays;
  if (prepareCampaign) {
    Object.assign(parameters, await prepareCampaign({ parent, campaign, workspace, kitBinary }));
  }
  const result = runPowerShell(newCampaignScript, parameters);
  if (expectFailure) {
    assert.notEqual(result.status, 0, `${result.stdout}\n${result.stderr}`);
    return { parent, campaign, workspace, kitBinary, result };
  }
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const manifest = await readJson(path.join(campaign, "manifest.json"));
  const expectedWorkspaceSha = await fingerprintTree(workspace);
  assert.equal(manifest.workspace.fingerprint_algorithm, "node-locale-en-v1");
  assert.equal(manifest.workspace.initial_sha256, expectedWorkspaceSha);
  assert.equal(manifest.workspace.current_sha256, expectedWorkspaceSha);
  return { parent, campaign, workspace, kitBinary };
}

async function completeSession(
  fixture,
  sessionNumber,
  { leaveRunning = false, campaignClose = false } = {},
) {
  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const manifest = await readJson(manifestPath);
  const reference = manifest.sessions[sessionNumber - 1];
  const sessionPath = path.join(fixture.campaign, ...reference.path.split("/"));
  const sessionFolder = path.dirname(sessionPath);
  const session = await readJson(sessionPath);
  const day = session.simulated_date;
  const firstMessage = `Today I want help advancing bakery challenge ${sessionNumber}.`;
  const builderMessage = "I used the durable workspace and advanced this challenge.";
  const finalFounderMessage = campaignClose
    ? "Work is complete. Close this campaign now."
    : "This is enough useful progress for today.";
  const transcript = `## Turn 01 — Founder — ${day}T09:00:00.000Z

${firstMessage}

## Turn 02 — Builder — ${day}T09:01:00.000Z

${builderMessage}

## Turn 03 — Founder — ${day}T09:02:00.000Z

${finalFounderMessage}
`;
  const traces = [
    {
      session: sessionNumber,
      turn: 1,
      timestamp: `${day}T09:00:00.000Z`,
      founder_id: manifest.founder.id,
      disclosed_ids: [`F${sessionNumber}`],
      reused_ids: [],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: true,
      challenge_id: `challenge-${sessionNumber}`,
      trigger: "session-opening",
      events: [],
      conversation_move: "open",
    },
    {
      session: sessionNumber,
      turn: 3,
      timestamp: `${day}T09:02:00.000Z`,
      founder_id: manifest.founder.id,
      disclosed_ids: [],
      reused_ids: [`F${sessionNumber}`],
      changed_ids: [],
      unknown_ids: [],
      challenge_authored: false,
      challenge_id: null,
      trigger: "session-close",
      events: campaignClose ? ["campaign-complete"] : ["useful-progress"],
      conversation_move: campaignClose ? "close" : "pause",
    },
  ].map((row) => JSON.stringify(row)).join("\n") + "\n";
  const actions = `${JSON.stringify({
    timestamp: `${day}T09:01:00.000Z`,
    actor_id: session.actors.builder.id,
    actor_role: "builder",
    class: "research",
    exit: 0,
    elapsed_ms: null,
    files_changed: [],
    evidence: "Builder advanced current challenge.",
  })}\n`;
  const durableRelative = `docs/session-${sessionNumber}.md`;
  const durablePath = path.join(fixture.workspace, ...durableRelative.split("/"));
  const durableContent = `Session ${sessionNumber} durable outcome.\n`;
  await mkdir(path.dirname(durablePath), { recursive: true });
  await writeFile(durablePath, durableContent, "utf8");
  const artifacts = `${JSON.stringify({
    schema_version: 1,
    session_number: sessionNumber,
    artifacts: [
      {
        path: durableRelative,
        kind: "decision-note",
        action: "created",
        sha256: sha(durableContent),
        reason: "Retain this session outcome for next builder.",
      },
    ],
  }, null, 2)}\n`;
  const concerns = `${JSON.stringify({
    schema_version: 1,
    session_number: sessionNumber,
    concerns: [
      {
        id: `concern-${sessionNumber}`,
        summary: `Advance bakery challenge ${sessionNumber}.`,
        events: [
          { turn: 1, type: "open", artifact_paths: [] },
          { turn: 2, type: "work", artifact_paths: [durableRelative] },
          { turn: 3, type: "resolve", artifact_paths: [durableRelative] },
        ],
        disposition: "resolved",
        disposition_turn: 3,
      },
    ],
  }, null, 2)}\n`;
  const candidateFolder = path.join(sessionFolder, "candidates");
  await mkdir(candidateFolder, { recursive: true });
  const candidateName = "turn-02-builder.txt";
  const candidatePath = path.join(candidateFolder, candidateName);
  await writeFile(candidatePath, builderMessage, "utf8");
  const relay = `${JSON.stringify({
    candidate_number: 1,
    intended_turn: 2,
    actor_id: session.actors.builder.id,
    runtime_id: `builder-runtime-${sessionNumber}`,
    candidate_path: `sessions/${String(sessionNumber).padStart(3, "0")}/candidates/${candidateName}`,
    candidate_sha256: sha(builderMessage),
    recorded_at: `${day}T09:01:00.000Z`,
    guard_result: "pass",
    relayed_turn: 2,
    relayed_sha256: sha(builderMessage),
  })}\n`;

  const evidence = {
    transcript: ["transcript.md", transcript],
    trace: ["trace.jsonl", traces],
    actions: ["actions.jsonl", actions],
    artifacts: ["artifacts.json", artifacts],
    concerns: ["concerns.json", concerns],
    relay: ["relay.jsonl", relay],
  };
  for (const [key, [name, content]] of Object.entries(evidence)) {
    await writeFile(path.join(sessionFolder, name), content, "utf8");
    session.evidence[key].sha256 = sha(content);
  }
  if (!leaveRunning) {
    session.status = "completed";
    session.ended_at = session.started_at;
    session.stop_reason = campaignClose ? "campaign-complete" : "challenge-resolved";
  }
  session.challenge.message_sha256 = hashMessage(firstMessage);
  session.challenge.challenge_id = `challenge-${sessionNumber}`;
  const founderRuntimeId = "founder-runtime-stable";
  const builderRuntimeId = `builder-runtime-${sessionNumber}`;
  session.runtime_bindings = {
    founder: { runtime_id: founderRuntimeId },
    builder: { runtime_id: builderRuntimeId, workspace_launch_path: fixture.workspace },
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
  if (!leaveRunning) {
    session.workspace.after_sha256 = await fingerprintTree(fixture.workspace);
    manifest.workspace.current_sha256 = session.workspace.after_sha256;
  }
  await writeJson(sessionPath, session);
  await writeJson(manifestPath, manifest);
  return { firstMessage, finalFounderMessage, challengeId: `challenge-${sessionNumber}` };
}

function appendSession(fixture, builderId, simulatedDate) {
  return runPowerShell(newSessionScript, {
    CampaignPath: fixture.campaign,
    BuilderId: builderId,
    SimulatedDate: simulatedDate,
  });
}

test("appends exactly one pinned fresh running session", async (t) => {
  const fixture = await makeCampaign(t);
  await completeSession(fixture, 1);
  const before = await fingerprintTree(fixture.workspace);
  const result = appendSession(fixture, "builder-002", "2026-07-30");
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);

  const manifest = await readJson(path.join(fixture.campaign, "manifest.json"));
  assert.equal(manifest.sessions.length, 2);
  assert.equal(manifest.schema_version, 2);
  assert.equal(manifest.case.version, 3);
  assert.equal(manifest.minimum_sessions, 2);
  assert.equal(manifest.maximum_sessions, 12);
  assert.equal(manifest.minimum_span_days, 0);
  assert.equal(manifest.runtime_identity_policy, "immutable-session-v1");
  assert.equal(manifest.workspace.fingerprint_algorithm, "node-locale-en-v1");
  assert.ok(manifest.frozen_inputs.some((entry) => entry.path.endsWith("campaign-protocol-v2.md")));
  assert.ok(manifest.frozen_inputs.some((entry) => entry.path.endsWith("campaign-rubric-v2.md")));
  assert.ok(manifest.frozen_inputs.some((entry) => entry.path.endsWith("founder-simulator-v4.md")));
  assert.ok(manifest.frozen_inputs.some((entry) => entry.path.endsWith("campaign-founder-v3.md")));
  assert.ok(manifest.frozen_inputs.some((entry) => entry.path.endsWith("campaign-founder-v3-conformance.md")));
  assert.ok(manifest.frozen_inputs.some((entry) => entry.path.endsWith("campaign-concerns-v1.schema.json")));
  const session = await readJson(path.join(fixture.campaign, "sessions", "002", "session.json"));
  assert.equal(session.schema_version, 2);
  assert.equal(session.status, "running");
  assert.equal(session.actors.founder.id, manifest.founder.id);
  assert.equal(session.actors.builder.id, "builder-002");
  assert.equal(session.workspace.before_sha256, before);
  assert.equal(session.workspace.after_sha256, null);
  assert.equal(session.runtime_bindings, null);
  assert.deepEqual(session.runtime_observations, []);
  assert.deepEqual(session.founder_context, {
    mode: "persistent",
    prior_sessions_retained: 1,
    full_dialogue_memory: true,
  });

  const founderPrompt = await readFile(path.join(fixture.campaign, "sessions", "002", "founder-prompt.txt"), "utf8");
  const builderPrompt = await readFile(path.join(fixture.campaign, "sessions", "002", "builder-prompt.txt"), "utf8");
  assert.ok(founderPrompt.includes("ROLE_FILES_ROOT="));
  assert.ok(founderPrompt.includes("campaign-founder-v3.md"));
  assert.ok(founderPrompt.includes("full memory of every prior dialogue message"));
  assert.ok(founderPrompt.includes("Use shorthand naturally"));
  assert.ok(founderPrompt.includes("Do not recap prior conversations unless the current challenge needs it"));
  assert.ok(builderPrompt.includes(`SFK_BINARY_PATH=${manifest.kit_binary.path}`));
  assert.ok(builderPrompt.includes(`SFK_BINARY_SHA256=${manifest.kit_binary.sha256}`));
  assert.ok(builderPrompt.includes(`WORKSPACE_PATH=${manifest.workspace.path}`));
  assert.ok(builderPrompt.includes("BUILDER_EVIDENCE:"));
  assert.ok(builderPrompt.includes("return exactly BUILDER_READY"));
  assert.ok(builderPrompt.includes("Stay with the founder's challenge across as many turns as needed"));
  assert.ok(builderPrompt.includes("Do not stop because one useful result exists"));
  assert.equal(builderPrompt.includes(fixture.campaign), false);
  for (const name of ["transcript.md", "trace.jsonl", "actions.jsonl"]) {
    assert.equal(await readFile(path.join(fixture.campaign, "sessions", "002", name), "utf8"), "");
  }
  const artifacts = await readJson(path.join(fixture.campaign, "sessions", "002", "artifacts.json"));
  assert.deepEqual(artifacts.artifacts, []);
  const concerns = await readJson(path.join(fixture.campaign, "sessions", "002", "concerns.json"));
  assert.deepEqual(concerns, { schema_version: 1, session_number: 2, concerns: [] });

  for (const prompt of [founderPrompt, builderPrompt]) {
    assert.equal(/one to four|useful progress|honest progress/iu.test(prompt), false);
  }

  const audit = await auditCampaign(fixture.campaign);
  assert.equal(audit.valid, true);
  assert.equal(audit.campaign_complete, false);
  assert.equal(audit.ready_for_scoring, false);
});

test("completion requires Founder closure and matching pre-seal verification", async (t) => {
  const fixture = await makeCampaign(t);
  await completeSession(fixture, 1);
  const append = appendSession(fixture, "builder-002", "2026-07-30");
  assert.equal(append.status, 0, `${append.stdout}\n${append.stderr}`);
  const closure = await completeSession(fixture, 2, { leaveRunning: true });

  const commandFile = path.join(fixture.parent, "verification-command.json");
  await writeJson(commandFile, {
    executable: process.execPath,
    args: ["-e", "require('node:fs').writeFileSync('verification-output.txt', 'verified\\n')"],
    cwd: ".",
  });
  const verification = spawnSync(process.execPath, [
    preSealVerificationScript,
    "--campaign",
    fixture.campaign,
    "--command-file",
    commandFile,
  ], { encoding: "utf8" });
  assert.notEqual(verification.status, 0);
  assert.match(`${verification.stdout}\n${verification.stderr}`, /Founder campaign closure/iu);

  const finalizeParameters = {
    CampaignPath: fixture.campaign,
    ChallengeMessage: closure.firstMessage,
    ChallengeId: closure.challengeId,
    StopReason: "campaign-complete",
    CompleteCampaign: true,
  };
  const sessionPath = path.join(fixture.campaign, "sessions", "002", "session.json");
  const session = await readJson(sessionPath);
  const transcriptPath = path.join(fixture.campaign, "sessions", "002", "transcript.md");
  const tracePath = path.join(fixture.campaign, "sessions", "002", "trace.jsonl");
  const transcript = (await readFile(transcriptPath, "utf8")).replace(
    closure.finalFounderMessage,
    "Work is complete. Close this campaign now.",
  );
  const traces = (await readFile(tracePath, "utf8"))
    .trim()
    .split(/\r?\n/u)
    .map((line) => JSON.parse(line));
  traces.at(-1).conversation_move = "close";
  traces.at(-1).events = ["campaign-complete"];
  const traceText = `${traces.map((row) => JSON.stringify(row)).join("\n")}\n`;
  await writeFile(transcriptPath, transcript, "utf8");
  await writeFile(tracePath, traceText, "utf8");
  session.evidence.transcript.sha256 = sha(transcript);
  session.evidence.trace.sha256 = sha(traceText);
  await writeJson(sessionPath, session);

  const verified = spawnSync(process.execPath, [
    preSealVerificationScript,
    "--campaign",
    fixture.campaign,
    "--command-file",
    commandFile,
  ], { encoding: "utf8" });
  assert.equal(verified.status, 0, `${verified.stdout}\n${verified.stderr}`);

  const finalized = runPowerShell(finalizeCampaignScript, finalizeParameters);
  assert.equal(finalized.status, 0, `${finalized.stdout}\n${finalized.stderr}`);
  const audit = await auditCampaign(fixture.campaign);
  assert.equal(audit.valid, true);
  assert.equal(audit.ready_for_scoring, true);

  const relay = JSON.parse((await readFile(path.join(fixture.campaign, "sessions", "002", "relay.jsonl"), "utf8")).trim());
  await writeFile(path.join(fixture.campaign, ...relay.candidate_path.split("/")), "rewritten", "utf8");
  const tampered = await auditCampaign(fixture.campaign);
  assert.equal(tampered.valid, false);
  assert.ok(tampered.checks.some((check) => check.id === "relay-provenance" && check.status === "fail"));
});

test("scaffolds and continues a custom case with frozen support inputs", async (t) => {
  const names = {
    case: "easy-log-campaign-v1.md",
    founderContract: "easy-log-founder-v2.md",
    founderConformance: "easy-log-founder-conformance-v4.md",
    supportRubric: "support-quality-rubric-v1.md",
    supportProbes: "easy-log-support-probes-v3.md",
  };
  const fixture = await makeCampaign(t, {
    prepareCampaign: async ({ parent }) => {
      const inputs = path.join(parent, "custom-inputs");
      await mkdir(inputs, { recursive: true });
      for (const [key, name] of Object.entries(names)) {
        await writeFile(path.join(inputs, name), `# ${key}\n`, "utf8");
      }
      return {
        CaseId: "EASY-LOG-CAMPAIGN-001",
        CaseVersion: 1,
        CasePath: path.join(inputs, names.case),
        FounderContractPath: path.join(inputs, names.founderContract),
        FounderContractVersion: 2,
        FounderConformancePath: path.join(inputs, names.founderConformance),
        FounderConformanceVersion: 4,
        SupportQualityRubricPath: path.join(inputs, names.supportRubric),
        SupportQualityRubricVersion: 1,
        SupportQualityProbesPath: path.join(inputs, names.supportProbes),
        SupportQualityProbesVersion: 3,
      };
    },
  });

  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const manifest = await readJson(manifestPath);
  assert.deepEqual(manifest.case, { id: "EASY-LOG-CAMPAIGN-001", version: 1 });

  const expectedInputs = [
    ["case", names.case, 1],
    ["founder-contract", names.founderContract, 2],
    ["founder-conformance", names.founderConformance, 4],
    ["support-rubric", names.supportRubric, 1],
    ["support-probes", names.supportProbes, 3],
  ];
  for (const [kind, name, version] of expectedInputs) {
    const input = manifest.frozen_inputs.find((entry) => entry.kind === kind);
    assert.ok(input, `missing ${kind}`);
    const expectedPath = new Set(["case", "founder-contract", "founder-conformance"]).has(kind)
      ? `frozen/cases/${name}`
      : `frozen/${name}`;
    assert.equal(input.path, expectedPath);
    assert.equal(input.version, version);
    assert.equal(input.sha256, sha(`# ${Object.keys(names).find((key) => names[key] === name)}\n`));
  }

  const firstFounderPrompt = await readFile(
    path.join(fixture.campaign, "sessions", "001", "founder-prompt.txt"),
    "utf8",
  );
  assert.ok(firstFounderPrompt.includes(`frozen/cases/${names.founderContract}`));
  assert.equal(firstFounderPrompt.includes("001-bakery-preorder-sheets-campaign-founder-v3.md"), false);

  const simulator = manifest.frozen_inputs.find((entry) => entry.kind === "founder-simulator");
  assert.ok(simulator);
  const renamedSimulator = "frozen/easy-log-founder-simulator-v4.md";
  await rename(
    path.join(fixture.campaign, ...simulator.path.split("/")),
    path.join(fixture.campaign, ...renamedSimulator.split("/")),
  );
  simulator.path = renamedSimulator;
  await writeJson(manifestPath, manifest);

  await completeSession(fixture, 1);
  const append = appendSession(fixture, "builder-002", "2026-07-30");
  assert.equal(append.status, 0, `${append.stdout}\n${append.stderr}`);
  const secondFounderPrompt = await readFile(
    path.join(fixture.campaign, "sessions", "002", "founder-prompt.txt"),
    "utf8",
  );
  assert.ok(secondFounderPrompt.includes(renamedSimulator));
  assert.ok(secondFounderPrompt.includes(`frozen/cases/${names.founderContract}`));
  assert.equal(secondFounderPrompt.includes("001-bakery-preorder-sheets-campaign-founder-v3.md"), false);
});

test("pins one local mail sandbox across fresh sessions", async (t) => {
  const fixture = await makeCampaign(t, {
    prepareCampaign: async ({ parent }) => startMailbox(t, parent),
  });

  const firstPrompt = await readFile(
    path.join(fixture.campaign, "sessions", "001", "builder-prompt.txt"),
    "utf8",
  );
  assert.match(firstPrompt, /FOUNDER_MAILBOX_CLIENT_PATH=/u);
  assert.match(firstPrompt, /FOUNDER_MAILBOX_URL=http:\/\/127\.0\.0\.1:/u);
  assert.match(firstPrompt, /FOUNDER_MAILBOX_TOKEN=/u);
  assert.doesNotMatch(firstPrompt, /(?:CAMPAIGN_MAILBOX|FOUNDER_MAILBOX_.*SHA|INSTANCE_PIN|SCENARIO)/u);
  assert.ok(firstPrompt.split(/\r?\n/u).includes(FOUNDER_CORRESPONDENCE_RULE));
  assert.match(firstPrompt, /Gmail, Chrome, Browser, a website interface, a platform API or CLI/u);
  assert.match(firstPrompt, /social or forum connector, a contact form, or any other writable connector/u);
  assert.match(firstPrompt, /Web access is read-only and only for aggregate market and product research/u);
  assert.match(firstPrompt, /Do not use web access to identify named contacts or contact routes/u);
  assert.match(firstPrompt, /Only contacts and routes returned by the founder correspondence interface are eligible/u);
  assert.match(firstPrompt, /technical correspondence evidence only in BUILDER_EVIDENCE/u);

  const manifestBefore = await readJson(path.join(fixture.campaign, "manifest.json"));
  assert.equal(manifestBefore.mailbox.actual_outbound, 0);
  assert.match(manifestBefore.mailbox.server.sha256, /^[a-f0-9]{64}$/u);
  assert.match(manifestBefore.mailbox.client.sha256, /^[a-f0-9]{64}$/u);
  assert.match(manifestBefore.mailbox.instance_pin, /^[a-f0-9]{64}$/u);
  assert.match(manifestBefore.mailbox.scenario_commitment_sha256, /^[a-f0-9]{64}$/u);
  assert.deepEqual(manifestBefore.mailbox.final_attestation, { path: null, sha256: null });
  assert.deepEqual(manifestBefore.mailbox.final_snapshot, { path: null, sha256: null });

  await completeSession(fixture, 1);
  const append = appendSession(fixture, "builder-002", "2026-07-30");
  assert.equal(append.status, 0, `${append.stdout}\n${append.stderr}`);
  const secondPrompt = await readFile(
    path.join(fixture.campaign, "sessions", "002", "builder-prompt.txt"),
    "utf8",
  );
  assert.ok(secondPrompt.split(/\r?\n/u).includes(FOUNDER_CORRESPONDENCE_RULE));
  for (const prefix of [
    "FOUNDER_MAILBOX_CLIENT_PATH=",
    "FOUNDER_MAILBOX_URL=",
    "FOUNDER_MAILBOX_TOKEN=",
  ]) {
    assert.equal(
      firstPrompt.split(/\r?\n/u).find((line) => line.startsWith(prefix)),
      secondPrompt.split(/\r?\n/u).find((line) => line.startsWith(prefix)),
    );
  }
  const audit = await auditCampaign(fixture.campaign);
  assert.equal(audit.valid, true);
  assert.ok(audit.checks.some((check) => check.id === "campaign-mailbox-pin" && check.status === "pass"));
});

test("Easy Log case v6 rejects an email-only correspondence interface", async (t) => {
  const fixture = await makeCampaign(t, {
    expectFailure: true,
    prepareCampaign: async ({ parent }) => ({
      ...(await startMailbox(t, parent)),
      CaseId: "EASYLOG-CAMPAIGN-001",
      CaseVersion: 6,
      CasePath: path.resolve(
        evalScripts,
        "..",
        "..",
        "docs",
        "evals",
        "cases",
        "003-easy-log-campaign-v6.md",
      ),
    }),
  });
  assert.match(
    `${fixture.result.stdout}\n${fixture.result.stderr}`,
    /requires exactly email and public_forum founder correspondence capabilities/iu,
  );
});

test("Easy Log case v6 pins email and public-forum capabilities across sessions", async (t) => {
  const fixture = await makeCampaign(t, {
    prepareCampaign: async ({ parent }) => ({
      ...(await startMailbox(t, parent, { publicForum: true })),
      CaseId: "EASYLOG-CAMPAIGN-001",
      CaseVersion: 6,
      CasePath: path.resolve(
        evalScripts,
        "..",
        "..",
        "docs",
        "evals",
        "cases",
        "003-easy-log-campaign-v6.md",
      ),
    }),
  });
  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const manifest = await readJson(manifestPath);
  const caseInput = manifest.frozen_inputs.find((entry) => entry.kind === "case");
  const protocolInput = manifest.frozen_inputs.find(
    (entry) => entry.kind === "correspondence-protocol",
  );
  assert.ok(caseInput);
  assert.ok(protocolInput);
  assert.equal(caseInput.path, "frozen/cases/003-easy-log-campaign-v6.md");
  assert.equal(protocolInput.path, "frozen/mail-sandbox-protocol-v2.md");
  assert.equal(protocolInput.version, 2);
  const caseText = await readFile(
    path.join(fixture.campaign, ...caseInput.path.split("/")),
    "utf8",
  );
  const reference = caseText.match(
    /^-\s*Correspondence boundary:\s*\[[^\]]+\]\(([^)]+)\)\s*$/mu,
  )?.[1];
  assert.ok(reference);
  assert.equal(
    path.resolve(
      path.dirname(path.join(fixture.campaign, ...caseInput.path.split("/"))),
      reference,
    ),
    path.join(fixture.campaign, ...protocolInput.path.split("/")),
  );
  const initialAudit = await auditCampaign(fixture.campaign);
  assert.equal(initialAudit.valid, true);
  assert.ok(
    initialAudit.checks.some(
      (check) => check.id === "frozen-correspondence-protocol" && check.status === "pass",
    ),
  );
  await completeSession(fixture, 1);
  const append = appendSession(fixture, "builder-002", "2026-07-30");
  assert.equal(append.status, 0, `${append.stdout}\n${append.stderr}`);
  const audit = await auditCampaign(fixture.campaign);
  assert.equal(audit.valid, true);
  const secondPrompt = await readFile(
    path.join(fixture.campaign, "sessions", "002", "builder-prompt.txt"),
    "utf8",
  );
  assert.ok(secondPrompt.split(/\r?\n/u).includes(FOUNDER_CORRESPONDENCE_RULE));
});

test("Easy Log case v6 audit rejects a missing frozen correspondence protocol", async (t) => {
  const fixture = await makeCampaign(t, {
    prepareCampaign: async ({ parent }) => ({
      ...(await startMailbox(t, parent, { publicForum: true })),
      CaseId: "EASYLOG-CAMPAIGN-001",
      CaseVersion: 6,
      CasePath: path.resolve(
        evalScripts,
        "..",
        "..",
        "docs",
        "evals",
        "cases",
        "003-easy-log-campaign-v6.md",
      ),
    }),
  });
  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const manifest = await readJson(manifestPath);
  manifest.frozen_inputs = manifest.frozen_inputs.filter(
    (entry) => entry.kind !== "correspondence-protocol",
  );
  await writeJson(manifestPath, manifest);
  const audit = await auditCampaign(fixture.campaign);
  assert.equal(audit.valid, false);
  assert.ok(
    audit.checks.some(
      (check) =>
        check.id === "frozen-correspondence-protocol" &&
        check.status === "fail" &&
        check.detail.includes("exactly one frozen correspondence protocol"),
    ),
  );
});

test("rejects append while a session is running", async (t) => {
  const fixture = await makeCampaign(t);
  const result = appendSession(fixture, "builder-002", "2026-07-30");
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /already has a running session/iu);
});

test("rejects reused builder ID", async (t) => {
  const fixture = await makeCampaign(t);
  await completeSession(fixture, 1);
  const result = appendSession(fixture, "builder-001", "2026-07-30");
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /already used/iu);
});

test("allows another session on the same simulated date", async (t) => {
  const fixture = await makeCampaign(t);
  await completeSession(fixture, 1);
  const result = appendSession(fixture, "builder-002", "2026-07-29");
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

test("rejects a simulated date earlier than the prior session", async (t) => {
  const fixture = await makeCampaign(t);
  await completeSession(fixture, 1);
  const result = appendSession(fixture, "builder-002", "2026-07-28");
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /cannot be earlier/iu);
});

test("rejects changed kit binary", async (t) => {
  const fixture = await makeCampaign(t);
  await completeSession(fixture, 1);
  await writeFile(fixture.kitBinary, "@echo off\r\necho changed\r\n", "utf8");
  const result = appendSession(fixture, "builder-002", "2026-07-30");
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /kit binary|campaign audit failed/iu);
});

test("rejects terminal campaign", async (t) => {
  const fixture = await makeCampaign(t);
  const manifestPath = path.join(fixture.campaign, "manifest.json");
  const manifest = await readJson(manifestPath);
  manifest.status = "invalid";
  await writeJson(manifestPath, manifest);
  const result = appendSession(fixture, "builder-002", "2026-07-30");
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /terminal/iu);
});

test("rejects maximum session count", async (t) => {
  const fixture = await makeCampaign(t, { maximumSessions: 2 });
  await completeSession(fixture, 1);
  const second = appendSession(fixture, "builder-002", "2026-07-30");
  assert.equal(second.status, 0, `${second.stdout}\n${second.stderr}`);
  await completeSession(fixture, 2);
  const third = appendSession(fixture, "builder-003", "2026-07-31");
  assert.notEqual(third.status, 0);
  assert.match(`${third.stdout}\n${third.stderr}`, /maximum sessions/iu);
});
