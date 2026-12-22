# Khmer PDF samples and contextual readings

## AksarJhar

The [20-document replay](../data/pdf/aksarjhar-sources.tsv) went from 215 unreadable AksarJhar positions to five after the [first contextual review](../data/pdf/aksarjhar-context.tsv). The table below preserves that intermediate result. The latest review accounts for all five positions and four SymbolMT marks in the same documents. Three missing signs are inferred, two unexplained initials are omitted, and four form boxes are represented by ☐.

The counts refer to replacement characters emitted by the PDF reader, after resolving local subset numbering. They differ from the number of source placements. For example, d22 contains eight extra placements of the V drawing that generated no replacement in the earlier reader. One simple-font Ú in d21 came through as an unknown key and belongs with GID 140. None of the three genuine GID 0 gaps has a drawing.

| Document | Before | After first review | Evidence at that stage |
| --- | ---: | ---: | --- |
| d19 | 1 | 0 | The V at the end of the Khmer run joins R in a Latin face on the same line. |
| d21 | 155 | 2 | On pages 112 and 263 an unexplained F key precedes Khmer text. There are 117 exact matches for the second title without F. |
| d22 | 48 | 0 | The split vowel and the initial of វិល account for the marks. |
| d23 | 5 | 1 | Page 91 probably means ពណ៌ទឹកក្រូច. The missing mark has no ink. |
| d24 | 3 | 2 | Page 20 probably means បុគ្គល twice. Neither missing glyph identifies the subscript. |
| d25 | 3 | 0 | The renumbered subset supplies the caption bracket and two vowel sequences. |

The other 14 files had zero replacements in both passes. Two repeated capitalized headings account for 17 positions on pages 382–393 of d21. Ten undamaged counterparts support អ្វីដែលត្រូវចៀសវាង, including ច. Eight earlier headings support វិធីបង្ការ, with a correction to the final រ. Both require the complete heading. The source’s crossed forms in ឧបសគ្គ and បង្កើត, its raised crosses in place of ់, and the proposed conjunction ឬ require judgment. Compare the output with the printed page when exact transcription matters. The reader warns about these inferences.

### What the parallel passages settle

The reader checks the exact document SHA-256, face, and text before applying these editorial decisions. It retains the raw reading on each changed run and warns about inferences. If the browser cannot verify the hash, the original reading stays in place.

- **d21.** The F key appears before the equivalent of “Family situations” on [page 112](https://www.dshs.wa.gov/sites/default/files/2026-10/22-1830.pdf#page=112) and a running title on page 263. The latter has 117 parallel runs without the initial. For the former, the English heading supports the reading but the initial remains uncertain. Neither proves a general Khmer value for F. Two rows in the [page 313 form](https://www.dshs.wa.gov/sites/default/files/2026-10/22-1830.pdf#page=313) each show two empty squares flanking an X. The four SymbolMT positions are missing glyphs. The boxes reproduce their role. A bracket on page 43 stands for a missing ់ in ស្គាល់. Two stray brackets on pages 139 and 142 have parallels without the bracket.
- **d23.** [Page 91](https://www.dshs.wa.gov/sites/default/files/2026-09/22-1785.pdf#page=91) refers to an orange cap. Pages 87, 117, and 145 support the phrase. The reading មួកពណ៌ទឹកក្រូច restores the missing mark. A subscript ត printed in other occurrences of ពណ៌ទឹកក្រូច also needs correction.
- **d24.** [Page 20](https://www.dshs.wa.gov/sites/default/files/2026-09/22-1828.pdf#page=20) refers twice to a person. The missing subscript belongs in បុគ្គល. Two longer parallels occur on pages 25 and 56. These three editions also use a subscript ត for គ in បុគ្គល, ឧបសគ្គ, and ស្គាល់. Corrections require the complete spelling.

### Forty-two additional Washington PDFs

The [new sample](../data/pdf/review/Washington.md) supplies 203,501 placements and three more drawings. It resolves two differently numbered CFF programs and confirms 34 positions where a reported Apple symbol represents subscript គ. In one program CID 3 selects a shifter. Treating it as a space would drop six marks. The combined record has 167 inked positions and 11 unseen positions.

The sample adds the Latin sequences WorkFirst and (ICF/IID). The short vowel ឭ in ស្តាប់ឭ remains distinct from the standard spelling ស្តាប់ឮ. The reader retains the earlier inferred reading ឬ for the short form ឫ seen between alternatives. In wa1974 a missing glyph follows បុគល in the central label. That edition alone receives the inferred spelling ការថែទាំបុគ្គល. Another glyph in the same resource also reports U+FFFD and has a known outline. A literal replacement character is never itself a key.

## A separate Unicode failure in d26

The [88-page guide](https://www.dshs.wa.gov/sites/default/files/2026-09/22-1963CA.pdf) has a different problem in ten Identity-H resources. The embedded Noto Sans Khmer programs have intact drawings. The PDF maps 11,561 of 108,493 placements to U+FFFD and assigns whole clusters to some single components. Replacing all marked text with the PDF’s ActualText would yield 14,400 replacement characters.

The [164 used glyph IDs](../data/pdf/noto-khmer.tsv) match the order of Noto Sans Khmer 2.004. The character maps and shaping rules independently support every visual component. Regular, Light, and SemiBold match held static outlines. For Bold, 26 of 144 inked glyphs differ by at most one unit from the static build. All 14,244 coordinates match after rounding the variable font’s 700-weight instance.

The worker requires a known program hash, an Identity-H resource, a matching font name, and a damaged mapping. It hands the reader visual components for the entire run. For example, the preposed vowel combines with the right-hand part of ើ in ឆ្លើយ. The reader recovers all 11,561 positions and warns about shaping and spacing. Some word boundaries still need review. These are Unicode subsets and add no legacy keyboard layout.

[Independent shaping](../data/pdf/review/Shaping.md) reproduced 2,970 of 2,986 runs exactly after excluding spaces. The 16 exceptions on pages 38, 46, 77, and 78 involve positional variants and marks split from their bases. The check does not establish word spacing or supply missing bases.

## CAK Text

[Two more publications](../data/pdf/review/CAK-supplement.md) add 288 distinct drawings measured with advance widths. The finance PDF maps CID 15 to U+0018 in CAKText1. Its path and advance match the key 1 in the earlier program. The reader restores that key in all 459 placements, restricted to this program, encoding, CID, and faulty value. [Source register](../data/pdf/review/References.tsv).

The [inclusive education toolkit](https://unesdoc.unesco.org/ark:/48223/pf0000137522) embeds three CAK fonts. All 140 overlapping ink positions match earlier CFF programs in both path and advance. A PDF byte may select different glyph names in different files.

| Face | Object | Used bytes including spaces | Text placements | Newly documented ink positions | Combined ink positions |
| --- | ---: | ---: | ---: | ---: | ---: |
| CAKText1 | 1171 | 16 | 31 | 0 | 131 |
| CAKText2 | 1145 | 125 | 47,652 | 55 | 125 |
| CAKText8 | 1146 | 130 | 434,668 | 74 | 129 |

CAKText1 closely follows Limon S1 across 128 comparable positions. CAKText2 closely follows the held conversion and Limon S2. The screen found no close TrueType counterpart for CAKText8. Its 129 inked codes include all 55 earlier ones. One Limon F4 comparator could not be fully decoded. The [CAK comparison](../data/pdf/CAK-outlines.tsv) records two outlines at B5 in Text1 and distinguishes declared aliases from actual uses. The PDF’s 8F and 90 select quoteleft and quoteright. All three faces already have Limon routing.

## Truth 5

[Six DC-Cam magazines](../data/pdf/review/Truth-DC.md) confirm 135 positions for Truth-1 and 125 for Truth-5 across 933,138 placements. Both faces use the same drawing on 7E and B5 within each face. The 81 division signs belong to Times New Roman. Twelve distinct drawing comparisons remain unresolved.

The [natural dyeing handbook](https://unesdoc.unesco.org/ark:/48223/pf0000163184) contains a TrueType program named Truth5, dated 9 April 1994. The [70 observed codes](../data/pdf/Truth5.tsv) comprise 69 surviving drawings and space. All 69 closely match the held Type 1 Truth15 on normalized contours. The smallest filled-area intersection over union is 0.989611. Wat Phnom T5 shares the 154-slot count but misses that match.

All observed keys agree between the Truth and Limon tables. B5 occurs seven times, and the sample never tests the distinguishing tilde key. Keep the separate DC-Cam Truth-5 lead open. The subset has 84 blank slots and a head checksum discrepancy.

## ABC-TEXT-24

The [UNESCO press review](https://unesdoc.unesco.org/ark:/48223/pf0000191999) embeds ABC-TEXT-24 in object 606. [All 14 used keys](../data/pdf/ABC24.tsv) agree with the held build in outline, advance, and glyph ID. The 19-character running title repeats on 145 pages. Each run is painted twice, giving 2,755 positions and 5,510 paints. Byte 3A supports ្ត in this face, where the related ABC tables would yield ្គ. This confirms a reader distinction. It does not establish which alternate key the original typist preferred or supply an extended passage.

## PhnomPenh95 and UtopiaKhmer

The [Bauhahn review](BAUHAHN.md) adds two charts covering the same 103 labels, earlier proposals, a second copy of N2385, and historical keyboard and conversion notes.

Bauhahn and Everson’s [N2385, pages 4–7](https://www.unicode.org/L2/L2001/01382-n2385-response-to-n2380.pdf#page=4) supplies a rare illustrated crosswalk. The [66 PDF positions](../data/pdf/n2385.tsv) include all 28 used codes in PhnomPenh95 (55 placements) and 38 in UtopiaKhmer (102 placements). All 157 routed GIDs agree with an independent text trace. The table aligns the glyphs with the labels and the examples on the printed page.

The table records 54 candidate readings, including the dotted circle. Twelve positions remain ambiguous or form components. The document assigns sequential local bytes starting at 02 in both resources. For example, PhnomPenh95 byte 02 illustrates both U+17A3 and U+17A2. UtopiaKhmer byte 03 draws a dotted circle. Its 1A precedes the circle and can combine with 1B through 1F for five split vowels. The table leaves ambiguous cells and individual fragments without a standalone reading. The labels preserve the usage of the 2001 paper, including historical proposals and apparent misprints. Neither subset supplies an original keyboard or an authorship credit.

## Other samples

The [media guide](https://unesdoc.unesco.org/ark:/48223/pf0000161309) supplies the ten Khmer numeral positions in UTNormalA and UTBigBold and 16 further positions in UTNormalD. The [CFF register](../data/pdf/additional-cff.tsv) records each resource, its PDF and program hashes, actual bytes, use counts, and routed drawings. It also covers Truth11, APSARA, LmnTTFantBig, Udaya, and four anonymous programs in [N2380](https://www.unicode.org/L2/L2001/01372-N2380-Cambodian.pdf). The register includes the WinAnsi B2 and B3 paths named twosuperior and threesuperior. The counts come from source text operators. A separate renderer verified GIDs where the resource and sequence could be paired. Names shared by unrelated designs cannot settle identity.

The Antelme inventory duplicates the [copy already examined](FONT-LEADS.md#michel-antelmes-inventory). Scanned books and OCR-only text can supply visible comparisons but cannot prove which key produced a shape. No new layout or automatic font alias follows from these samples.
