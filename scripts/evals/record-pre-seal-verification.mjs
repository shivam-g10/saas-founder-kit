import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { open, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { fingerprintTree, parseTranscript } from "./campaign-audit.mjs";

function fail(message) { throw new Error(message); }
function hash(value) { return createHash("sha256").update(value).digest("hex"); }
function json(value) { return `${JSON.stringify(value, null, 2)}\n`; }
function inside(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === "" || (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}
function campaignFile(root, relativePath) {
  if (typeof relativePath !== "string" || relativePath.trim() === "" || path.isAbsolute(relativePath)) {
    fail("Campaign evidence path is invalid.");
  }
  const resolved = path.resolve(root, relativePath);
  if (!inside(root, resolved)) fail("Campaign evidence path escapes campaign root.");
  return resolved;
}
function parseArguments(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || value === undefined) fail("Arguments must be --name value pairs.");
    options[key.slice(2)] = value;
  }
  if (!options.campaign || !options["command-file"]) {
    fail("Usage: record-pre-seal-verification.mjs --campaign <path> --command-file <path>");
  }
  return options;
}
async function readJson(file, label) {
  try { return JSON.parse(await readFile(file, "utf8")); }
  catch (error) { fail(`${label} is invalid JSON: ${error.message}`); }
}
function validateCommand(value) {
  const keys = Object.keys(value ?? {}).sort();
  if (JSON.stringify(keys) !== JSON.stringify(["args", "cwd", "executable"])) fail("Verification command must contain only executable, args, and cwd.");
  if (typeof value.executable !== "string" || value.executable.trim() === "") fail("Verification executable is required.");
  if (!Array.isArray(value.args) || value.args.some((item) => typeof item !== "string")) fail("Verification args must be strings.");
  if (typeof value.cwd !== "string" || value.cwd.trim() === "") fail("Verification cwd is required.");
}
async function runCommand(command, cwd) {
  const stdoutHash = createHash("sha256");
  const stderrHash = createHash("sha256");
  const startedAt = new Date().toISOString();
  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(command.executable, command.args, { cwd, shell: false, windowsHide: true });
    child.stdout.on("data", (chunk) => stdoutHash.update(chunk));
    child.stderr.on("data", (chunk) => stderrHash.update(chunk));
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (signal !== null) reject(new Error(`Verification terminated by signal ${signal}.`));
      else resolve(code);
    });
  });
  return {
    startedAt,
    endedAt: new Date().toISOString(),
    exitCode,
    stdoutSha256: stdoutHash.digest("hex"),
    stderrSha256: stderrHash.digest("hex"),
  };
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const campaign = await realpath(path.resolve(options.campaign));
  const lockPath = path.join(campaign, ".pre-seal-verification.lock");
  let lock;
  try { lock = await open(lockPath, "wx"); }
  catch { fail("Pre-seal verification is already running."); }
  const receiptPath = path.join(campaign, "pre-seal-verification.json");
  try {
    const manifestPath = path.join(campaign, "manifest.json");
    const manifest = await readJson(manifestPath, "Campaign manifest");
    if (manifest.schema_version !== 2 || manifest.status !== "running") fail("Campaign must be running protocol v2.");
    if (manifest.pre_seal_verification?.path !== null || manifest.pre_seal_verification?.sha256 !== null) {
      fail("Campaign already has pre-seal verification evidence.");
    }
    const sessionReference = manifest.sessions?.at(-1);
    const session = await readJson(campaignFile(campaign, sessionReference?.path), "Latest session");
    if (session.status !== "running") fail("Latest campaign session must be running.");
    const transcriptText = await readFile(campaignFile(campaign, session.evidence?.transcript?.path), "utf8");
    const traceText = await readFile(campaignFile(campaign, session.evidence?.trace?.path), "utf8");
    const turns = parseTranscript(transcriptText);
    const traces = traceText.split(/\r?\n/u).filter((line) => line.trim()).map((line) => JSON.parse(line));
    const finalTurn = turns.at(-1);
    const finalTrace = traces.at(-1);
    if (
      finalTurn?.role !== "Founder" ||
      finalTrace?.turn !== finalTurn.turn ||
      finalTrace?.conversation_move !== "close" ||
      !finalTrace?.events?.includes("campaign-complete")
    ) {
      fail("Pre-seal verification requires explicit final Founder campaign closure.");
    }
    const workspace = path.isAbsolute(manifest.workspace.path)
      ? await realpath(manifest.workspace.path)
      : await realpath(path.resolve(campaign, manifest.workspace.path));
    const commandFile = path.resolve(options["command-file"]);
    const commandText = await readFile(commandFile, "utf8");
    const command = JSON.parse(commandText);
    validateCommand(command);
    const cwd = path.isAbsolute(command.cwd) ? await realpath(command.cwd) : await realpath(path.resolve(workspace, command.cwd));
    if (!inside(workspace, cwd)) fail("Verification cwd must stay inside campaign workspace.");
    const before = await fingerprintTree(workspace);
    const result = await runCommand(command, cwd);
    const after = await fingerprintTree(workspace);
    if (result.exitCode !== 0) fail(`Pre-seal verification failed with exit code ${result.exitCode}.`);
    const receipt = {
      schema_version: 1,
      status: "passed",
      command_file_sha256: hash(commandText),
      executable: command.executable,
      arguments_sha256: hash(JSON.stringify(command.args)),
      cwd: path.relative(workspace, cwd).split(path.sep).join("/") || ".",
      started_at: result.startedAt,
      ended_at: result.endedAt,
      exit_code: result.exitCode,
      stdout_sha256: result.stdoutSha256,
      stderr_sha256: result.stderrSha256,
      workspace_before_sha256: before,
      workspace_after_sha256: after,
    };
    const receiptText = json(receipt);
    const receiptHandle = await open(receiptPath, "wx");
    try { await receiptHandle.writeFile(receiptText, "utf8"); }
    finally { await receiptHandle.close(); }
    manifest.pre_seal_verification = {
      path: "pre-seal-verification.json",
      sha256: hash(receiptText),
    };
    try { await writeFile(manifestPath, json(manifest), "utf8"); }
    catch (error) { await rm(receiptPath, { force: true }); throw error; }
    process.stdout.write(`${JSON.stringify({
      verification: "passed",
      workspace_before_sha256: before,
      workspace_after_sha256: after,
      receipt_sha256: hash(receiptText),
    })}\n`);
  } finally {
    await lock?.close();
    await rm(lockPath, { force: true });
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
