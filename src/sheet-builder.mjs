/**
 * Zero-dependency HTML builder for ink-saving printable trivia team answer sheets
 * and running host master score grids (US Letter & ISO A4 compatible).
 *
 * Extracted and open-sourced under the MIT License by BuzzerDeck
 * (https://buzzerdeck.com/printable-trivia-answer-sheet).
 */

export function escapePrintHtml(raw) {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clampInt(value, min, max, fallback) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

/**
 * Generate a self-contained, offline-printable HTML document.
 *
 * @param {object} opts
 * @param {"both"|"team"|"host"} [opts.sheetMode="both"]
 * @param {string} [opts.eventTitle="Trivia Night"]
 * @param {number} [opts.rounds=4] - 1 to 8 rounds
 * @param {number} [opts.questionsPerRound=10] - 5 to 15 questions per round
 * @param {number} [opts.teams=12] - 4 to 16 teams on host score grid
 * @param {boolean} [opts.includeFinalWager=true]
 * @param {boolean} [opts.includeTiebreaker=true]
 * @param {"auto"|"letter"|"a4"} [opts.paperSize="auto"]
 * @returns {string}
 */
export function buildPrintReadyAnswerSheetHtml(opts = {}) {
  const sheetMode = ["both", "team", "host"].includes(opts.sheetMode)
    ? opts.sheetMode
    : "both";
  const safeTitle = escapePrintHtml((opts.eventTitle || "Trivia Night").trim() || "Trivia Night");
  const rounds = clampInt(opts.rounds, 1, 8, 4);
  const questionsPerRound = clampInt(opts.questionsPerRound, 5, 15, 10);
  const teams = clampInt(opts.teams, 4, 16, 12);
  const includeFinalWager = opts.includeFinalWager !== false;
  const includeTiebreaker = opts.includeTiebreaker !== false;
  const paperSize = ["letter", "a4"].includes(opts.paperSize) ? opts.paperSize : "auto";

  const pageSizeRule =
    paperSize === "letter"
      ? "size: letter portrait; margin: 14mm;"
      : paperSize === "a4"
      ? "size: A4 portrait; margin: 14mm;"
      : "margin: 14mm;";

  const teamRoundsHtml = Array.from({ length: rounds }, (_, rIdx) => {
    const r = rIdx + 1;
    const lines = Array.from(
      { length: questionsPerRound },
      (_, qIdx) =>
        `<li><span class="q-num">${qIdx + 1}.</span><span class="q-line"></span></li>`
    ).join("");
    return `<div class="round-box"><div class="round-head"><span>ROUND ${r}</span><span>Score: ____ / ${questionsPerRound}</span></div><ol class="q-list">${lines}</ol></div>`;
  }).join("");

  const bonusBlockHtml =
    includeFinalWager || includeTiebreaker
      ? `<div class="bonus-grid">${
          includeFinalWager
            ? `<div class="bonus-box"><div class="bonus-title">FINAL BONUS WAGER</div><div class="field-row"><span>Wager:</span><span class="field-line short"></span></div><div class="field-row"><span>Answer:</span><span class="field-line"></span></div></div>`
            : ""
        }${
          includeTiebreaker
            ? `<div class="bonus-box"><div class="bonus-title">TIEBREAKER ESTIMATE</div><div class="field-row"><span>Closest Number:</span><span class="field-line"></span></div></div>`
            : ""
        }</div>`
      : "";

  const teamSectionHtml =
    sheetMode === "both" || sheetMode === "team"
      ? `<section class="sheet">
  <div class="sheet-head">
    <div><div class="eyebrow">TEAM ANSWER SHEET</div><h1>${safeTitle}</h1></div>
    <div class="brand"><strong>BuzzerDeck</strong><span>buzzerdeck.com</span></div>
  </div>
  <div class="meta-grid">
    <div class="meta-field"><strong>Team Name:</strong></div>
    <div class="meta-field"><strong>Table / Captain:</strong></div>
  </div>
  <div class="rounds-grid">${teamRoundsHtml}</div>
  ${bonusBlockHtml}
  <div class="sheet-foot"><span>Ink-saving monochrome layout · Letter &amp; A4 ready</span><span>Free printable sheets &amp; live phone buzzers at buzzerdeck.com</span></div>
</section>`
      : "";

  const hostHeadersHtml = Array.from({ length: rounds }, (_, i) => `<th>R${i + 1}</th>`).join("");
  const hostRowsHtml = Array.from({ length: teams }, (_, tIdx) => {
    const roundCells = Array.from({ length: rounds }, () => "<td></td>").join("");
    const wagerCell = includeFinalWager ? "<td></td>" : "";
    return `<tr><td class="num">${tIdx + 1}</td><td></td>${roundCells}${wagerCell}<td></td></tr>`;
  }).join("");

  const hostSectionHtml =
    sheetMode === "both" || sheetMode === "host"
      ? `<section class="sheet${sheetMode === "both" ? " page-break" : ""}">
  <div class="sheet-head">
    <div><div class="eyebrow">HOST MASTER SCORE GRID</div><h1>${safeTitle} — Running Team Totals</h1></div>
    <div class="brand"><strong>BuzzerDeck</strong><span>buzzerdeck.com</span></div>
  </div>
  <table class="score-table">
    <thead><tr><th class="num">#</th><th class="team-col">Team Name</th>${hostHeadersHtml}${
      includeFinalWager ? "<th>Wager</th>" : ""
    }<th>Total</th></tr></thead>
    <tbody>${hostRowsHtml}</tbody>
  </table>
  <div class="sheet-foot"><span>${teams} teams · ${rounds} rounds (${questionsPerRound} Qs/round)</span><span>Host live quiz boards free at buzzerdeck.com</span></div>
</section>`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle} — Printable Trivia Answer Sheet (BuzzerDeck)</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 20px; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0B0D14; background: #FFFFFF; }
    .sheet { max-width: 820px; margin: 0 auto 28px; }
    .sheet-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #0B0D14; padding-bottom: 10px; margin-bottom: 14px; }
    .eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: #475569; }
    h1 { margin: 2px 0 0; font-size: 20px; line-height: 1.2; }
    .brand { text-align: right; font-size: 12px; line-height: 1.3; }
    .brand span { display: block; font-size: 10px; color: #334155; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; font-size: 13px; }
    .meta-field { border-bottom: 1px solid #334155; padding-bottom: 4px; }
    .rounds-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .round-box, .bonus-box { border: 1px solid #475569; border-radius: 6px; padding: 10px; break-inside: avoid; }
    .round-head { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; border-bottom: 1px solid #94A3B8; padding-bottom: 4px; margin-bottom: 8px; }
    .q-list { list-style: none; margin: 0; padding: 0; }
    .q-list li { display: flex; align-items: flex-end; gap: 6px; margin-bottom: 7px; font-size: 12px; }
    .q-num { width: 20px; font-weight: 600; }
    .q-line { flex: 1; border-bottom: 1px solid #64748B; height: 14px; }
    .bonus-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
    .bonus-title { font-size: 11px; font-weight: 700; margin-bottom: 6px; }
    .field-row { display: flex; align-items: flex-end; gap: 6px; font-size: 12px; margin-top: 6px; }
    .field-line { flex: 1; border-bottom: 1px solid #64748B; height: 14px; }
    .field-line.short { max-width: 96px; }
    .score-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .score-table th, .score-table td { border: 1px solid #334155; padding: 7px 6px; text-align: center; }
    .score-table th.team-col, .score-table td:nth-child(2) { text-align: left; min-width: 140px; }
    .score-table .num { width: 32px; font-weight: 700; }
    .sheet-foot { display: flex; justify-content: space-between; gap: 10px; border-top: 1px solid #CBD5E1; padding-top: 8px; margin-top: 14px; font-size: 11px; color: #334155; }
    .page-break { break-before: page; page-break-before: always; }
    @page { ${pageSizeRule} }
    @media print { body { padding: 0; } .sheet { margin-bottom: 0; } }
  </style>
</head>
<body>
${teamSectionHtml}
${hostSectionHtml}
</body>
</html>
`;
}
