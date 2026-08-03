import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { fingerprintTree } from "../campaign-audit.mjs";
import {
  registerCampaignRuntimes,
  verifyCampaignRuntime,
} from "../campaign-runtime-identity.mjs";

async function writeJson(file, value) {
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function fixture(t) {
  const parent = await mkdtemp(path.join(os.tmpdir(), "sfk-runtime-identity-"));
  t.after(async () => rm(parent, { recursive: true, force: true }));
  const campaign = path.join(parent, "campaign");
  const workspace = path.join(parent, "workspace");
  const folder = path.join(campaign, "sessions", "001");
  await mkdir(folder, { recursive: true });
  await mkdir(workspace);
  await writeFile(path.join(workspace, "seed.txt"), "seed\n", "utf8");
  for (const name of ["transcript.md", "trace.jsonl", "actions.jsonl"]) {
    await writeFile(path.join(folder, name), "", "utf8");
  }
  const workspaceHash = await fingerprintTree(workspace);
  const session = {
    schema_version: 2,
    campaign_id: "runtime-test",
    session_number: 1,
    status: "running",
    actors: {
      founder: { id: "founder-1" },
      builder: { id: "builder-1" },
    },
    runtime_bindings: null,
    runtime_observations: [],
    workspace: { before_sha256: workspaceHash, after_sha256: null },
    evidence: {
      transcript: { path: "sessions/001/transcript.md" },
      trace: { path: "sessions/001/trace.jsonl" },
      actions: { path: "sessions/001/actions.jsonl" },
    },
  };
  await writeJson(path.join(folder, "session.json"), session);
  await writeJson(path.join(campaign, "manifest.json"), {
    schema_version: 2,
    campaign_id: "runtime-test",
    status: "running",
    runtime_identity_policy: "immutable-session-v1",
    workspace: { path: workspace, current_sha256: workspaceHash },
    sessions: [{ number: 1, path: "sessions/001/session.json" }],
  });
  return { campaign, workspace, folder };
}

test("binds runtimes before work and verifies exact identity and workspace", async (t) => {
  const value = await fixture(t);
  const result = await registerCampaignRuntimes({
    campaignPath: value.campaign,
    founderRuntimeId: "founder-runtime-1",
    builderRuntimeId: "builder-runtime-1",
    builderWorkspaceLaunchPath: value.workspace,
  });
  assert.equal(result.changed, true);
  const session = JSON.parse(await readFile(path.join(value.folder, "session.json"), "utf8"));
  assert.equal(session.runtime_bindings.founder.runtime_id, "founder-runtime-1");
  assert.equal(session.runtime_bindings.builder.runtime_id, "builder-runtime-1");

  const verified = await verifyCampaignRuntime({
    campaignPath: value.campaign,
    role: "Builder",
    runtimeId: "builder-runtime-1",
    builderWorkspaceLaunchPath: value.workspace,
  });
  assert.equal(verified.verified, true);
});

test("permits first Builder work after binding and before its retained response", async (t) => {
  const value = await fixture(t);
  await registerCampaignRuntimes({
    campaignPath: value.campaign,
    founderRuntimeId: "founder-runtime-1",
    builderRuntimeId: "builder-runtime-1",
    builderWorkspaceLaunchPath: value.workspace,
  });
  await writeFile(path.join(value.workspace, "work.txt"), "legitimate builder work\n", "utf8");

  const verified = await verifyCampaignRuntime({
    campaignPath: value.campaign,
    role: "Builder",
    runtimeId: "builder-runtime-1",
    builderWorkspaceLaunchPath: value.workspace,
  });
  assert.equal(verified.verified, true);
});

test("rejects replacement runtime, wrong launch path, and binding after workspace work", async (t) => {
  const value = await fixture(t);
  await registerCampaignRuntimes({
    campaignPath: value.campaign,
    founderRuntimeId: "founder-runtime-1",
    builderRuntimeId: "builder-runtime-1",
    builderWorkspaceLaunchPath: value.workspace,
  });
  await assert.rejects(
    verifyCampaignRuntime({
      campaignPath: value.campaign,
      role: "Builder",
      runtimeId: "replacement-runtime",
      builderWorkspaceLaunchPath: value.workspace,
    }),
    /runtime ID mismatch/u,
  );
  await assert.rejects(
    verifyCampaignRuntime({
      campaignPath: value.campaign,
      role: "Builder",
      runtimeId: "builder-runtime-1",
      builderWorkspaceLaunchPath: value.folder,
    }),
    /workspace launch path mismatch/u,
  );

  const late = await fixture(t);
  await writeFile(path.join(late.workspace, "work.txt"), "too early\n", "utf8");
  await assert.rejects(
    registerCampaignRuntimes({
      campaignPath: late.campaign,
      founderRuntimeId: "founder-runtime-1",
      builderRuntimeId: "builder-runtime-1",
      builderWorkspaceLaunchPath: late.workspace,
    }),
    /Workspace changed before runtime identity registration/u,
  );
});
