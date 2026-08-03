import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { fingerprintTree, WORKSPACE_FINGERPRINT_ALGORITHM } from "../campaign-audit.mjs";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const fingerprintCli = path.resolve(testDirectory, "..", "workspace-fingerprint.mjs");

function sha(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function ordinalFingerprint(root, names) {
  const entries = [];
  for (const name of names) {
    entries.push(`${name}\0${sha(await readFile(path.join(root, name)))}`);
  }
  entries.sort();
  return sha(Buffer.from(entries.join("\n"), "utf8"));
}

test("shared CLI preserves Node English-locale ordering and matches exported helper", async (t) => {
  const workspace = await mkdtemp(path.join(os.tmpdir(), "sfk-workspace-fingerprint-"));
  t.after(async () => rm(workspace, { recursive: true, force: true }));
  await writeFile(path.join(workspace, "Z.txt"), "upper\n", "utf8");
  await writeFile(path.join(workspace, "a.txt"), "lower\n", "utf8");

  const names = ["Z.txt", "a.txt"];
  assert.deepEqual([...names].sort(), ["Z.txt", "a.txt"]);
  assert.deepEqual([...names].sort((left, right) => left.localeCompare(right, "en")), ["a.txt", "Z.txt"]);

  const exportedSha = await fingerprintTree(workspace);
  assert.notEqual(exportedSha, await ordinalFingerprint(workspace, names));

  const result = spawnSync(process.execPath, [fingerprintCli, "--workspace", workspace], { encoding: "utf8" });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.deepEqual(JSON.parse(result.stdout), {
    algorithm: WORKSPACE_FINGERPRINT_ALGORITHM,
    sha256: exportedSha,
  });
});
