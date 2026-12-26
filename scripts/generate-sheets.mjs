import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPrintReadyAnswerSheetHtml } from "../src/sheet-builder.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const specsPath = path.join(rootDir, "specs", "sheet-formats.json");
const outDir = path.join(rootDir, "templates");

const specs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

for (const preset of specs.presets) {
  const html = buildPrintReadyAnswerSheetHtml({
    sheetMode: preset.sheetMode,
    eventTitle: preset.title,
    rounds: preset.rounds,
    questionsPerRound: preset.questionsPerRound,
    teams: preset.teams,
    includeFinalWager: preset.includeFinalWager,
    includeTiebreaker: preset.includeTiebreaker,
    paperSize: "auto",
  });
  const target = path.join(outDir, preset.fileName);
  fs.writeFileSync(target, html, "utf8");
  console.log(`Generated ${path.relative(rootDir, target)} (${Buffer.byteLength(html, "utf8")} B)`);
}
