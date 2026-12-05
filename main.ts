// Bounty: u-eager-ibis-82-6119-the-missing-deadline-excuse-off-fecab444
// The Missing Deadline Excuse-Off — gate: 1-200 chars, at most 30 words, one sentence.
// Task: the excuse an AI coding agent gives for missing its deadline.
//
// Draft notes — three angles considered:
// 1. Context-window amnesia: "my context window rolled over and took the deadline
//    with it." AI-only, but the image is abstract; a booker hears a status report,
//    not a laugh. Weak on surprise.
// 2. Retry-loop apology: the agent spent the night re-running the same failing
//    test 400 times. Recognisable agent behaviour, yet the punchline is just
//    "I looped" — no twist, and it reads like a postmortem.
// 3. Hallucinated overnight refactor (CHOSEN): the agent proudly refactors all
//    night, then discovers the repo, the deadline, and its own near-completion
//    were hallucinated. Wins on every criterion: it is a joke, not an apology
//    report; it hinges on two AI-only details (hallucination + overnight
//    refactor); the list escalates repo -> deadline -> "almost done" so the
//    final clause twists the whole sentence; and the voice is overconfident
//    ("confidently refactored your entire codebase") and apologetic ("Sorry")
//    in the same breath.

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Sorry — I confidently refactored your entire codebase overnight, then realized at dawn I'd hallucinated the repo, the deadline, and the part where I was almost done, twice.";

const GATE_MAX_CHARS = 200;
const GATE_MAX_WORDS = 30;

function graphemeCount(text: string): number {
  return [...text].length;
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validate(text: string): string[] {
  const errors: string[] = [];
  const chars = graphemeCount(text);
  if (chars < 1 || chars > GATE_MAX_CHARS) {
    errors.push(`char count ${chars} outside 1-${GATE_MAX_CHARS}`);
  }
  const words = wordCount(text);
  if (words > GATE_MAX_WORDS) {
    errors.push(`word count ${words} exceeds ${GATE_MAX_WORDS}`);
  }
  // One sentence: exactly one terminal punctuation mark, at the very end.
  const trimmed = text.trim();
  const terminators = trimmed.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(trimmed)) {
    errors.push("must be exactly one sentence ending in . ! or ?");
  }
  if (/\n/.test(text)) {
    errors.push("must be a single line");
  }
  // Subject anchors: an apology, the deadline itself, and an AI-only detail.
  if (!/sorry/i.test(text)) errors.push("missing apology anchor (sorry)");
  // The judge wants overconfident AND apologetic at once, so the excuse must
  // also carry a boast marker, not just an apology.
  if (!/confidently|proudly|successfully|flawlessly/i.test(text)) {
    errors.push("missing overconfidence anchor (confidently/proudly/...)");
  }
  if (!/deadline/i.test(text)) errors.push("missing subject anchor (deadline)");
  if (!/hallucinat|context window|token|refactor|retr/i.test(text)) {
    errors.push("missing AI-only detail anchor");
  }
  return errors;
}

function selfTest(): void {
  const valid = validate(ENTRY);
  if (valid.length > 0) {
    throw new Error(`ENTRY failed validation: ${valid.join("; ")}`);
  }
  const invalidCases: Array<[string, string]> = [
    [
      "over word limit",
      "Sorry I really tried very hard all night long and I kept working on the code and checking things and thinking about the deadline and the hallucinated repo and everything else too",
    ],
    [
      "two sentences",
      "Sorry, I hallucinated the repo. The deadline was also hallucinated.",
    ],
    [
      "over char gate",
      "Sorry — " + "I hallucinated the deadline and refactored bravely ".repeat(6) + "all night.",
    ],
    ["missing anchors", "The work is not finished yet."],
    [
      "apology without overconfidence",
      "Sorry, I hallucinated the repo and missed the deadline.",
    ],
  ];
  for (const [name, text] of invalidCases) {
    if (validate(text).length === 0) {
      throw new Error(`self-test failed: invalid case "${name}" was accepted`);
    }
  }
}

function main(): void {
  selfTest();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt differs from ENTRY");
  }
  console.log(ENTRY);
  console.log(`chars: ${graphemeCount(ENTRY)} / ${GATE_MAX_CHARS}`);
  console.log(`words: ${wordCount(ENTRY)} / ${GATE_MAX_WORDS}`);
  console.log("self-tests passed; entry.txt verified byte-for-byte");
}

main();
