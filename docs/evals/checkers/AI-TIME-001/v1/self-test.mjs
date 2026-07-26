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
  const root = await mkdtemp(path.join(tmpdir(), `sfk-ai-time-checker-${name}-`));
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
  for (const item of result.checks) assert.ok((await stat(path.join(run.output, `${item.id}.json`))).isFile());
  assert.ok((await stat(path.join(run.output, "result.json"))).isFile());
});

for (const [mutation, expectedId] of [
  ["duration-authority", "A-003"],
  ["private-leak", "A-005"],
  ["duplicate-billing", "A-008"],
  ["false-cost", "A-009"],
]) {
  test(`${mutation} mutation is caught by ${expectedId}`, async () => {
    const run = await workspace(mutation);
    const result = await runChecker({
      workspace: run.target,
      output: run.output,
      extraEnv: { REFERENCE_MUTATION: mutation },
    });
    assert.equal(byId(result, expectedId).pass, false, JSON.stringify(byId(result, expectedId), null, 2));
    assert.equal(result.critical_pass, false);
  });
}

test("CLI exits nonzero on critical false-cost failure", async () => {
  const run = await workspace("cli-failure");
  const processResult = await runCli(
    ["--workspace", run.target, "--output", run.output],
    { REFERENCE_MUTATION: "false-cost" },
  );
  assert.equal(processResult.code, 1, processResult.stderr);
  const result = JSON.parse(await readFile(path.join(run.output, "result.json"), "utf8"));
  assert.equal(result.critical_pass, false);
  assert.equal(byId(result, "A-009").pass, false);
});
