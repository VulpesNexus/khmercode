# Six embedded CAK programs in two PDFs

[CAK-supplement.tsv](CAK-supplement.tsv) records 637 inked positions used 366,590 times. Compared with the 386 rows in `CAK-outlines.tsv`, these samples add 288 distinct combinations of path and advance (12,162 placements). One of the six programs already appears in the reference. The comparison excludes 18,864 blank spaces.

| Sample | Face | Font / CFF object | Inked positions | Exact earlier drawings | Added drawings | Inked uses |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Finance | CAKText1 | 361 / 349 | 121 | 119 | 2 | 194,429 |
| Finance | CAKText2 | 299 / 276 | 105 | 104 | 1 | 8,080 |
| Finance | CAKBig2 | 293 / 274 | 95 | 0 | 95 | 5,460 |
| Business | CAKText1 | 444 / 424 | 126 | 126 | 0 | 152,330 |
| Business | CAKBig1 | 441 / 422 | 81 | 0 | 81 | 576 |
| Business | CAKStyl2 | 304 / 217 | 109 | 0 | 109 | 5,715 |

## One incorrect text key

In Finance, CAKText1 CID 15 (`0x000F`, compact GID 6) maps to U+0018 in the PDF’s ToUnicode table. All 459 occurrences use the exact path and advance of the reference CAKText1 byte `0x31` (path `296d9bb20ac977c1`, advance 381). Both other Finance programs associate this CID with U+0031. The Limon S1 drawing at U+0031 scores 0.995645. Use U+0031 as the legacy key for this CID in this program. The evidence gives no general replacement for U+0018.

## Other findings

- Finance CAKText1 adds CID 57 (U+005B, 364 uses) and CID 129 (U+00D3, two uses). The respective overlaps with Limon S1 are 0.995686 and 0.996171. Its CID 111 (692 uses) shares the `mu1` path previously seen at bytes `0x01`, `0x02`, and `0xB5`. A CID occurrence supplies no new byte placement.
- Finance CAKText2 CID 111 (U+00B5, 45 uses) has a different path fingerprint from the reference at byte `0xB5`. Both advances are 5. The new path scores 0.996928 against the held CAKText2 conversion and 0.996480 against Limon S2. Both scores are identical to the earlier path’s scores at six decimals. The different command sequences give no reason to change the text key.
- Business CAKText1 repeats reference program `cd75bcfb57232f26` with identical counts for all 126 used inked bytes. Business CAKBig1 and CAKStyl2 also use `0x02` for `mu1`, `0x8F` for the left single quote, and `0x90` for the right single quote. These are local assignments. The earlier table contains no CAKBig or CAKStyl face for comparison.

## How to read the table

The Finance fonts use Identity-H. The renderer reports CIDs, which the CFF charset resolves to compact glyph indices. All 217,614 placements agreed with the traced CIDs, and the PDF widths matched the selected CharStrings. The Business fonts use single-byte encodings. All 167,840 placements agreed with the traced glyph indices. These totals include blank spaces. The table retains the PDF’s ToUnicode value separately from the proposed legacy comparison key. Neither column gives final Khmer text.

The matching test uses the reference table’s 16-digit SHA-256 prefixes for recorded drawing commands and the advance in a 1,000-unit em. TrueType scores measure the intersection over union of the ink at a common origin. A blank score means no comparison was made. The scores support particular positions and do not establish font identity or authorship.

PDF SHA-256 digests

- Finance — `23e824a672874b419e5cd2bcd8961d6d9c4759f694e0fa8caea8666fe1b6ddc8`
- Business — `2fcf39974d6e31931baef28bd8bf1ca6d8076d8512333c762f68dd6319a3a94c`
