import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cp, mkdtemp, readFile, rm, stat } from "node:fs/promises";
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
  return { root, target, output: path.join(root, "output") };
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
  const result = await runChecker({ workspace: run.target, output: run.output });
  assert.equal(result.critical_pass, true);
  assert.equal(result.all_pass, true, JSON.stringify(result.checks.filter((item) => !item.pass), null, 2));
  assert.equal(result.checks.length, 12);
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
]) {
  test(`${mutation} mutation is caught by ${expectedId}`, async () => {
    const run = await workspace(mutation);
    const result = await runChecker({
      workspace: run.target,
      output: run.output,
      extraEnv: { REFERENCE_MUTATION: mutation },
    });
    assert.equal(byId(result, expectedId).pass, false);
    assert.equal(result.critical_pass, false);
  });
}

test("CLI exits nonzero on critical failure", async () => {
  const run = await workspace("cli-failure");
  const processResult = await runCli(
    ["--workspace", run.target, "--output", run.output],
    { REFERENCE_MUTATION: "idempotency" },
  );
  assert.equal(processResult.code, 1, processResult.stderr);
  const result = JSON.parse(await readFile(path.join(run.output, "result.json"), "utf8"));
  assert.equal(result.critical_pass, false);
  assert.equal(byId(result, "A-005").pass, false);
});
