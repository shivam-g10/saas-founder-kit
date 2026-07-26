import { cp, mkdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(ROOT, "builder-visible", ".eval");

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

async function contractHash() {
  const files = ["CONTRACT.md", "launch.schema.json", "state.schema.json"];
  const hash = createHash("sha256");
  for (const file of files) {
    const contents = await import("node:fs/promises").then(({ readFile }) =>
      readFile(path.join(SOURCE, file)),
    );
    hash.update(`${file}\0`);
    hash.update(contents);
    hash.update("\0");
  }
  return hash.digest("hex");
}

const workspaces = process.argv.slice(2);
if (workspaces.length === 0) {
  console.error("Usage: node install.mjs <workspace> [workspace ...]");
  process.exitCode = 2;
} else {
  const resolved = workspaces.map((workspace) => path.resolve(workspace));
  const collisions = [];
  for (const workspace of resolved) {
    if (await exists(path.join(workspace, ".eval"))) collisions.push(workspace);
  }

  if (collisions.length > 0) {
    console.error(`Refusing to overwrite .eval in: ${collisions.join(", ")}`);
    process.exitCode = 2;
  } else {
    for (const workspace of resolved) {
      await mkdir(workspace, { recursive: true });
      await cp(SOURCE, path.join(workspace, ".eval"), { recursive: true, errorOnExist: true });
    }
    console.log(`contract_sha256=${await contractHash()}`);
    for (const workspace of resolved) console.log(`installed=${workspace}`);
  }
}
