# Printable Trivia Answer Sheets & Host Score Grids (US Letter & ISO A4)

[![Validate Templates](https://github.com/buzzerdeck/printable-trivia-answer-sheets/actions/workflows/validate.yml/badge.svg)](https://github.com/buzzerdeck/printable-trivia-answer-sheets/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Open-source (**MIT**), ink-saving black-and-white HTML/CSS trivia team answer sheets, 16-team host master score grids, JSON paper-margin specifications, and a zero-dependency print-ready HTML generator — maintained by **[BuzzerDeck](https://buzzerdeck.com/)**.

- **Try the open-source browser generator live (zero login)**: [https://buzzerdeck.github.io/printable-trivia-answer-sheets/](https://buzzerdeck.github.io/printable-trivia-answer-sheets/)
- **Interactive web studio version with live phone buzzers**: [https://buzzerdeck.com/printable-trivia-answer-sheet](https://buzzerdeck.com/printable-trivia-answer-sheet)

---

## Why These Templates Exist

Most trivia printables online are locked behind email gates, bloated with dark ink-heavy clipart, or fixed to a single round count. Every template in this repository is:

- **100% ink-saving monochrome (`0` dark fills)** — crisp on school photocopiers and pub laser printers.
- **US Letter (`8.5 × 11 in`) and ISO A4 (`210 × 297 mm`) safe** — `14 mm` universal `@page` margins with `break-inside: avoid` round cards.
- **Offline-first standalone HTML** — double-click any file in `templates/` and press `Ctrl/Cmd + P` -> Save as PDF with zero internet access or login.
- **Programmatically reusable** — zero-dependency ESM module (`src/sheet-builder.mjs`) with built-in HTML escaping.

---

## Ready-to-Print Templates (`templates/`)

| File | Layout | Rounds × Qs | Extras | Best For |
| :--- | :--- | :---: | :--- | :--- |
| [`templates/pub-trivia-4x10-team-sheet.html`](templates/pub-trivia-4x10-team-sheet.html) | Team Answer Sheet | `4 × 10` | Final Wager + Tiebreaker | Pub, bar, brewery & fundraiser nights |
| [`templates/family-game-night-3x8-team-sheet.html`](templates/family-game-night-3x8-team-sheet.html) | Team Answer Sheet | `3 × 8` | Final Wager + Tiebreaker | Family parties, living room & youth groups |
| [`templates/classroom-review-5x5-team-sheet.html`](templates/classroom-review-5x5-team-sheet.html) | Team Answer Sheet | `5 × 5` | Tiebreaker Estimate | K-12 classrooms, ESL warm-ups & study groups |
| [`templates/host-master-score-grid-16-teams.html`](templates/host-master-score-grid-16-teams.html) | Host Master Grid | `6` rounds (`16` teams) | Wager + Running Total | Single-page scorekeeping for hosts |
| [`templates/complete-trivia-night-packet-both.html`](templates/complete-trivia-night-packet-both.html) | 2-Page Packet (Both) | `4 × 10` (`12` teams) | Wager + Tiebreaker + Page Break | Instant starter packet |

---

## Programmatic Usage (Zero Dependencies, Node.js `>= 18`)

```js
import fs from "node:fs";
import { buildPrintReadyAnswerSheetHtml } from "./src/sheet-builder.mjs";

const html = buildPrintReadyAnswerSheetHtml({
  sheetMode: "both",
  eventTitle: "Friday Community Trivia",
  rounds: 4,
  questionsPerRound: 10,
  teams: 12,
  includeFinalWager: true,
  includeTiebreaker: true,
  paperSize: "letter", // "auto" | "letter" | "a4"
});

fs.writeFileSync("friday-trivia-packet.html", html, "utf8");
```

Regenerate all 5 presets and run the full validation suite:

```bash
npm run build:sheets
npm run validate
```

---

## Repository Contents

| Path | Description |
| :--- | :--- |
| [`src/sheet-builder.mjs`](src/sheet-builder.mjs) | Zero-dependency ESM generator + XSS-safe `escapePrintHtml` helper |
| [`specs/sheet-formats.json`](specs/sheet-formats.json) | Machine-readable US Letter / ISO A4 printable dimensions, monochrome palette, and preset definitions |
| [`templates/`](templates/) | 5 pre-generated standalone HTML sheets ready for offline browser printing |
| [`docs/index.html`](docs/index.html) | Client-side interactive generator hosted on GitHub Pages |
| [`guides/print-css-letter-and-a4-guide.md`](guides/print-css-letter-and-a4-guide.md) | Notes on `@page`, pagination breaks, monochrome toner economy, and escaping |
| [`scripts/validate-templates.mjs`](scripts/validate-templates.mjs) | Automated validator enforcing spec math, deterministic template sync, XSS escaping, and hygiene |

---

## Maintainer & Companion Live Studio

Maintained by **Richard Zhao** at **[BuzzerDeck](https://buzzerdeck.com/)** (`support@buzzerdeck.com`) under the [MIT License](LICENSE).

Need live screen projection, spoiler-free phone remote control, or smartphone buzzers alongside your printed backup sheets?

- **[Printable Trivia Answer Sheet Generator](https://buzzerdeck.com/printable-trivia-answer-sheet)** — Customize and print team sheets & host grids directly in your browser.
- **[Free Online Buzzer](https://buzzerdeck.com/online-buzzer)** — Up to 5 simultaneous phones buzz in free forever with zero login (expandable to 100 phones with a one-time `$9.99` 7-Day Party Pass that never renews).
- **[Offline HTML Trivia Backup Guide](https://buzzerdeck.com/docs/offline-html-trivia-backup-guide)** — Export standalone offline HTML quiz boards for zero-Wi-Fi venues.
