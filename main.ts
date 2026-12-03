const fs = require("node:fs");
const path = require("node:path");

const SENTENCE =
  "Everyone who says they hate drama is right now in the group chat typing a four-paragraph breakdown of a screenshot from Tuesday.";

const OUTPUT = "/output/entry.txt";

function fail(message) {
  console.error("validation failed: " + message);
  process.exit(1);
}

// The sentence must be non-empty.
const sentence = SENTENCE.trim();
if (sentence.length === 0) fail("sentence is empty");

// The sentence must be valid UTF-8: a round trip through a Buffer must be identical.
const encoded = Buffer.from(sentence, "utf8");
if (encoded.toString("utf8") !== sentence) fail("sentence is not valid UTF-8");

// Exactly one sentence: exactly one sentence terminator, and it ends the sentence.
const terminators = sentence.match(/[.!?]/g) || [];
if (terminators.length !== 1) fail("expected exactly one sentence, found " + terminators.length);
if (!/[.!?]$/.test(sentence)) fail("sentence must end with a terminator");

// One sentence means one line: no line breaks anywhere inside it.
if (/[\r\n]/.test(sentence)) fail("sentence must not contain line breaks");

// Keep it tight: a single sentence, not a paragraph wearing a period.
const words = sentence.split(/\s+/).length;
if (words < 5 || words > 40) fail("unexpected word count: " + words);

// Write the entry, force 0644, then read it back and assert content and permission bits.
fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, sentence + "\n", "utf8");
fs.chmodSync(OUTPUT, 0o644);

const readBack = fs.readFileSync(OUTPUT, "utf8");
if (readBack !== sentence + "\n") fail("output content does not match the sentence");
const mode = fs.statSync(OUTPUT).mode & 0o777;
if (mode !== 0o644) fail("output mode is " + mode.toString(8) + ", expected 644");

console.log("OK: wrote one sentence (" + sentence.length + " chars) to " + OUTPUT);
