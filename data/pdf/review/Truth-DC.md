# DC-Cam’s Truth-1 and Truth-5 in six Khmer magazine issues

[Truth-DC.tsv](Truth-DC.tsv) records **260 actually used face and byte combinations** in six issues of [Searching for the Truth](https://d.dccam.org/Projects/Magazines/previous_issues_khmer.htm). All 933,138 placements in the 12 selected CFF resources reconciled with the independently rendered glyph IDs. These data support keeping the Truth layout for both named faces. They do not establish a complete keyboard or identify a full original font.

| Face | Used bytes | Distinct ink paths | Placements | Close | Near | Unresolved |
|---|---:|---:|---:|---:|---:|---:|
| Truth-1 | 135 | 133 | 893,861 | 116 | 8 | 9 |
| Truth-5 | 125 | 124 | 39,277 | 121 | 0 | 3 |

The last three columns count distinct paths once per face. Each face has two bytes for one drawing. Truth-1 also has one blank at 0xDB in issue 29, with an advance of one unit. Preserve that observation separately from a space or a permission to delete the character.

## Implications for conversion

- **Subscript ម.** In each face, 0x7E (`~`) and 0xB5 (`µ`) have identical drawing instructions and advance, even though their glyph names differ. Truth-1 uses them 286 and 3,961 times respectively. Truth-5 uses them 56 and 57 times. The two paths agree with the corresponding Type 1 reference’s `mu` drawing. This supports the Truth reading ្ម at both positions. Limon lacks this single-key reading for `~`.
- **Subscript ផ.** Issue 40 adds the only occurrence of 0xF6 (`ö`), Truth-1 GID 125. The surrounding keys `)öa` are consistent with ប្ផា. The drawing matches Truth11’s `odieresis` at 0.989820 overlap, even though that CharString has no entry in the reference’s native encoding. The Truth and Limon tables agree on ្ផ.
- **Independent vowels.** Of 851 occurrences of 0xA3 or 0xA4, 840 have a preceding character in the same rendering span. All 840 form one of the shared pairs `b£` ឫ (27), `b¤` ឬ (687), `B£` ឭ (54) and `B¤` ឮ (72). The remaining 11 start a span. Match these pairs before interpreting isolated keys. The evidence cannot resolve the two tables’ competing isolated readings for 0xA4.
- **Quote slots.** The magazine PDFs select `quoteleft` and `quoteright` at 0x8F and 0x90. The rendering trace gives U+2018 and U+2019 respectively. Use the PDF’s font encoding before interpreting the legacy keys. A global reassignment of Windows byte values would be unsafe.
- **Division signs.** All 81 U+00F7 signs in the six rendering traces belong to Times New Roman, including its bold and italic faces. Neither Truth resource uses 0xF7. The signs cannot establish a Khmer reading for `÷`.
- **Open cases.** The tables disagree on 0x5B, with ឲ្យ in Truth and ឱ្យ in Limon. Both drawings correspond closely to their respective `bracketleft` references. Drawing similarity alone cannot settle the spelling intended in a transcription. None of the selected resources uses the other distinguishing shifted keys `#`, `$`, `&`, `(`, `*` or `@`.

## Comparison with the earlier TrueType subset

The earlier Truth5 subset had 69 inked byte positions and a space. The magazine Truth-5 resources cover all 69 earlier inked positions when aligned by the rendered character code. Of these, 68 use the same raw byte. The earlier 0x92 and magazine 0x90 both select U+2019, with drawings matching the same `quoteright` reference. The other 56 used magazine positions extend the earlier evidence, including 0x7E.

This is an indirect comparison. Each earlier and current drawing was independently compared with the same Type 1 Truth15 CharString. The common reference agrees on all 69 matches. The earlier subset has SHA-256 prefix `08999f87ef627680`. The reference prefixes are `4df3d3feaf4016af` for Type 1 Truth11 and `a94d7ad1b1b9d867` for Type 1 Truth15. Wat Phnom T5 (`7287b7e0edc9845f`) yielded no close match for any of the 124 Truth-5 paths under this test.

As a separate control, the [DC-Cam Khmer–English glossary](https://www.d.dccam.org/Database/GIS_Database/DKglossary.pdf) has 118 used Truth11 and 28 used Truth15 inked positions. All scored 1.000000 against the respective references on the comparison grid. Trace lengths failed to align for 437 of 23,498 Truth11 and all 57 Truth15 placements. The glossary contributes no magazine counts or key assignments.

## Source identifiers

All hash prefixes use the first 16 hex digits of SHA-256. Each font column gives the PDF object number and the decompressed CFF program’s hash prefix.

| Issue PDF | PDF hash | Truth-1 | Truth-5 |
|---|---|---|---|
| [12](https://d.dccam.org/Projects/Magazines/Previous%20Issues/Issue12.pdf) | d0e4f28add397fa9 | 297 c8922a9c6fc30ca2 | 292 02dd2eed015bdea5 |
| [16](https://d.dccam.org/Projects/Magazines/Previous%20Issues/Issue16.pdf) | 489db842c76e2faa | 266 2924eebd30d6ec87 | 253 ba531d959cc2974d |
| [17](https://d.dccam.org/Projects/Magazines/Previous%20Issues/Issue17.pdf) | 0091ceeb6f7f6d5f | 304 0c3495f179926201 | 298 b327cf5fd9a594db |
| [29](https://d.dccam.org/Projects/Magazines/Previous%20Issues/Issue29.pdf) | ac666184f782dbbd | 262 fbe77d43352c0a56 | 257 a2cbbcccdc5ebda0 |
| [40](https://d.dccam.org/Projects/Magazines/Previous%20Issues/Issue40.pdf) | 0db1876ca07936e5 | 272 e13d15937dd0f3b2 | 273 c2a2d1942ba71f7f |
| [68](https://d.dccam.org/Projects/Magazines/Previous%20Issues/Issue68.pdf) | 1d5dc53c0b84d658 | 247 12c76092098b32e7 | 253 c5ba13ecfa1db60c |

## Reading the TSV

Each row represents a used PDF byte in one face. The counts and GIDs are indexed by issue number, so values such as `40=125` in the GID column describe that issue only. Every repeated face and byte gave the same drawing fingerprint, width, glyph name, and trace character across the issues in which it appeared. The path fingerprint hashes the compact JSON serialization of the fontTools RecordingPen operations. Widths use the original CFF units.

The PDF text operators supplied the bytes. The effective encoding and CFF charset supplied the predicted glyph IDs, which were checked in order against MuPDF’s rendering trace for every page and face. Only observed positions enter the table. The two reading columns show Khmercode’s single-key table values for the extracted character in Unicode code points. Empty cells indicate no single-key value. Real text still needs multi-key matching and Khmer reordering.

Drawing comparisons scale both outlines to 1,000 units per em, retain the glyph origins and sample each curve in 32 steps. The score is the pixel area of intersection divided by the area of union. The candidate search compares advance and the four bounds, retaining all candidates within 15 units on every measure or the closest by that metric if none qualifies. The best overlap in that shortlist is reported. The descriptive grades are close at 0.98 or above, near from 0.90 to below 0.98 and unresolved below 0.90. A low score can reflect positioning or a different design. It does not authorize replacing a character with the listed candidate. The 9 unresolved Truth-1 positions are 69, 8F, 90, BC, BF, E6, F1, FA, and FE in hex. Truth-5 has 2E, 7B, and 7D.
