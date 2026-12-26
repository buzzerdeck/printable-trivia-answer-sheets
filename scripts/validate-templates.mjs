import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPrintReadyAnswerSheetHtml, escapePrintHtml } from "../src/sheet-builder.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const BANNED_TRADEMARKS = [
  /\bjeopardy\b/i,
  /\bfamily\s+feud\b/i,
  /\bdaily\s+double\b/i,
  /\bfast\s+money\b/i,
  /\bsurvey\s+says\b/i,
  /\bfremantle\b/i,
  /\bsony\s+pictures\b/i,
];

const BANNED_PERSONAL_EMAILS = [
  /forestelf4@gmail\.com/i,
  /happyrichzhao@gmail\.com/i,
];

// 1. Validate JSON spec math & structure
const specs = JSON.parse(fs.readFileSync(path.join(rootDir, "specs", "sheet-formats.json"), "utf8"));
assert.equal(specs.schemaVersion, "1.0.0");
for (const key of ["letter", "a4"]) {
  const p = specs.paperStandards[key];
  assert.ok(p, `Missing paper standard ${key}`);
  assert.equal(Number((p.widthMm - 2 * p.safeMarginMm).toFixed(1)), p.printableWidthMm);
  assert.equal(Number((p.heightMm - 2 * p.safeMarginMm).toFixed(1)), p.printableHeightMm);
}
assert.equal(specs.inkSavingPalette.solidFillCount, 0);
assert.equal(specs.presets.length, 5);

// 2. Validate XSS escaping and input clamping
const escaped = escapePrintHtml(`<script>alert("x")</script> & 'test'`);
assert.equal(escaped, "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;");

const clampedHtml = buildPrintReadyAnswerSheetHtml({
  sheetMode: "both",
  eventTitle: `<img src=x onerror=alert(1)>`,
  rounds: 99,
  questionsPerRound: 1,
  teams: 100,
  paperSize: "a4",
});
assert.ok(!clampedHtml.includes("<img src=x"), "Raw HTML tag must be escaped");
assert.ok(clampedHtml.includes("ROUND 8"), "Rounds should clamp at 8");
assert.ok(!clampedHtml.includes("ROUND 9"), "Rounds must not exceed 8");
assert.ok(clampedHtml.includes("Score: ____ / 5"), "Questions per round should clamp at 5");
assert.ok(clampedHtml.includes("16 teams"), "Teams should clamp at 16");
assert.ok(clampedHtml.includes("size: A4 portrait; margin: 14mm;"), "A4 @page rule missing");

// 3. Validate all generated templates match deterministic builder output
for (const preset of specs.presets) {
  const filePath = path.join(rootDir, "templates", preset.fileName);
  assert.ok(fs.existsSync(filePath), `Missing generated template: ${preset.fileName}`);
  const actual = fs.readFileSync(filePath, "utf8");
  const expected = buildPrintReadyAnswerSheetHtml({
    sheetMode: preset.sheetMode,
    eventTitle: preset.title,
    rounds: preset.rounds,
    questionsPerRound: preset.questionsPerRound,
    teams: preset.teams,
    includeFinalWager: preset.includeFinalWager,
    includeTiebreaker: preset.includeTiebreaker,
    paperSize: "auto",
  });
  assert.equal(actual, expected, `Template out of sync: ${preset.fileName} (run npm run build:sheets)`);
  assert.ok(actual.includes("@page {"), `${preset.fileName} missing @page rule`);
  assert.ok(actual.includes("@media print {"), `${preset.fileName} missing @media print rule`);
}

// 4. Validate GitHub Pages interactive demo exists and has print/download controls
const demoHtml = fs.readFileSync(path.join(rootDir, "docs", "index.html"), "utf8");
assert.ok(demoHtml.includes("window.print()"), "docs/index.html missing print action");
assert.ok(demoHtml.includes("https://buzzerdeck.com/printable-trivia-answer-sheet"), "docs/index.html missing canonical generator link");
assert.ok(demoHtml.includes("escapePrintHtml"), "docs/index.html missing XSS escaping");

// 5. Hygiene scan across all text files (0 banned TV trademarks, 0 personal emails)
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = walk(rootDir);
for (const file of files) {
  if (path.basename(file) === "validate-templates.mjs") continue;
  const text = fs.readFileSync(file, "utf8");
  for (const rx of BANNED_TRADEMARKS) {
    assert.ok(!rx.test(text), `Banned trademark pattern ${rx} found in ${path.relative(rootDir, file)}`);
  }
  for (const rx of BANNED_PERSONAL_EMAILS) {
    assert.ok(!rx.test(text), `Personal email pattern ${rx} found in ${path.relative(rootDir, file)}`);
  }
}

console.log(`PASS: Verified ${specs.presets.length} print templates, Letter/A4 math, XSS escaping, GitHub Pages demo, and hygiene gates across ${files.length} files.`);
