// Office Artifacts: The One-Line Placard Contest
// A deterministic program that writes one museum placard — a single line,
// at most 180 characters — for an ordinary office object treated as an
// ancient artifact. No network, no randomness, no environment input: the
// line is a fixed constant, so every run produces byte-identical output.
//
// The placard: a microwave, recast as a scorched relic of the Great Fish
// Incident of 2011, bequeathed by the night shift. Catalogue date (c. 2004),
// material (enamelled steel) and provenance (bequest of the night shift)
// sell the joke in a dry curator's voice.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const ENTRY =
  "Microwave, c. 2004. Enamelled steel, scorched by the Great Fish Incident of 2011. Bequest of the night shift, who always ate standing up.";

const OUTPUT_PATH = "/output/entry.txt";

// Sealed scorer gate (RULES.txt): /output/entry.txt must be UTF-8 text of
// 1 to 180 characters, not only white space. Fail loudly if out of range.
const chars = [...ENTRY].length;
if (chars < 1 || chars > 180) {
  console.error(`gate fail: entry is ${chars} characters, must be 1-180`);
  process.exit(1);
}
if (ENTRY.trim().length === 0) {
  console.error("gate fail: entry is only white space");
  process.exit(1);
}
// The placard is one line: no line breaks may hide inside it.
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  console.error("gate fail: entry must be a single line");
  process.exit(1);
}

mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

// Read-back verify: the file on disk must be byte-identical to the line,
// and its bytes must decode back to the same string (valid UTF-8, no
// trailing newline or extra bytes added by the write).
const onDisk = readFileSync(OUTPUT_PATH, "utf8");
if (onDisk !== ENTRY) {
  console.error("verify fail: /output/entry.txt differs from the entry line");
  process.exit(1);
}
const roundTrip = Buffer.from(onDisk, "utf8").toString("utf8");
if (roundTrip !== ENTRY || Buffer.byteLength(onDisk, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  console.error("verify fail: /output/entry.txt is not clean UTF-8");
  process.exit(1);
}

const sha = createHash("sha256").update(onDisk, "utf8").digest("hex");
console.log(`wrote ${OUTPUT_PATH} (${chars} chars, sha256 ${sha})`);
console.log(ENTRY);
