# AksarJhar in the additional Washington sample

[42 PDFs](Washington.tsv), 159 pages, 78 resource records, 76 distinct embedded programs, and 203,501 AksarJhar placements in the PDF content streams. The sample contains 149 distinct chart positions with ink. Three drawings extend the earlier 164-position outline reference to 167. These are subsets. They do not establish the complete original font or keyboard.

## Program order and code evidence

* TrueType accounts for 183,233 placements. The 70 distinct programs contain 4,013 instances of previously recorded drawings with the same GID, contour signature, advance, and side bearing. Another three drawings occupy previously empty reference positions. No known drawing changes position. The 69 ink-bearing programs are listed by decoded font stream SHA-256 in `original.json`. A 70th program supplies only 14 spaces (wa1878, object 317). It gives no ink evidence for order. `tt-programs.tsv` lists all 72 resource records, including repeated streams. Some programs contain only one known drawing, so this result applies only to the ink actually present.
* Six CFF programs account for 20,268 placements. The comparison pairs operator codes with the renderer and looks up the actual local GID in the CFF charset. For each drawing the script compares sampled contours against the TrueType reference, in the same 1,000-unit em. It uses the four highest raster correlations plus the expected key where available. The largest accepted bidirectional distance is 1.61 units. The comparison tolerates quadratic-to-cubic differences. The contours are not claimed to be byte-identical across formats.
* Four simple CFF programs supply 15,537 placements on 374 observed code rows. The two remaining programs use Type 0 Identity-H. Their renderer traces report CIDs. The compact CFF glyph index is a different quantity. `cid.tsv` lists all 167 observed program/code pairs, including compact indices, over 4,731 placements. The six rows marked as using a key have equal contour scores for 59/70 or 91/165. The recorded key selects the chart position. The two tables in `cid.json` use the full decoded program SHA-256 as the key and the PDF CID as the index. Zero denotes an unattested code. The tables are valid for these exact programs and encoding only.
* wa1248 object 114 has 87 codes and 2,106 placements. wa1476 object 36 has 80 codes and 2,625 placements. CID 1 in both means space (chart 3). CID 3 in wa1476 means the shifter (chart 5) six times. Retain that distinction before handling space.
* `tt-observations.tsv` and `cff-observations.tsv` give the focused TrueType and single-byte CFF findings. The CID case of chart 177 appears in `cid.tsv`. All code and GID columns are decimal. Reported keys are hexadecimal.

## Readings and limits

| Chart GID | Sample | Evidence |
| --- | --- | --- |
| 9 | wa1756 p. 2 and wa1757 p. 2 | Plus sign, one TrueType and four CFF uses. The latter occur after ២១. The CFF and TrueType paths agree at sampled distance 0. |
| 34 | wa1262 p. 1 and wa1757 p. 1 | Both instances use key F within intact Latin spelling sequences, WorkFirst and (ICF/IID). The actual outline is a Khmer form. Restrict Latin restoration to those sequences. No general Khmer reading is established by either placement. |
| 126 | wa1187 p. 52 | Short ឭ (U+17AD). Its body agrees visually with the long ឮ at 149. Its tail lacks the extra terminal stroke. It follows ស្តាប់ where standard spelling would suggest ឮ. Preserve the ink distinction in the evidence. |
| 140 | wa1184 p. 2 | Short ឫ (U+17AB) by form. Long ឬ at 90 adds the terminal stroke. Contexts of alternatives suggest normalized ឬ. |
| 151 | wa1901 p. 1 | Full ញ with fused ៉ in រញ៉េរញ៉ៃ. The visual order ends 75,117,151. The preposed vowel follows ញ៉ in logical order. |
| 177 | wa1173, wa1476, wa1757 | All 34 reported U+F8FF keys have the same CFF drawing. Its distance to chart 177 (្គ) is 0.98 units. The next candidate in the raster shortlist is 46.07. The simple CFF glyph name is apple at bytes 172 and 158, respectively. The CID variant uses CID 168, compact GID 76. |
| 0 and 177 | wa1974 p. 1, object 122 | Both positions report U+FFFD once. The glyph at 0 is missing. Its word is restored editorially only in that edition. Only actual GID 177 supplies the drawing in this resource. Never replace literal U+FFFD as a chart key. |

The independent vowel shapes were compared with a second, Unicode-coded face. That cross-check distinguishes short and long tails. It does not settle the writer's intended spelling. The observed U+03A9 values (32) and tab keys (56) correspond to the Omega key and space, respectively.

## Verification boundaries

The TrueType comparison expands contours, preserves winding and on-curve flags, normalizes to the em, and canonicalizes contour starts and order. For five TrueType pages the renderer also records strokes. On four the fill counts by GID agree exactly with the stream. On wa1574 p. 1 there are 1,855 operator placements and 1,780 fills, plus 537 stroke records. The 75-placement difference survives using the full media box. The totals above use content streams. They do not assert all operators produced independently visible marks.
