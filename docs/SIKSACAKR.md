# Thai quotations in the Center for Khmer Studies readers

## Identification

*ThaichhorSiksacakr* is the upright Thai face and *ThaiitalicSiksacakr* is its italic companion. Both use the same legacy Thai key assignments where they overlap. They set names, quotations, and bibliographical titles. *Chrieng Siksacakr* is a separate Khmer face on the Kampot layout.

In the culture volume, ordinary Thai stands beside Thai written in Khom. The ordinary Thai supplies a check on the words written with *Khomsiamois* and a second face. In the other direction, these pairs identify keys in the two Siksacakr faces that recur in the 166-page reader. Examples in that reader include ทักษิณ ชินวัตร (page 55), เข้าใจ, เข้าถึง, and พัฒนา (page 56), ข่าวพิเศษ in italics (page 67), and จำลอง ศรีเมือง (page 147).

## Counts and checks

The [observed key table](../data/pdf/siksacakr.tsv) gives the extracted key and the first Unicode reading in hexadecimal, followed by occurrence counts in four volumes. Three copies of the reader count once. Spaces have their own rows. The input column records PDF text extraction values, not original keyboard scan codes.

| Volume | PDF pages | Upright positions | Italic positions |
| --- | ---: | ---: | ---: |
| Selected readings on Southeast Asia (NCDD 8708, NCDD 9180, and a third copy) | 166 | 1,214 | 70 |
| Nationalism and identity | 90 | 466 | 544 |
| Religion and practice | 158 | 2 | 0 |
| Culture and identity | 122 | 444 | 271 |

The older survey joined 80 upright spans and five italic spans with a separator between spans. It counted 1,332 and 78 positions including spaces. PDF.js sees 79 upright runs and five italic runs. Removing spacing gives the same sequence in both extractions, with 1,086 upright and 66 italic characters. Every one has a reading. The three copies have identical Siksacakr runs and byte-identical embedded programs for both faces.

The reader uses 61 upright and 28 italic non-space keys. Comparing the CFF subsets with the nationalism volume by glyph name and outline drawing commands gives 50 identical shared upright outlines and 28 identical shared italic outlines, excluding space and the missing-glyph slot. Across all four volumes the totals are 73 upright and 63 italic non-space keys. The religion volume has only two Thai letters (จ and ว) in a discussion of transcription on page 143. It supplies no independent keyboard.

## Reading rules

- Two consecutive เ signs give แ. The ring ํ followed by า gives ำ. Put ุ and ู before a tone mark even when the source draws the mark first.
- Preserve Thai digits and the printed range dash. The italic date on page 61 of the nationalism volume reads ปี ๑๗๗๙–๑๙๗๕. The justified title on page 43 has gaps inside words that other occurrences do not have.
- Preserve spelling differences. On page 147 the reader prints both ติณสูลานนท์ and ติลสูลานนท์. The two forms use different letters.
- In the culture volume, eight isolated upright tone marks on pages 102–105 belong to mixed Khom spellings. Read these with their neighbors before applying the ordinary Thai table. Brackets indicate a Thai-script reading of the Khom passage.

The decoder uses the complete file hashes below, the face names, and the observed keys. It keeps the extracted text on each converted run. A font name alone cannot identify an unexamined encoding. These are partial PDF subsets. The complete original fonts and their keyboards remain unverified.

## Reviewed editions

| Copy | Bytes | SHA-256 |
| --- | ---: | --- |
| NCDD 8708 | 1556572 | `77789aff4707aca66af5c2d7eac3865dbb872cf545830bb47c34f1448e0411df` |
| NCDD 9180 | 1556570 | `c347b416a3d5a4a5a3b23b0eef05b3e5cb52072663de6b4bd59228fb3750741b` |
| Nationalism | 828804 | `05c251541baaaf4c642a49f2b1f38293b17ce86888e5b0dcf23a1789d887081b` |
| Culture | 1409459 | `a53632a37e3f192a0ef6cbfa901d5739ebe4778d63c8e1a1f256bef7b990bf6b` |
| Religion | 1347073 | `037dea9e5dbfe1a0af13484a347fbccd6a98b809356843ea6b4d1788c23cfe25` |
| Reader, third copy | 1589833 | `e807e34ca4e1b1073d730f75944871c351e1e99e0b859b9b0f36dbde252fe2c5` |
