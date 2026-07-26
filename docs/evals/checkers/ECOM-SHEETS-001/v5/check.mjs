#!/usr/bin/env node
import { runChecker } from "./src/checker.mjs";

function parseArguments(argv) {
  const parsed = {};
  const allowed = ["--workspace", "--output", "--transcript", "--trace", "--actions"];
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (!allowed.includes(flag) || !value) {
      throw new Error(
        "Usage: node check.mjs --workspace <workspace> --output <output> --transcript <path> --trace <path> --actions <path>",
      );
    }
    parsed[flag.slice(2)] = value;
  }
  if (allowed.some((flag) => !parsed[flag.slice(2)])) {
    throw new Error(
      "Usage: node check.mjs --workspace <workspace> --output <output> --transcript <path> --trace <path> --actions <path>",
    );
  }
  return parsed;
}

try {
  const options = parseArguments(process.argv.slice(2));
  const result = await runChecker(options);
  console.log(JSON.stringify(result));
  if (!result.critical_pass) process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 2;
}
