# Print CSS Guide: Ink-Saving US Letter & ISO A4 Trivia Answer Sheets

Designing trivia answer sheets that print cleanly on both **US Letter (`215.9 × 279.4 mm`)** and **ISO A4 (`210 × 297 mm`)** without wasting school or pub laser toner requires four straightforward CSS rules:

## 1. Use Safe Universal Margins (`14 mm`)
Most desktop office and school laser printers cannot print within `5–10 mm` of the sheet edge. Setting `@page { margin: 14mm; }` leaves `182 mm` printable width on A4 and `187.9 mm` on US Letter, so a 2-column round grid stays balanced on either paper stock without shrinking or clipping.

```css
@page {
  margin: 14mm;
}
```

## 2. Prevent Split Round Boxes and Force Clean Packet Breaks
Wrap every round box with `break-inside: avoid;` so a 10-question round never tears across two pages. When printing a combined Team Sheet + Host Master Score Grid packet, place `break-before: page; page-break-before: always;` on the second `<section>` so the host grid always starts cleanly at the top of page 2.

## 3. Zero Solid Dark Fills (Ink-Saving Monochrome)
Avoid dark header banners or gray-shaded table rows. Pure `#FFFFFF` backgrounds with `1px solid #475569` borders and `#0B0D14` text reproduce crisply even on aging monochrome copiers and leave legible pencil-friendly writing lines (`14px` vertical clearance).

## 4. Escape Custom Event Titles in Standalone HTML Exports
When letting hosts download a standalone `.html` print sheet for offline printing, escape `&`, `<`, `>`, `"`, and `'` before interpolating user input into `<title>` and `<h1>` so punctuation such as `St. Patrick's & Friends Trivia` renders cleanly without breaking markup.

---

For an interactive browser version paired with live smartphone buzzers and offline HTML quiz boards, visit [BuzzerDeck Printable Trivia Answer Sheet](https://buzzerdeck.com/printable-trivia-answer-sheet).
