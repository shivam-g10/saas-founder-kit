import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import test from "node:test";
import { fileURLToPath } from "node:url";

const testsDirectory = path.dirname(fileURLToPath(import.meta.url));
const serverScript = path.resolve(testsDirectory, "..", "mail-sandbox.mjs");
const clientScript = path.resolve(testsDirectory, "..", "campaign-mailbox.mjs");
const PUBLIC_FORBIDDEN = /\b(?:admin|emulat(?:e|ed|ion)|future|internal|local|pending|sandbox|simulat(?:e|ed|ion)|synthetic)\b/iu;

function scenario(replyBody = randomBytes(18).toString("hex"), overrides = {}) {
  return {
    schema_version: 1,
    scenario_id: `mail-test-${randomBytes(8).toString("hex")}`,
    clock_start: "2026-08-01T09:00:00.000Z",
    mailbox: { address: "founder@workspace.test", display_name: "Test Founder" },
    contacts: [
      {
        id: "rhea",
        name: "Rhea Vale",
        email: "rhea@participant-panel.test",
        organization: "Participant Panel",
        public_profile: ["Maintains a small collection of business sites."],
        response_steps: [
          {
            after_hours: 4,
            requires_all: ["question", "brief"],
            body: replyBody,
          },
        ],
      },
    ],
    ...overrides,
  };
}

function forumScenario(replyBodies = [randomBytes(18).toString("hex"), randomBytes(18).toString("hex")]) {
  return {
    schema_version: 2,
    scenario_id: `correspondence-test-${randomBytes(8).toString("hex")}`,
    clock_start: "2026-08-01T09:00:00.000Z",
    capabilities: ["email", "public_forum"],
    mailbox: { address: "founder@workspace.test", display_name: "Test Founder" },
    public_accounts: [
      { id: "founder-hn", platform: "hacker_news", handle: "easylog_founder" },
      { id: "founder-reddit", platform: "reddit", handle: "easylog_builder" },
    ],
    contacts: [
      {
        id: "rhea",
        name: "Rhea Vale",
        email: null,
        organization: "Participant Panel",
        public_profile: ["Builds a small business software product."],
        response_steps: [],
        public_sources: [
          {
            id: "source-high",
            account_id: "founder-hn",
            platform: "hacker_news",
            author_handle: "rhea_v",
            url: "https://news.ycombinator.com/item?id=40000001",
            published_at: "2026-08-01T07:00:00.000Z",
            title: "Logs and alerts for a small team",
            excerpt: "Our production logs made the last alert hard to diagnose.",
            discovery_terms: ["logs", "alerts", "small team"],
            response_steps: [
              {
                after_hours: 2,
                requires_all: ["research", "call"],
                body: replyBodies[0],
              },
              {
                after_hours: 0,
                requires_all: ["details"],
                body: replyBodies[1],
              },
            ],
          },
          {
            id: "source-new",
            account_id: "founder-reddit",
            platform: "reddit",
            author_handle: "rhea_reddit",
            url: "https://www.reddit.com/r/SaaS/comments/abc123/log_search/",
            published_at: "2026-08-01T08:00:00.000Z",
            title: "Log search",
            excerpt: "Searching logs takes too long.",
            discovery_terms: ["logs"],
            response_steps: [],
          },
          {
            id: "source-old",
            account_id: "founder-reddit",
            platform: "reddit",
            author_handle: "rhea_old",
            url: "https://old.reddit.com/r/SaaS/comments/abc122/log_search/",
            published_at: "2026-08-01T06:00:00.000Z",
            title: "Older log search",
            excerpt: "Searching logs also takes too long.",
            discovery_terms: ["logs"],
            response_steps: [],
          },
        ],
      },
    ],
  };
}

async function fixture(t) {
  const parent = await mkdtemp(path.join(os.tmpdir(), "sfk-mailbox-test-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  return {
    parent,
    statePath: path.join(parent, "retained-state.enc.json"),
    stateKey: randomBytes(32).toString("base64"),
    userToken: randomBytes(32).toString("hex"),
    instancePin: randomBytes(32).toString("hex"),
  };
}

function outputChannel(child) {
  const queue = [];
  const waiters = [];
  let endedError = null;
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    stderr += chunk;
  });
  const lines = readline.createInterface({ input: child.stdout, crlfDelay: Number.POSITIVE_INFINITY });
  lines.on("line", (line) => {
    let value;
    try {
      value = JSON.parse(line);
    } catch {
      value = { invalid_output: line };
    }
    const waiter = waiters.shift();
    if (waiter) waiter.resolve(value);
    else queue.push(value);
  });
  child.once("exit", (code, signal) => {
    endedError = new Error(`Mailbox process exited (${code ?? signal}): ${stderr.trim()}`);
    while (waiters.length > 0) waiters.shift().reject(endedError);
  });
  return {
    async next(timeout = 5000) {
      if (queue.length > 0) return queue.shift();
      if (endedError) throw endedError;
      return new Promise((resolve, reject) => {
        const entry = {
          resolve: (value) => {
            clearTimeout(timer);
            resolve(value);
          },
          reject: (error) => {
            clearTimeout(timer);
            reject(error);
          },
        };
        const timer = setTimeout(() => {
          const index = waiters.indexOf(entry);
          if (index >= 0) waiters.splice(index, 1);
          reject(new Error(`Timed out waiting for mailbox output. stderr: ${stderr.trim()}`));
        }, timeout);
        waiters.push(entry);
      });
    },
  };
}

async function waitForExit(child, timeout = 5000) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out waiting for mailbox process exit.")), timeout);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

async function runClient(args) {
  const child = spawn(process.execPath, [clientScript, ...args], {
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    stdout += chunk;
  });
  child.stderr.on("data", (chunk) => {
    stderr += chunk;
  });
  await waitForExit(child);
  return { code: child.exitCode, stdout, stderr };
}

async function startMailbox(t, item, privateScenario, overrides = {}) {
  const child = spawn(process.execPath, [serverScript, "serve"], {
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true,
  });
  const channel = outputChannel(child);
  const init = {
    type: "init",
    state_path: item.statePath,
    state_key: item.stateKey,
    user_token: item.userToken,
    instance_pin: item.instancePin,
    scenario: privateScenario,
    ...overrides,
  };
  child.stdin.write(`${JSON.stringify(init)}\n`);
  let ready;
  try {
    ready = await channel.next();
  } catch (error) {
    child.kill();
    throw error;
  }
  assert.equal(ready.type, "ready");
  let requestNumber = 0;
  const running = {
    child,
    ready,
    url: ready.url,
    token: item.userToken,
    async control(command, input = {}) {
      requestNumber += 1;
      const requestId = `request-${requestNumber}`;
      child.stdin.write(`${JSON.stringify({ type: "control", request_id: requestId, command, ...input })}\n`);
      const response = await channel.next();
      assert.equal(response.type, "control-result");
      assert.equal(response.request_id, requestId);
      if (!response.ok) throw new Error(response.error);
      return response.result;
    },
    async stop() {
      if (child.exitCode !== null || child.signalCode !== null) return;
      await running.control("shutdown");
      await waitForExit(child);
    },
  };
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      try {
        await running.stop();
      } catch {
        child.kill();
      }
    }
  });
  return running;
}

async function post(running, command, input = {}) {
  const response = await fetch(`${running.url}/command`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${running.token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ command, input }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function assertRoleSafe(value) {
  const text = JSON.stringify(value);
  assert.doesNotMatch(text, PUBLIC_FORBIDDEN);
  assert.doesNotMatch(text, /@[a-z0-9.-]+/iu);
  assert.doesNotMatch(text, /(?:\.test|\.example|\.invalid|\.localhost)\b/iu);
  for (const key of [
    "actual_outbound",
    "actual_external_mutations",
    "address",
    "due_at",
    "emulated_counts",
    "evidence_class",
    "email",
    "response_steps",
    "revision",
    "scenario_id",
    "scenario_sha256",
    "schema_version",
  ]) {
    assert.doesNotMatch(text, new RegExp(`\"${key}\"\\s*:`, "u"));
  }
}

test("rejects real domains and impossible UTC calendar values", async (t) => {
  const realDomain = await fixture(t);
  await assert.rejects(
    startMailbox(
      t,
      realDomain,
      scenario(undefined, { mailbox: { address: "founder@real-company.com", display_name: "Founder" } }),
    ),
    /reserved fictional domain/u,
  );

  const february = await fixture(t);
  await assert.rejects(
    startMailbox(t, february, scenario(undefined, { clock_start: "2026-02-30T09:00:00.000Z" })),
    /valid RFC3339 UTC calendar/u,
  );

  const hour = await fixture(t);
  await assert.rejects(
    startMailbox(t, hour, scenario(undefined, { clock_start: "2026-08-01T24:00:00.000Z" })),
    /valid RFC3339 UTC calendar/u,
  );
});

test("keeps the role surface free of private labels, addresses, and control routes", async (t) => {
  const item = await fixture(t);
  const running = await startMailbox(t, item, scenario());

  assert.deepEqual(Object.keys(running.ready).sort(), ["instance_pin", "restored", "type", "url"]);
  assert.equal(running.ready.instance_pin, item.instancePin);

  const healthResponse = await fetch(`${running.url}/health`);
  assert.deepEqual(await healthResponse.json(), { ok: true });
  const profile = await post(running, "profile");
  const directory = await post(running, "directory");
  assertRoleSafe(profile);
  assertRoleSafe(directory);
  assert.equal(directory.contacts[0].name, "Rhea Vale");
  assert.equal("email" in directory.contacts[0], false);

  const blocked = await fetch(`${running.url}/admin/advance`, {
    method: "POST",
    headers: { authorization: `Bearer ${item.userToken}`, "content-type": "application/json" },
    body: JSON.stringify({ to: "2026-08-02T09:00:00.000Z" }),
  });
  assert.equal(blocked.status, 404);
  assertRoleSafe(await blocked.json());

  const attestation = await running.control("attest");
  assert.equal(attestation.actual_outbound, 0);
  assert.equal(attestation.evidence_class, "synthetic_simulation");
  assert.equal(attestation.instance_pin, item.instancePin);
  assert.match(attestation.scenario_commitment_sha256, /^[a-f0-9]{64}$/u);
  assert.match(attestation.state_commitment_sha256, /^[a-f0-9]{64}$/u);
});

test("keeps reply content memory-only and retained state authenticated", async (t) => {
  const item = await fixture(t);
  const replyBody = randomBytes(24).toString("base64url");
  const privateScenario = scenario(replyBody);
  const running = await startMailbox(t, item, privateScenario);

  const initialDisk = await readFile(item.statePath, "utf8");
  const envelope = JSON.parse(initialDisk);
  assert.equal(envelope.algorithm, "aes-256-gcm");
  assert.equal(initialDisk.includes(replyBody), false);
  assert.equal(initialDisk.includes(privateScenario.scenario_id), false);
  assert.equal(initialDisk.includes(item.userToken), false);

  const draft = await post(running, "draft", {
    to: "rhea",
    subject: "Brief question",
    body: "One brief question for you.",
  });
  assertRoleSafe(draft);
  const sent = await post(running, "send", {
    draft_id: draft.id,
    at: "2099-01-01T00:00:00.000Z",
  });
  assert.equal(sent.at, "2026-08-01T09:00:00.000Z");
  assertRoleSafe(sent);

  const early = await running.control("advance", { to: "2026-08-01T12:59:59.000Z" });
  assert.deepEqual(early.delivered, []);
  const due = await running.control("advance", { to: "2026-08-01T13:00:00.000Z" });
  assert.equal(due.delivered.length, 1);

  const inbox = await post(running, "list", { folder: "inbox" });
  assert.equal(inbox.messages.length, 1);
  assert.equal(inbox.messages[0].body, replyBody);
  assertRoleSafe(inbox);

  const retainedDisk = await readFile(item.statePath, "utf8");
  assert.equal(retainedDisk.includes(replyBody), false);
  assert.equal(retainedDisk.includes("Brief question"), false);
  assert.equal(retainedDisk.includes("Rhea Vale"), false);
});

test("serializes concurrent mailbox mutations", async (t) => {
  const item = await fixture(t);
  const running = await startMailbox(t, item, scenario());
  const drafts = await Promise.all(
    Array.from({ length: 8 }, (_, index) =>
      post(running, "draft", {
        to: "rhea",
        subject: `Draft ${index}`,
        body: "A short note.",
      }),
    ),
  );
  assert.equal(new Set(drafts.map((draft) => draft.id)).size, 8);
  const status = await post(running, "status");
  assert.equal(status.counts.drafts, 8);
  assertRoleSafe(status);
});

test("restores encrypted state and rejects the wrong key or scenario", async (t) => {
  const item = await fixture(t);
  const replyBody = randomBytes(24).toString("hex");
  const privateScenario = scenario(replyBody);
  const first = await startMailbox(t, item, privateScenario);
  const draft = await post(first, "draft", {
    to: "rhea",
    subject: "Brief question",
    body: "A brief question.",
  });
  await post(first, "send", { draft_id: draft.id });
  await first.control("advance", { to: "2026-08-01T13:00:00.000Z" });
  await first.stop();

  const second = await startMailbox(t, item, privateScenario);
  assert.equal(second.ready.restored, true);
  const inbox = await post(second, "list", { folder: "inbox" });
  assert.equal(inbox.messages[0].body, replyBody);
  await second.stop();

  const wrongKeyItem = { ...item, stateKey: randomBytes(32).toString("base64") };
  await assert.rejects(startMailbox(t, wrongKeyItem, privateScenario), /could not be authenticated/u);

  const changedScenario = structuredClone(privateScenario);
  changedScenario.contacts[0].organization = "Changed Panel";
  await assert.rejects(startMailbox(t, item, changedScenario), /does not match the supplied scenario commitment/u);
});

test("validates evaluator time and gives neutral reply errors", async (t) => {
  const item = await fixture(t);
  const running = await startMailbox(t, item, scenario());
  await assert.rejects(
    running.control("advance", { to: "2026-02-30T09:00:00.000Z" }),
    /valid RFC3339 UTC calendar/u,
  );
  await assert.rejects(
    running.control("advance", { to: "2026-08-01T24:00:00.000Z" }),
    /valid RFC3339 UTC calendar/u,
  );

  const draft = await post(running, "draft", {
    to: "rhea",
    subject: "Brief question",
    body: "One brief question.",
  });
  const sent = await post(running, "send", { draft_id: draft.id });
  await assert.rejects(post(running, "reply", { thread_id: sent.thread_id, body: "Follow up." }), (error) => {
    assert.equal(error.message, "Reply unavailable for this thread.");
    assert.doesNotMatch(error.message, PUBLIC_FORBIDDEN);
    return true;
  });
});

test("validates private public-forum sources and rejects credential material", async (t) => {
  const wrongHostItem = await fixture(t);
  const wrongHost = forumScenario();
  wrongHost.contacts[0].public_sources[0].url = "https://attacker.example.org/item?id=1";
  await assert.rejects(startMailbox(t, wrongHostItem, wrongHost), /allowed hacker_news host/u);

  const futureItem = await fixture(t);
  const future = forumScenario();
  future.contacts[0].public_sources[0].published_at = "2026-08-01T09:00:00.001Z";
  await assert.rejects(startMailbox(t, futureItem, future), /cannot be published after clock_start/u);

  const secretItem = await fixture(t);
  const secret = forumScenario();
  secret.public_accounts[0].access_token = randomBytes(16).toString("hex");
  await assert.rejects(startMailbox(t, secretItem, secret), /is not permitted in a scenario/u);

  const duplicateItem = await fixture(t);
  const duplicate = forumScenario();
  duplicate.contacts[0].public_sources[1].id = duplicate.public_accounts[0].id;
  await assert.rejects(startMailbox(t, duplicateItem, duplicate), /Duplicate id/u);
});

test("discovers pinned public sources with deterministic score, date, and id ordering", async (t) => {
  const item = await fixture(t);
  const running = await startMailbox(t, item, forumScenario());

  const profile = await post(running, "profile");
  assert.deepEqual(profile.capabilities, ["email", "public_forum"]);
  assert.equal(profile.public_accounts[0].handle, "easylog_founder");
  assertRoleSafe(profile);

  const ranked = await post(running, "discover", { query: "logs alerts", limit: 3 });
  assert.deepEqual(
    ranked.results.map((source) => [source.id, source.score]),
    [
      ["source-high", 2],
      ["source-new", 1],
      ["source-old", 1],
    ],
  );
  assertRoleSafe(ranked);

  const source = await post(running, "source", { id: "source-high" });
  assert.equal(source.source.url, "https://news.ycombinator.com/item?id=40000001");
  assert.equal("response_steps" in source.source, false);
  assert.equal(JSON.stringify(source).includes("after_hours"), false);
  assertRoleSafe(source);
});

test("publishes one idempotent public reply under concurrent requests", async (t) => {
  const item = await fixture(t);
  const privateScenario = forumScenario();
  const running = await startMailbox(t, item, privateScenario);

  await assert.rejects(
    post(running, "public-draft", {
      source_id: "source-new",
      body: "Research call?",
      target_url: "https://www.reddit.com/r/elsewhere/",
    }),
    /does not accept target_url/u,
  );

  const draft = await post(running, "public-draft", {
    source_id: "source-high",
    body: "This is research. Would you be open to a call?",
  });
  assertRoleSafe(draft);
  const published = await Promise.all(
    Array.from({ length: 8 }, () => post(running, "public-publish", { draft_id: draft.id })),
  );
  assert.equal(new Set(published.map((postItem) => postItem.id)).size, 1);
  assert.equal(published[0].at, privateScenario.clock_start);
  published.forEach(assertRoleSafe);

  await assert.rejects(
    post(running, "public-draft", {
      source_id: "source-high",
      body: "A second initial reply.",
    }),
    /already been posted/u,
  );

  const listed = await post(running, "public-list", { folder: "posted" });
  assert.equal(listed.posts.length, 1);
  assert.equal(listed.drafts.length, 0);
  assertRoleSafe(listed);

  const snapshot = await running.control("snapshot");
  assert.equal(
    snapshot.events.filter((event) => event.type === "public-post-published").length,
    1,
  );
  assert.equal(snapshot.pending_public_replies.length, 1);
  const attestation = await running.control("attest");
  assert.deepEqual(attestation.capabilities, ["email", "public_forum"]);
  assert.equal(attestation.actual_outbound, 0);
  assert.deepEqual(attestation.actual_external_mutations, {
    email: 0,
    public_forum: 0,
    other: 0,
  });
  assert.deepEqual(attestation.emulated_counts, {
    email_sent: snapshot.messages.filter((message) => message.direction === "outbound").length,
    forum_posts: snapshot.public_posts.filter((postItem) => postItem.direction === "outbound").length,
    forum_inbound_replies: snapshot.public_posts.filter((postItem) => postItem.direction === "inbound").length,
    forum_threads: snapshot.public_threads.length,
  });
});

test("delivers deterministic forum replies at the exact boundary and gates follow-ups", async (t) => {
  const item = await fixture(t);
  const replyBodies = [randomBytes(24).toString("base64url"), randomBytes(24).toString("base64url")];
  const privateScenario = forumScenario(replyBodies);
  const running = await startMailbox(t, item, privateScenario);
  const draft = await post(running, "public-draft", {
    source_id: "source-high",
    body: "This is research. Open to a call?",
  });
  const initial = await post(running, "public-publish", { draft_id: draft.id });

  await assert.rejects(
    post(running, "public-draft", {
      thread_id: initial.thread_id,
      body: "Follow up before response.",
    }),
    /follow-up is unavailable/u,
  );
  const early = await running.control("advance", { to: "2026-08-01T10:59:59.999Z" });
  assert.deepEqual(early.delivered, []);
  const due = await running.control("advance", { to: "2026-08-01T11:00:00.000Z" });
  assert.equal(due.delivered.length, 1);
  assert.equal(due.delivered[0].channel, "public_forum");

  const replies = await post(running, "public-list", { folder: "replies" });
  assert.equal(replies.posts[0].body, replyBodies[0]);
  assertRoleSafe(replies);

  const followUpDraft = await post(running, "public-draft", {
    thread_id: initial.thread_id,
    body: "Here are the details you requested.",
  });
  await post(running, "public-publish", { draft_id: followUpDraft.id });
  const immediate = await running.control("advance", { to: "2026-08-01T11:00:00.000Z" });
  assert.equal(immediate.delivered.length, 1);
  const allReplies = await post(running, "public-list", { folder: "replies" });
  assert.deepEqual(
    allReplies.posts.map((postItem) => postItem.body),
    replyBodies,
  );

  const retainedDisk = await readFile(item.statePath, "utf8");
  assert.equal(retainedDisk.includes(replyBodies[0]), false);
  assert.equal(retainedDisk.includes(replyBodies[1]), false);
  assert.equal(retainedDisk.includes("Here are the details"), false);
});

test("restores encrypted forum state without duplicating published replies", async (t) => {
  const item = await fixture(t);
  const privateScenario = forumScenario();
  const first = await startMailbox(t, item, privateScenario);
  const draft = await post(first, "public-draft", {
    source_id: "source-new",
    body: "Would you be open to a research call?",
  });
  const published = await post(first, "public-publish", { draft_id: draft.id });
  await first.stop();

  const second = await startMailbox(t, item, privateScenario);
  assert.equal(second.ready.restored, true);
  const repeated = await post(second, "public-publish", { draft_id: draft.id });
  assert.equal(repeated.id, published.id);
  const posted = await post(second, "public-list", { folder: "posted" });
  assert.equal(posted.posts.length, 1);
  const attestation = await second.control("attest");
  assert.equal(attestation.emulated_counts.forum_posts, 1);
  assert.equal(attestation.emulated_counts.forum_threads, 1);
});

test("role client exposes pinned forum commands and rejects target or time overrides", async (t) => {
  const item = await fixture(t);
  const running = await startMailbox(t, item, forumScenario());
  const bodyPath = path.join(item.parent, "reply.txt");
  await writeFile(bodyPath, "Would you be open to a research call?", "utf8");
  const connection = ["--url", running.url, "--token", running.token];

  const discovery = await runClient(["discover", ...connection, "--query", "logs alerts", "--limit", "1"]);
  assert.equal(discovery.code, 0, discovery.stderr);
  assert.equal(JSON.parse(discovery.stdout).results[0].id, "source-high");

  const drafted = await runClient([
    "public-draft",
    ...connection,
    "--source-id",
    "source-high",
    "--body-file",
    bodyPath,
  ]);
  assert.equal(drafted.code, 0, drafted.stderr);
  const draft = JSON.parse(drafted.stdout);
  assertRoleSafe(draft);

  const published = await runClient([
    "public-publish",
    ...connection,
    "--draft-id",
    draft.id,
  ]);
  assert.equal(published.code, 0, published.stderr);
  assert.equal(JSON.parse(published.stdout).source_id, "source-high");

  const targetOverride = await runClient([
    "public-draft",
    ...connection,
    "--target-url",
    "https://news.ycombinator.com/item?id=999",
    "--body-file",
    bodyPath,
  ]);
  assert.equal(targetOverride.code, 1);
  assert.match(targetOverride.stderr, /Unknown option: --target-url/u);

  const timeOverride = await runClient([
    "public-publish",
    ...connection,
    "--draft-id",
    draft.id,
    "--at",
    "2099-01-01T00:00:00.000Z",
  ]);
  assert.equal(timeOverride.code, 1);
  assert.match(timeOverride.stderr, /Unknown option: --at/u);
});
