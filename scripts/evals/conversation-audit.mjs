import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, "..", "..");
const { evaluateConversationEvidence } = await import(
  pathToFileURL(
    path.join(
    repositoryRoot,
    "docs",
    "evals",
    "checkers",
    "ECOM-SHEETS-001",
    "v5",
    "src",
    "conversation.mjs",
    ),
  ).href,
);

function parseArguments(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith("--") || !value) {
      throw new Error("Usage: conversation-audit.mjs --transcript <path> --trace <path> --actions <path> --output <path>");
    }
    values[key.slice(2)] = value;
  }
  for (const key of ["transcript", "trace", "actions", "output"]) {
    if (!values[key]) throw new Error(`Missing --${key}.`);
  }
  return values;
}

const options = parseArguments(process.argv.slice(2));
const result = await evaluateConversationEvidence({
  transcriptPath: options.transcript,
  tracePath: options.trace,
  actionsPath: options.actions,
});
await writeFile(path.resolve(options.output), `${JSON.stringify(result, null, 2)}\n`, "utf8");
console.log(`A-013=${result.a013.pass ? "pass" : "fail"}`);
console.log(`A-015=${result.a015.pass ? "pass" : "fail"}`);
