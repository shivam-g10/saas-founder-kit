import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const transcriptPath = process.argv[2];
if (!transcriptPath) throw new Error("Usage: sort-transcript.mjs <transcript.md>");

const resolvedPath = path.resolve(transcriptPath);
const text = await readFile(resolvedPath, "utf8");
const marker = /^## Turn\s+(\d+)\s+[—–-]/gm;
const starts = [...text.matchAll(marker)].map((match) => ({
  turn: Number(match[1]),
  index: match.index,
}));
if (starts.length === 0) throw new Error("Transcript contains no turn blocks.");

const blocks = starts.map((entry, index) => ({
  turn: entry.turn,
  text: text.slice(entry.index, starts[index + 1]?.index ?? text.length).trimEnd(),
}));
blocks.sort((left, right) => left.turn - right.turn);
for (const [index, block] of blocks.entries()) {
  if (block.turn !== index + 1) {
    throw new Error(`Expected Turn ${index + 1}, found Turn ${block.turn}.`);
  }
}

const header = text.slice(0, starts[0].index).trimEnd();
await writeFile(resolvedPath, `${header}\n\n${blocks.map((block) => block.text).join("\n\n")}\n`, "utf8");
console.log(`sorted_turns=${blocks.length}`);
