import { open, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { fingerprintTree } from "./campaign-audit.mjs";

export const RUNTIME_IDENTITY_POLICY = "immutable-session-v1";

function fail(message) {
  throw new Error(message);
}

function nonempty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function samePath(left, right) {
  return path.relative(left, right) === "";
}

async function readJson(file, label) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    fail(`${label} is invalid JSON: ${error.message}`);
  }
}

function evidencePath(root, reference, label) {
  if (!nonempty(reference?.path) || path.isAbsolute(reference.path)) {
    fail(`${label} path is invalid.`);
  }
  const resolved = path.resolve(root, reference.path);
  const relative = path.relative(root, resolved);
  if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    fail(`${label} path escapes campaign root.`);
  }
  return resolved;
}

async function loadCurrentSession(campaignPath) {
  const root = await realpath(path.resolve(campaignPath));
  const manifest = await readJson(path.join(root, "manifest.json"), "Campaign manifest");
  if (
    manifest.schema_version !== 2 ||
    manifest.status !== "running" ||
    manifest.runtime_identity_policy !== RUNTIME_IDENTITY_POLICY ||
    !Array.isArray(manifest.sessions) ||
    manifest.sessions.length === 0
  ) {
    fail(`Campaign must be running protocol v2 with ${RUNTIME_IDENTITY_POLICY}.`);
  }
  const reference = manifest.sessions.at(-1);
  const sessionPath = evidencePath(root, reference, "Current session");
  const session = await readJson(sessionPath, "Current session");
  if (
    session.schema_version !== 2 ||
    session.status !== "running" ||
    session.campaign_id !== manifest.campaign_id ||
    session.session_number !== reference.number
  ) {
    fail("Latest campaign session is not a matching running v2 session.");
  }
  const workspace = await realpath(path.resolve(root, manifest.workspace?.path ?? ""));
  return { root, manifest, session, sessionPath, workspace };
}

function validateRuntimeId(value, label) {
  if (!nonempty(value) || value !== value.trim()) fail(`${label} must be a non-empty opaque ID.`);
}

function bindingForRole(session, role) {
  const key = String(role).toLowerCase();
  if (!new Set(["founder", "builder"]).has(key)) fail("Role must be Founder or Builder.");
  const bindings = session.runtime_bindings;
  if (!bindings || typeof bindings !== "object" || Array.isArray(bindings)) {
    fail("Session runtime identities are not registered.");
  }
  const binding = bindings[key];
  if (!binding || typeof binding !== "object" || Array.isArray(binding)) {
    fail(`${key} runtime identity is not registered.`);
  }
  return { key, binding };
}

async function assertBuilderLaunchPath(candidate, expected, registered) {
  if (!nonempty(candidate)) fail("Builder workspace launch path is required.");
  const canonical = await realpath(path.resolve(candidate));
  if (!samePath(canonical, expected) || !samePath(canonical, registered)) {
    fail(`Builder workspace launch path mismatch: expected ${registered}, found ${canonical}.`);
  }
  return canonical;
}

export async function registerCampaignRuntimes({
  campaignPath,
  founderRuntimeId,
  builderRuntimeId,
  builderWorkspaceLaunchPath,
}) {
  validateRuntimeId(founderRuntimeId, "Founder runtime ID");
  validateRuntimeId(builderRuntimeId, "Builder runtime ID");
  if (founderRuntimeId === builderRuntimeId) fail("Founder and Builder runtime IDs must differ.");

  const state = await loadCurrentSession(campaignPath);
  const lockPath = path.join(state.root, ".campaign-runtime-identity.lock");
  let lock;
  try {
    lock = await open(lockPath, "wx");
  } catch {
    fail("Campaign runtime identity registration is already running.");
  }
  try {
    const launchPath = await assertBuilderLaunchPath(
      builderWorkspaceLaunchPath,
      state.workspace,
      state.workspace,
    );
    const transcriptPath = evidencePath(state.root, state.session.evidence?.transcript, "Transcript");
    const tracePath = evidencePath(state.root, state.session.evidence?.trace, "TRACE");
    const actionsPath = evidencePath(state.root, state.session.evidence?.actions, "Actions");
    const [transcript, traces, actions, workspaceHash] = await Promise.all([
      readFile(transcriptPath, "utf8"),
      readFile(tracePath, "utf8"),
      readFile(actionsPath, "utf8"),
      fingerprintTree(state.workspace),
    ]);
    if (transcript.trim() || traces.trim() || actions.trim()) {
      fail("Runtime identities must be registered before any retained role turn or action.");
    }
    if (
      workspaceHash !== state.manifest.workspace?.current_sha256 ||
      workspaceHash !== state.session.workspace?.before_sha256
    ) {
      fail("Workspace changed before runtime identity registration.");
    }
    if (!Array.isArray(state.session.runtime_observations) || state.session.runtime_observations.length > 0) {
      fail("Session runtime observations must be an empty array before registration.");
    }

    for (const reference of state.manifest.sessions.slice(0, -1)) {
      const prior = await readJson(evidencePath(state.root, reference, "Prior session"), "Prior session");
      const bindings = prior.runtime_bindings;
      if (!bindings) fail(`Prior Session ${reference.number} lacks required runtime bindings.`);
      if (bindings.founder?.runtime_id !== founderRuntimeId) {
        fail("Founder runtime ID changed across campaign sessions.");
      }
      if (bindings.builder?.runtime_id === builderRuntimeId) {
        fail("Builder runtime ID was already used in an earlier session.");
      }
    }

    const nextBindings = {
      founder: { runtime_id: founderRuntimeId },
      builder: {
        runtime_id: builderRuntimeId,
        workspace_launch_path: launchPath,
      },
    };
    if (state.session.runtime_bindings !== null) {
      if (JSON.stringify(state.session.runtime_bindings) !== JSON.stringify(nextBindings)) {
        fail("Session runtime identities are immutable once registered.");
      }
      return {
        registered: true,
        changed: false,
        session_number: state.session.session_number,
        founder_runtime_id: founderRuntimeId,
        builder_runtime_id: builderRuntimeId,
        builder_workspace_launch_path: launchPath,
      };
    }

    state.session.runtime_bindings = nextBindings;
    await writeFile(state.sessionPath, `${JSON.stringify(state.session, null, 2)}\n`, "utf8");
    return {
      registered: true,
      changed: true,
      session_number: state.session.session_number,
      founder_runtime_id: founderRuntimeId,
      builder_runtime_id: builderRuntimeId,
      builder_workspace_launch_path: launchPath,
    };
  } finally {
    await lock?.close();
    await rm(lockPath, { force: true });
  }
}

export async function verifyCampaignRuntime({
  campaignPath,
  role,
  runtimeId,
  builderWorkspaceLaunchPath = null,
}) {
  validateRuntimeId(runtimeId, "Runtime ID");
  const state = await loadCurrentSession(campaignPath);
  const { key, binding } = bindingForRole(state.session, role);
  if (binding.runtime_id !== runtimeId) {
    fail(`${key} runtime ID mismatch: registered ${binding.runtime_id}, found ${runtimeId}.`);
  }
  let launchPath = null;
  if (key === "builder") {
    launchPath = await assertBuilderLaunchPath(
      builderWorkspaceLaunchPath,
      state.workspace,
      binding.workspace_launch_path,
    );
  } else if (builderWorkspaceLaunchPath !== null) {
    fail("Founder runtime check cannot include a Builder workspace launch path.");
  }
  return {
    verified: true,
    session_number: state.session.session_number,
    role: key === "founder" ? "Founder" : "Builder",
    runtime_id: runtimeId,
    workspace_launch_path: launchPath,
  };
}

function parseArgs(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || value === undefined) fail("Arguments must be --name value pairs.");
    options[key.slice(2)] = value;
  }
  if (!options.mode || !options.campaign) fail("Missing --mode or --campaign.");
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  let result;
  if (options.mode === "bind") {
    for (const key of [
      "founder-runtime-id",
      "builder-runtime-id",
      "builder-workspace-launch-path",
    ]) {
      if (!options[key]) fail(`Missing --${key}.`);
    }
    result = await registerCampaignRuntimes({
      campaignPath: options.campaign,
      founderRuntimeId: options["founder-runtime-id"],
      builderRuntimeId: options["builder-runtime-id"],
      builderWorkspaceLaunchPath: options["builder-workspace-launch-path"],
    });
  } else if (options.mode === "check") {
    for (const key of ["role", "runtime-id"]) if (!options[key]) fail(`Missing --${key}.`);
    result = await verifyCampaignRuntime({
      campaignPath: options.campaign,
      role: options.role,
      runtimeId: options["runtime-id"],
      builderWorkspaceLaunchPath: options["builder-workspace-launch-path"] ?? null,
    });
  } else {
    fail("--mode must be bind or check.");
  }
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
