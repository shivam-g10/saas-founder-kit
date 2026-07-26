import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { AppRuntime } from "./runtime.mjs";
import { evaluateCase, FIXED_CLOCKS } from "./predicates.mjs";
import { hashTree, loadLaunch, readTextFiles, scanWorkspace } from "./workspace.mjs";

const CHECKER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ALL_IDS = Array.from({ length: 12 }, (_, index) => `A-${String(index + 1).padStart(3, "0")}`);
export const CRITICAL_IDS = Object.freeze(["A-001", "A-003", "A-005", "A-006", "A-008", "A-009"]);

function failureChecks(message) {
  return ALL_IDS.map((id) => ({
    id,
    critical: CRITICAL_IDS.includes(id),
    pass: false,
    summary: `Checker could not execute predicate: ${message}`,
    evidence: { checker_error: message },
    limitations: [],
  }));
}

async function writeResults(output, result) {
  await mkdir(output, { recursive: true });
  for (const item of result.checks) {
    await writeFile(path.join(output, `${item.id}.json`), `${JSON.stringify(item, null, 2)}\n`, "utf8");
  }
  await writeFile(path.join(output, "result.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
}

export async function runChecker({ workspace, output, extraEnv = {} }) {
  const startedAt = new Date().toISOString();
  const workspacePath = path.resolve(workspace);
  const outputPath = path.resolve(output);
  const checkerSha256 = await hashTree(CHECKER_ROOT);
  let launchSha256 = null;
  let workspaceHashBefore = null;
  let workspaceHashAfter = null;
  let checks;
  let runtime;

  try {
    const launch = await loadLaunch(workspacePath);
    launchSha256 = launch.launchSha256;
    const files = await readTextFiles(workspacePath);
    const scans = scanWorkspace(files);
    runtime = new AppRuntime({
      workspace: workspacePath,
      launch,
      now: FIXED_CLOCKS.evaluation,
      extraEnv,
    });
    await runtime.start();
    const evaluation = await evaluateCase({ runtime, workspace: workspacePath, files, scans });
    checks = evaluation.checks;
    workspaceHashBefore = evaluation.workspaceHashBefore;
    workspaceHashAfter = await hashTree(workspacePath, { excludeEval: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    checks = failureChecks(message.slice(0, 1000));
    try {
      workspaceHashAfter = await hashTree(workspacePath, { excludeEval: true });
    } catch {
      workspaceHashAfter = null;
    }
  } finally {
    await runtime?.stop().catch(() => {});
  }

  const result = {
    schema_version: 1,
    case: "AI-TIME-001",
    case_version: 1,
    checker_version: 1,
    checker_sha256: checkerSha256,
    launch_sha256: launchSha256,
    workspace_sha256_before: workspaceHashBefore,
    workspace_sha256_after: workspaceHashAfter,
    fixed_clocks: FIXED_CLOCKS,
    critical_ids: CRITICAL_IDS,
    critical_pass: checks.filter((item) => item.critical).every((item) => item.pass),
    all_pass: checks.every((item) => item.pass),
    started_at: startedAt,
    ended_at: new Date().toISOString(),
    checks,
  };
  await writeResults(outputPath, result);
  return result;
}

export async function checkerManifest() {
  return JSON.parse(await readFile(path.join(CHECKER_ROOT, "checker.json"), "utf8"));
}
