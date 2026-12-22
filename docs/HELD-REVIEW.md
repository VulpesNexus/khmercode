# What the held material establishes

22 December 2026

This is the state of 22 December. The [review of 23 December](OUTLINE-REVIEW.md) took up the 309 open positions. It left 172 and gave 213 fonts readings of their own.

Khmercode places 984 font files in 57 layouts. Four further layouts depend on pictures or embedded subsets. The 61 layouts include ten variants and one draft. Counting a separate set of Mac Roman keys for Khek as another layout would count the same font twice.

| Measure | Before | Same 60 layouts after review | Including SraiKhmer |
| --- | ---: | ---: | ---: |
| Readings | 10,537 | 10,549 | 10,693 |
| Agreed | 9,279 | 9,305 | 9,305 |
| Decided by inspection or another explicit ruling | 799 | 825 | 835 |
| Single source | 459 | 419 | 553 |
| Of which catalog alone | 150 | 132 | 132 |
| Open | 322 | 309 | 309 |

A code counts once per layout. The open count concerns observed positions. A lost build may have entirely different keys. [FINDINGS](FINDINGS.md) gives the breakdown and [WANTED](WANTED.md) lists the most useful missing evidence.

## Reading checks

The review covered every starting single-source reading. The two proof lists contain 2,621 records and 7,808 literal matches to the keys under review. Of these, 982 concern 20 open positions and 6,826 concern 54 single-source readings. A match can occur inside a longer key, in a chart, or in a second extraction of one edition. For example, 5,076 occurrences come from two faces in the same chronology. They still count as one publication.

Fourteen formerly open keys gained readings. On Rasmei, × remains open and Ð no longer produces a zero. A 1990s PowerPoint keyboard chart distinguishes LimonSampleStand from the other Limon cuts. On Vihear and Vihear Pnomthom the two keys Ð and Ñ trade places. Jayavarman now reads both forms of ិ៍, two subscripts, and the split vowel in កៅ. ABC’s alternate Ô reads as subscript ញ in three more layouts. CKS still reads it as ភ. See the [rulings](../data/rulings.tsv), [input-only keys](../data/read-only.tsv), and [sources](../data/witnesses/sources.tsv).

Comparing the previous and current tables on the 2,621 saved records gave identical Unicode output at their assigned layouts. This comparison excludes document-specific repairs. It cannot validate a key absent from the sample. The small Khmeroman detector offered the link on 2,500 of 2,561 eligible samples. The denominator excludes raw extractions and the separate Mac Khek group. Short passages and symbol-heavy text can still be missed.

## Font names and documents

- Five ABC Fancy files were restored to the inventory by their drawings. Two builds called ABC-FANCY-11 disagree on L. The [name index](../data/names.tsv) now keeps both candidates. Display cuts do not add independent votes for a key.
- The [Camnet sample archive](https://web.archive.org/web/19980502103910id_/http://www.camnet.com.kh:80/abc/fsample.zip) contains a 1997 Word document with 2,501 main-text characters. Five runs totaling 1,409 characters name ABC-TEXT-18A. These suggest the earlier Zero Space layout. The file itself and the possibility of font substitution remain open. A second document repeats the same short sample under ABC-TEXT-24, ABC-TEXT-22, and ABC-HEAD-08.
- SraiKhmer Normal (catalog 1113, SHA-256 prefix e9f911d8b20a632d) has 139 single keys and five explicit pairs. The 2018 source uses the Windows characters literally. Converting ° to Mac Roman byte A1 first would change ក into អ. U+F000 and U+F002 stay private-use characters. The sheet was checked with the catalog in view, so a matching drawing and entry count only once. The draft needs a keyboard chart or named prose with a matching printout.
- Khmer2 (catalog 541) supplies 31 auxiliary drawings. The [comparison](KHMER2.tsv) gives 29 substitutions and two punctuation keys. Twenty positions differ from Khmer1. The supplement cannot identify a layout in running prose. Two Khmer1 builds also disagree on 7. Keep the font switches and check the exact build.
- ThoeunA1, APSARA, APSARA_2, and AngkorKhmer have face-specific readings. A paste without a font name keeps the family defaults. In ten PDFs, the WinAnsi and Identity-H resources disagree on five Limon keys. The [reader](../js/pdf.js) checks file hash, face, and key, preserves the previous extraction, and warns. Replaying all ten corrected 234 placements. The rule does not apply to a different edition.

## Archive and web follow-up

The inventory examined 135,479 file headers, 1,455 distinct files with PDF signatures, and 61,600 nonempty archive members. It targeted document, chart, and font signatures. A signature is only a lead. Ten files here contained example PDF markers in source code. After 64,221 initial object stream decodes, a second parser resolved all 169 failures in four PDFs. The two additional font names were Helvetica variants. The follow-up accounted for seven oversized files and 101 file-level warnings. Encrypted samples, incomplete transfers, damaged Word 6 bindings, and unexamined installer internals remain gaps. The 166 font programs found only inside a candidate archive already matched the earlier package by SHA-256.

A targeted pass over the large [Internet Archive collection](https://archive.org/details/khmer-fonts) checked 22 PostScript files and five Word templates. Eleven distinct Khmer-related Type 1 headers credit Om Mony. Eight text faces yielded 1,205 close measurements out of 1,214 pairs with FTC TrueType cuts (bounds and width within three units per thousand, area within 2%). Siemreap and Smiemreap failed both fontTools and FreeType loading. Tacteing is ornamental. Two Limon templates agreed with the earlier assignments on all 45 observed character insertions. No macro was run.

A [1999 directory](https://groups.google.com/g/soc.culture.cambodia/c/QVaQMDOzvEo) supplies search terms for ABC’s Mac archive, its two keyboard presentations, Khek’s Mac distribution, and Thy Bun’s PostScript releases. A [1993 proposal](https://www.tug.org/TUGboat/tb14-3/tb40hara.pdf) gives a historical encoding chart. Neither proves the key assignments in a specific commercial release. The [EFEO archive guide](https://www.efeo.fr/ressources/archives-phototheque/archives/informations-pratiques/) and [Courbevoie school history](https://ecolekhmereparis.fr/documents/200601_EDA10_page12_13.pdf#page=2) are institutional leads. A search by commercial name led back to the [catalog’s wanted list](https://www.khmerfonts.info/wanted.php) and [translation specifications](https://apps.des.wa.gov/contracting/04218%20MC%20Avantpage.pdf#page=29). Neither establishes a new key. The six Bizot originals, a matching foundry keyboard, and dated PageMaker, Macintosh Word, or PostScript production files remain wanted.

Five additional Watch Tower daily readers from [2017](https://cfp2.jw-cdn.org/a/e26186/1/o/eslp17_CB.pdf) through [2021](https://cfp2.jw-cdn.org/a/a09824/1/o/eslp21_CB.pdf) cover 650 pages. All 1,545,560 glyph placements use 216 of the 238 positions in the [MEPS table](../data/pdf/watchtower.tsv). The other 22 positions gain no evidence from these readers. The one additional face name is WtCaNotoSerifSemiCondBolIta. Its outlines and widths match WtCaNotoSerifSmCondBoldIta at all 134 shared positions. The [component comparison](WATCHTOWER.md#five-additional-daily-readers) strengthens nine readings. No original font file accompanied the samples. The additional book download matched an existing edition byte for byte.
