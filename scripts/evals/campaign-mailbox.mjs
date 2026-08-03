#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";

const COMMAND_OPTIONS = new Map([
  ["profile", []],
  ["directory", []],
  ["status", []],
  ["draft", ["to", "subject", "body-file"]],
  ["send", ["draft-id"]],
  ["reply", ["thread-id", "body-file"]],
  ["list", ["folder"]],
  ["show", ["id"]],
  ["discover", ["query", "limit"]],
  ["source", ["id"]],
  ["public-draft", ["source-id", "thread-id", "body-file"]],
  ["public-publish", ["draft-id"]],
  ["public-list", ["folder"]],
  ["public-show", ["id"]],
]);

function parseArgs(argv) {
  const values = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) {
      values._.push(token);
      continue;
    }
    const name = token.slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for --${name}.`);
    values[name] = value;
    index += 1;
  }
  return values;
}

function required(value, label) {
  if (!value || !String(value).trim()) throw new Error(`${label} is required.`);
  return String(value).trim();
}

function assertKnownOptions(options, command) {
  const allowed = new Set(["url", "token", ...COMMAND_OPTIONS.get(command)]);
  for (const name of Object.keys(options)) {
    if (name !== "_" && !allowed.has(name)) throw new Error(`Unknown option: --${name}.`);
  }
}

async function requestMailbox(urlValue, token, command, input) {
  const url = new URL("/command", required(urlValue, "--url"));
  if (!new Set(["127.0.0.1", "localhost"]).has(url.hostname)) {
    throw new Error("Mailbox endpoint is not permitted.");
  }
  const response = await fetch(url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${required(token, "--token")}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ command, input }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? `Mailbox returned HTTP ${response.status}.`);
  return result;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const command = options._[0];
  if (!COMMAND_OPTIONS.has(command)) {
    throw new Error(
      `Command must be one of: ${[...COMMAND_OPTIONS.keys()].join(", ")}.`,
    );
  }
  assertKnownOptions(options, command);
  const input = {};
  if (command === "draft") {
    input.to = options.to;
    input.subject = options.subject;
    input.body = await readFile(path.resolve(required(options["body-file"], "--body-file")), "utf8");
  } else if (command === "send") {
    input.draft_id = options["draft-id"];
  } else if (command === "reply") {
    input.thread_id = options["thread-id"];
    input.body = await readFile(path.resolve(required(options["body-file"], "--body-file")), "utf8");
  } else if (command === "list") {
    input.folder = options.folder;
  } else if (command === "show") {
    input.id = options.id;
  } else if (command === "discover") {
    input.query = options.query;
    if (options.limit !== undefined) input.limit = options.limit;
  } else if (command === "source") {
    input.id = options.id;
  } else if (command === "public-draft") {
    input.source_id = options["source-id"];
    input.thread_id = options["thread-id"];
    input.body = await readFile(path.resolve(required(options["body-file"], "--body-file")), "utf8");
  } else if (command === "public-publish") {
    input.draft_id = options["draft-id"];
  } else if (command === "public-list") {
    input.folder = options.folder;
  } else if (command === "public-show") {
    input.id = options.id;
  }
  const result = await requestMailbox(options.url, options.token, command, input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${JSON.stringify({ error: error.message })}\n`);
  process.exitCode = 1;
});
