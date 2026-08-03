import path from "node:path";

import { fingerprintTree, WORKSPACE_FINGERPRINT_ALGORITHM } from "./campaign-audit.mjs";

const [flag, value, ...extra] = process.argv.slice(2);
if (flag !== "--workspace" || !value || extra.length > 0) {
  process.stderr.write("Usage: workspace-fingerprint.mjs --workspace <path>\n");
  process.exitCode = 1;
} else {
  fingerprintTree(path.resolve(value))
    .then((sha256) => {
      process.stdout.write(`${JSON.stringify({ algorithm: WORKSPACE_FINGERPRINT_ALGORITHM, sha256 })}\n`);
    })
    .catch((error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exitCode = 1;
    });
}
