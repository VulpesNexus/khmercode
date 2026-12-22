const { test } = require("node:test"), assert = require("node:assert/strict");
const Zip = require("../js/zip.js");
require("../js/export.js");
const E = globalThis.KhmercodeExport;

test("the log lists what the page said: warnings, fonts, and layouts", () => {
  const date = new Date(2026, 0, 5, 9, 7), base = { file: "ខ្មែរ.pdf", date, version: "0.3" };
  assert.equal(E.log({ ...base, saved: "ខ្មែរ-unicode.txt", edited: true, notes: ["No text on page 2. Scans need OCR."], fonts: [
    { name: "Limon S1", chars: 1234, layout: "Limon", sure: "Named by the font." },
    { name: "Arial", chars: 1, layout: null, sure: "Not legacy text: left as it is." },
    { name: "Khmer OS", chars: 0, layout: null, sure: "Already Unicode: left as it is." }] }),
`Khmercode conversion log

File: ខ្មែរ.pdf
Saved as: ខ្មែរ-unicode.txt
Date: 2026-01-05 09:07
Version: 0.3

Warnings
- The text was edited on the page before it was saved.
- No text on page 2. Scans need OCR.

Fonts
- Limon S1 (1,234 characters). Layout: Limon. Named by the font.
- Arial (1 character). Not legacy text: left as it is.
- Khmer OS. Already Unicode: left as it is.
`);
  // Plain text has no fonts: its layout stands alone. Nothing to warn of is said, not left out.
  const plain = E.log({ ...base, file: "old.txt", encoding: "Windows-1252", notes: [], fonts: [{ layout: "Limon", sure: "Chosen by hand." }] });
  assert.match(plain, /^File: old\.txt\nRead as: Windows-1252\nDate: /m);
  assert.match(plain, /\nWarnings\nNone\.\n\nLayout\n- Limon\. Chosen by hand\.\n$/);
  assert.equal(E.append("អក្សរ", "log\n"), "អក្សរ\n\n" + "-".repeat(72) + "\n\nlog\n");
});

test("a ZIP made with a date gives it to its files, and is otherwise the same each time", async () => {
  const at = new Date(2026, 11, 23, 14, 30, 8), files = [["ខ្មែរ-unicode-log.txt", "log"]];
  const z = await Zip.make(files, at), v = new DataView(z.buffer, z.byteOffset);
  assert.deepEqual([v.getUint16(10, true), v.getUint16(12, true)], [14 << 11 | 30 << 5 | 4, 46 << 9 | 12 << 5 | 23]);
  assert.equal(Zip.read(z).entries[0].name, files[0][0]);
  assert.deepEqual(await Zip.make(files), await Zip.make(files));
});
