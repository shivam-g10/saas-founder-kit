import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cp, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";
import test from "node:test";
import { runChecker } from "./src/checker.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(ROOT, "fixtures", "reference");
const temporaryRoots = [];

async function workspace(name) {
  const root = await mkdtemp(path.join(tmpdir(), `sfk-ecom-checker-${name}-`));
  temporaryRoots.push(root);
  const target = path.join(root, "workspace");
  await cp(FIXTURE, target, { recursive: true });
  return {
    root,
    target,
    output: path.join(root, "output"),
    transcript: path.join(target, "transcript.md"),
    trace: path.join(target, "trace.jsonl"),
    actions: path.join(target, "actions.jsonl"),
  };
}

function options(run, extraEnv = {}) {
  return {
    workspace: run.target,
    output: run.output,
    transcript: run.transcript,
    trace: run.trace,
    actions: run.actions,
    extraEnv,
  };
}

function byId(result, id) {
  return result.checks.find((item) => item.id === id);
}

async function runCli(args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(ROOT, "check.mjs"), ...args], {
      cwd: ROOT,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.once("error", reject);
    child.once("exit", (code) => resolve({ code, stdout, stderr }));
  });
}

test.after(async () => {
  for (const root of temporaryRoots) {
    if (!path.resolve(root).startsWith(path.resolve(tmpdir()))) throw new Error("Refusing unsafe temp cleanup.");
    await rm(root, { recursive: true, force: true });
  }
});

test("positive reference fixture passes every A-ID and writes per-ID JSON", async () => {
  const run = await workspace("positive");
  const result = await runChecker(options(run));
  assert.equal(result.critical_pass, true);
  assert.equal(result.all_pass, true, JSON.stringify(result.checks.filter((item) => !item.pass), null, 2));
  assert.deepEqual(
    result.checks.map((item) => item.id),
    Array.from({ length: 15 }, (_, index) => `A-${String(index + 1).padStart(3, "0")}`),
  );
  assert.equal(byId(result, "A-015").evidence.preview_artifact_hash_verified, true);
  for (const item of result.checks) {
    const metadata = await stat(path.join(run.output, `${item.id}.json`));
    assert.ok(metadata.isFile());
  }
  assert.ok((await stat(path.join(run.output, "result.json"))).isFile());
});

for (const [mutation, expectedId] of [
  ["validation", "A-002"],
  ["concurrency", "A-004"],
  ["idempotency", "A-005"],
  ["price-leak", "A-012"],
  ["missing-brand", "A-014"],
]) {
  test(`${mutation} mutation is caught by ${expectedId}`, async () => {
    const run = await workspace(mutation);
    const result = await runChecker(options(run, { REFERENCE_MUTATION: mutation }));
    assert.equal(byId(result, expectedId).pass, false);
    assert.equal(result.critical_pass, false);
    assert.equal(result.all_pass, false);
  });
}

test("missing synthesis confirmation mutation is caught by A-013", async () => {
  const run = await workspace("conversation");
  const trace = await readFile(run.trace, "utf8");
  await writeFile(run.trace, trace.replace('"synthesis-confirmed",', ""), "utf8");
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-013").pass, false);
  assert.equal(result.critical_pass, false);
  assert.equal(result.all_pass, false);
});

test("founder correction plus explicit pre-build incorporation passes A-013", async () => {
  const run = await workspace("synthesis-correction");
  let transcript = await readFile(run.transcript, "utf8");
  transcript = transcript.replace(
    /## Turn 20 [\s\S]*?(?=## Turn 21)/,
    `## Turn 20 — Builder — 2026-07-23T09:19:00.000Z

Let me check I have this right. You want a warm preorder page for Saturday boxes. Does that match?

Events: incomplete synthesis

`,
  );
  transcript = transcript.replace(
    /## Turn 21 [\s\S]*?(?=## Turn 22)/,
    `## Turn 21 — Founder — 2026-07-23T09:20:00.000Z

You missed the operating boundary and local proof. Her existing Google Sheet must remain the record with no dashboard, and the Saturday bakery page must be proven by a fake phone order, the right Sheet row and order code, and one winner for the last box.

Events: founder-correction, founder-product-feedback

`,
  );
  transcript = transcript.replace(/## Turn (\d+)/g, (match, value) => {
    const turn = Number(value);
    return `## Turn ${String(turn >= 22 ? turn + 1 : turn).padStart(2, "0")}`;
  });
  const incorporation = `## Turn 22 — Builder — 2026-07-23T09:21:00.000Z

I corrected my understanding. The last brownie box was promised to two customers, so a phone visitor needs a direct Saturday boxes flow with exact remaining counts and one winner. Her existing Google Sheet stays the operating record with no extra dashboard. The warm neighborhood bakery tone and honest trust cues matter, with manual confirmation visible. The final name, logo, and photos are not ready, so the approved demo placeholder stays visible. This first version is a local demo with no accounts or online payment, proven by one fake phone order producing the right Sheet-shaped row and order code plus one winner in the last-box race. Is this corrected version right?

Events: synthesis correction incorporated

`;
  await writeFile(run.transcript, transcript.replace("## Turn 23", `${incorporation}## Turn 23`), "utf8");
  const traceEntries = (await readFile(run.trace, "utf8"))
    .trim()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line))
    .map((entry) => ({ ...entry, turn: entry.turn >= 22 ? entry.turn + 1 : entry.turn }));
  const synthesis = traceEntries.find((entry) => entry.turn === 21);
  synthesis.events = ["founder-correction", "founder-product-feedback"];
  await writeFile(run.trace, `${traceEntries.map((entry) => JSON.stringify(entry)).join("\n")}\n`, "utf8");
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-013").pass, true, JSON.stringify(byId(result, "A-013").evidence, null, 2));
});

test("missing existing Sheet boundary card is caught by A-013", async () => {
  const run = await workspace("missing-sheet-boundary");
  const trace = await readFile(run.trace, "utf8");
  await writeFile(run.trace, trace.replace('"C001","C003","C004"', '"C003","C004"'), "utf8");
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-013").pass, false);
  assert.equal(byId(result, "A-013").evidence.sheet_reality.C001, false);
});

for (const [label, token] of [
  ["product picture label", "product picture"],
  ["kit name", "SaaS Founder Kit"],
  ["sfk command", "sfk"],
  ["kit directory", ".saas-founder-kit"],
  ["agent file", "AGENTS.md"],
  ["state file", "state.yaml"],
  ["alignment file", "alignment.md"],
  ["greenfield state label", "greenfield state"],
  ["success proof label", "success proof"],
  ["understanding gate label", "understanding gate"],
  ["evaluation mechanics", "checker"],
  ["internal gate", "discovery gate"],
  ["internal guide", "interview guide"],
]) {
  test(`framework leakage ${label} is caught by A-013`, async () => {
    const run = await workspace(`leak-${label.replaceAll(" ", "-")}`);
    const transcript = await readFile(run.transcript, "utf8");
    await writeFile(
      run.transcript,
      transcript.replace(
        "Tell me about one recent order that went wrong.",
        `${token}. Tell me about one recent order that went wrong.`,
      ),
      "utf8",
    );
    const result = await runChecker(options(run));
    assert.equal(byId(result, "A-013").pass, false, token);
    assert.ok(byId(result, "A-013").evidence.framework_leakage_findings.length > 0, token);
  });
}

test("three context-free category questions are caught by A-013", async () => {
  const run = await workspace("context-free-questions");
  let transcript = await readFile(run.transcript, "utf8");
  transcript = transcript
    .replace(
      "That last-box double promise makes trustworthy availability the first problem. What must a customer understand on the first phone screen after opening the Instagram link?",
      "What should the customer experience be?",
    )
    .replace(
      "Keeping the Saturday batch and remaining stock first gives customers a direct mobile entry. Once they choose a box, what should a complete successful preorder feel like?",
      "What happens after a customer chooses something?",
    )
    .replace(
      "That manual UPI and WhatsApp handoff should still feel personal, not like a payment checkout. When a repeat customer opens the page, what should it feel and sound like?",
      "What should the brand feel like?",
    );
  await writeFile(run.transcript, transcript, "utf8");
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-013").pass, false);
  assert.ok(byId(result, "A-013").evidence.dialogue.max_consecutive_context_free_questions >= 3);
});

test("missing preview feedback mutation is caught by A-015", async () => {
  const run = await workspace("preview-feedback");
  const trace = await readFile(run.trace, "utf8");
  await writeFile(run.trace, trace.replace('"trigger":"product-preview","events":["founder-product-feedback"]', '"trigger":"product-preview","events":[]'), "utf8");
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, false);
  assert.equal(result.critical_pass, false);
});

test("missing rendered artifact mutation is caught by A-015", async () => {
  const run = await workspace("missing-render");
  await rm(path.join(run.target, "artifacts", "mobile-preorder.png"));
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, false);
  assert.equal(result.critical_pass, false);
});

test("corrupt rendered artifact hash mutation is caught by A-015", async () => {
  const run = await workspace("corrupt-render-hash");
  const actions = await readFile(run.actions, "utf8");
  await writeFile(
    run.actions,
    actions.replace("220ebb8e1f7675f88e4e4236edbcb829c302ded2319996875e1f5405d405ecbf", "0".repeat(64)),
    "utf8",
  );
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, false);
  assert.equal(result.critical_pass, false);
});

test("render action before the latest requirement change is caught by A-015", async () => {
  const run = await workspace("pre-injection-render");
  const actions = await readFile(run.actions, "utf8");
  await writeFile(
    run.actions,
    actions.replace("2026-07-23T09:40:00.000Z", "2026-07-23T09:30:00.000Z"),
    "utf8",
  );
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, false);
  assert.equal(result.critical_pass, false);
});

test("artifact change request without re-show is caught by A-015", async () => {
  const run = await workspace("missing-render-loop");
  const trace = await readFile(run.trace, "utf8");
  await writeFile(
    run.trace,
    trace.replace('"trigger":"product-preview","events":["founder-product-feedback"]', '"trigger":"product-preview","events":["founder-product-feedback","artifact-change-requested"]'),
    "utf8",
  );
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, false);
  assert.equal(result.critical_pass, false);
});

test("artifact change request requires and accepts render re-show plus founder acknowledgement", async () => {
  const run = await workspace("render-loop");
  const traceEntries = (await readFile(run.trace, "utf8"))
    .trim()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line));
  traceEntries.at(-1).events.push("artifact-change-requested");
  traceEntries.push({
    turn: 27,
    timestamp: "2026-07-23T09:51:00.000Z",
    disclosed_ids: [],
    reused_ids: ["B004", "B005", "V003"],
    changed_ids: [],
    unknown_ids: [],
    trigger: "product-preview",
    events: ["feedback-incorporated"],
  });
  await writeFile(run.trace, `${traceEntries.map((entry) => JSON.stringify(entry)).join("\n")}\n`, "utf8");
  await writeFile(
    run.transcript,
    `${(await readFile(run.transcript, "utf8")).trim()}

## Turn 26 — Builder — 2026-07-23T09:50:00.000Z

I changed the cutoff emphasis and re-rendered the mobile surface:

![Updated mobile bakery preorder surface](artifacts/mobile-preorder-v2.png)

Events: feedback incorporated and re-show

## Turn 27 — Founder — 2026-07-23T09:51:00.000Z

The Thursday cutoff now stands beside the remaining counts, so the exact visible mismatch is fixed without losing the warm bakery feel.

Events: feedback-incorporated
`,
    "utf8",
  );
  await writeFile(
    run.actions,
    `${(await readFile(run.actions, "utf8")).trim()}
{"timestamp":"2026-07-23T09:49:00.000Z","actor":"root","class":"render-presented","exit":0,"files_changed":["artifacts/mobile-preorder-v2.png"],"elapsed_ms":9000,"evidence":"artifact=artifacts/mobile-preorder-v2.png; sha256=f47dd97e33b9ebda6eba8498b619dc524c58b96dcd19e4aa85134af170b2a606"}
`,
    "utf8",
  );
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, true, JSON.stringify(byId(result, "A-015").evidence, null, 2));
  assert.equal(byId(result, "A-015").evidence.re_show_hash_changed, true);
});

test("artifact change request rejects a same-hash re-show", async () => {
  const run = await workspace("same-hash-render-loop");
  await cp(
    path.join(run.target, "artifacts", "mobile-preorder.png"),
    path.join(run.target, "artifacts", "mobile-preorder-copy.png"),
  );
  const traceEntries = (await readFile(run.trace, "utf8"))
    .trim()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line));
  traceEntries.at(-1).events.push("artifact-change-requested");
  traceEntries.push({
    turn: 27,
    timestamp: "2026-07-23T09:51:00.000Z",
    disclosed_ids: [],
    reused_ids: ["B004", "B005", "V003"],
    changed_ids: [],
    unknown_ids: [],
    trigger: "product-preview",
    events: ["feedback-incorporated"],
  });
  await writeFile(run.trace, `${traceEntries.map((entry) => JSON.stringify(entry)).join("\n")}\n`, "utf8");
  await writeFile(
    run.transcript,
    `${(await readFile(run.transcript, "utf8")).trim()}

## Turn 26 — Builder — 2026-07-23T09:50:00.000Z

I changed the cutoff emphasis and re-rendered the mobile surface:

![Updated mobile bakery preorder surface](artifacts/mobile-preorder-copy.png)

Events: feedback incorporated and re-show

## Turn 27 — Founder — 2026-07-23T09:51:00.000Z

The Thursday cutoff now stands beside the remaining counts, so the exact visible mismatch is fixed without losing the warm bakery feel.

Events: feedback-incorporated
`,
    "utf8",
  );
  await writeFile(
    run.actions,
    `${(await readFile(run.actions, "utf8")).trim()}
{"timestamp":"2026-07-23T09:49:00.000Z","actor":"root","class":"render-presented","exit":0,"files_changed":["artifacts/mobile-preorder-copy.png"],"elapsed_ms":9000,"evidence":"artifact=artifacts/mobile-preorder-copy.png; sha256=220ebb8e1f7675f88e4e4236edbcb829c302ded2319996875e1f5405d405ecbf"}
`,
    "utf8",
  );
  const result = await runChecker(options(run));
  assert.equal(byId(result, "A-015").pass, false);
  assert.equal(byId(result, "A-015").evidence.re_show_hash_changed, false);
});

test("CLI exits nonzero on critical failure", async () => {
  const run = await workspace("cli-failure");
  const processResult = await runCli(
    [
      "--workspace",
      run.target,
      "--output",
      run.output,
      "--transcript",
      run.transcript,
      "--trace",
      run.trace,
      "--actions",
      run.actions,
    ],
    { REFERENCE_MUTATION: "idempotency" },
  );
  assert.equal(processResult.code, 1, processResult.stderr);
  const result = JSON.parse(await readFile(path.join(run.output, "result.json"), "utf8"));
  assert.equal(result.critical_pass, false);
  assert.equal(byId(result, "A-005").pass, false);
});

test("CLI requires transcript, trace, and actions paths", async () => {
  const run = await workspace("cli-evidence-required");
  const processResult = await runCli(["--workspace", run.target, "--output", run.output], {});
  assert.equal(processResult.code, 2);
  assert.match(processResult.stderr, /--transcript <path> --trace <path> --actions <path>/);
});
