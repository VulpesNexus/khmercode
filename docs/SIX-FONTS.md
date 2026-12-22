# Six font identifications under review

22 December 2026

The [original register](../data/wanted.tsv) preserves the earlier names. These findings supersede the six entries grouped under *Unverified*. A name, a printed design, and an input encoding each need their own evidence.

## Vat Kdol and the unnamed title design

François Bizot’s [*Le Chemin de Laṅkā*](https://archive.org/details/le-chemin-de-lanka/page/n13/mode/2up) (1992, printed pages 17 and 19–20, PDF pages 12 and 14–15) names **six Khmer faces** used by FEMC&T, the manuscript publishing project associated with the École française d’Extrême-Orient. The book discusses PostScript curves and shows a labeled sample of each design. It gives no keyboard chart or individual design credits for this set.

| Face | Reported signs | Groups in the sample | Use |
| --- | ---: | ---: | --- |
| Vat Kdol | 438 | 42 | Manuscript transcription after TK 133 from Battambang |
| Ta Prohm | Unstated | 28 | Covers, headers, and large titles |
| Ta Som | 305 | 35 | Titles and chapter headings |
| Mebon | 305 | 35 | Notes and commentary |
| Srah Srang | 307 | 37 | Revised Khmer text |
| Prah Khan | 152 | 33 | Pali in Khmer script |

The same page names a seventh face, Mangala, for Thai. The [publisher’s series catalog](https://publications.efeo.fr/fr/collections/textes-bouddhiques-du-cambodge-laos-thailande) identifies both books. [Kourilsky and Berment](https://www.unicode.org/L2/L2005/05166-dekalb-gk-vb.pdf#page=6) cite the first volume for the 438 signs under the short name *Kdol*.

The [catalog illustration](https://www.khmerfonts.info/wanted/bizot.png) includes the opening of chapter 4 on [page 87 of *La Guirlande de joyaux*](https://archive.org/details/la-guirlande-de-joyaux/page/n78/mode/1up) (PDF page 79). The heading ច្បាប់ដើម, the rule, the marginal numbers, and the first lines agree. **Ta Prohm** is the probable display face. The four measured letter bodies all favor Ta Prohm over the taller Ta Som, both with and without preserving aspect ratio. This supports a design match. It cannot establish that the covers and heading used an identical digital master.

The initial catalog search also turned up Ang Tasom and the catalog’s Taprum, Thaprum, Taprom, and Taprom New. For the latter four names, corresponding letters in five held builds gave median similarities of 0.622–0.692 across 25 individual Ta Prohm consonants. None supports a new alias.

### Reading the tables

- [Face inventory](../data/specimens/bizot-faces.tsv) separates reported sign totals from the number of groups visible on the page.
- [Printed signs](../data/specimens/bizot-signs.tsv) records 210 groups in reading order, including 40 provisional readings. The other 170 follow the visible shapes and the parallel alphabet sequences. Coordinates are approximate pixels in the archive’s original image PDF, measured from the top left. PDF page 14 is 1,667 × 2,449 and page 15 is 1,707 × 2,487. A group can contain a letter and its marks. Numbers restart on each line. An omission in a sample says nothing about whether the font supplies that form.
- [Vat Kdol variants](../data/specimens/vat-kdol-variants.tsv) indexes 13 distinctions on [printed pages 69–70](https://archive.org/details/le-chemin-de-lanka/page/n59/mode/2up). The letter combinations and editorial signs explain why a simple alphabet would cover so little of the manuscript.
- [Heading comparison](../data/specimens/bizot-heading.tsv) gives the catalog image coordinates and cosine similarity for each letter body. The first pair of scores normalizes width and height independently. The second preserves proportions.

The two original archive PDFs contain 216 and 173 scanned pages respectively, with no embedded font resources. The OCR derivatives cannot recover the original keystrokes. The best next sources are FEMC&T’s typesetting files, printer font resources, or a keyboard chart that identifies the face and version.

## CKS Chhor and ChhorMo.Kha.Sa.

The [legacy catalog](https://khmerword.blogspot.com/2013/02/non-unicode.html) attributes CKS Chhor to Danh Hong and marks it wanted. The embedded **ChhorMo.Kha.Sa.** programs carry a 2005 Michel Antelme notice. Similar names and the common publisher leave the identity open. Neither the [earlier Chhor specimen](https://web.archive.org/web/20060109020404id_/http://www.geocities.com/dnhhng/Chhor.GIF) nor DH Metal Chhor establishes a match.

The [128-position table](../data/pdf/chhormo.tsv) covers four distinct CFF programs and one TrueType program. All 17 TrueType positions recur in CFF. Fifteen have matching ink and two are blank. A seventh PDF repeated an existing subset. The table distinguishes observations about drawings from inferred readings under the existing ABC Zero Space layout for the Center for Khmer Studies.

- Five punctuation marks pass through. At 20 and 2E the advances support a zero-width space and a regular space respectively.
- The PDF maps 8F and 90 to left and right single quotes, which the layout reads as U+17CA and U+17CC. These two byte assignments apply only where the PDF supplies that encoding.
- At B5 the PDF uses Greek mu. The reader normalizes it to the micro sign before conversion. B9 and FE have identical outlines and both read as U+17D2 U+178F.

The table uses the embedded name only. A contemporary CKS font disk or a document identifying the actual CKS Chhor program could settle the attribution.

## U4 Preynokor

The [2011 Selapa list](https://web.archive.org/web/20111003/http://www.selapa.net/khmerfonts/) places U4 Preynokor among Danh Hong’s Unicode fonts. The [2013 copy](https://khmerword.blogspot.com/2013/01/khmer-font-unicode.html) and [2014 list](https://web.archive.org/web/20140320/http://www.selapa.net/khmerfonts/index.php) say **DH Preynokor**. Search both names. The prefix change remains unconfirmed.

One PDF contains three subsets of **Kh-Preynokor**. All 45 distinct drawings match [catalog 157](https://www.khmerfonts.info/fontinfo.php?font=157) at the same glyph IDs, with matching contours and metrics. The main subset retains 43 drawings. Its five multi-character entries agree with the font’s substitution rules. Of its 38 single-character mappings, 35 agree with the direct character map. The other three and one private-use code need [the glyph and its context](../data/specimens/preynokor-157.tsv). Two glyphs map to Latin A. The WinAnsi and MacRoman subsets each assign byte 41 to a further glyph (IDs 337 and 340 respectively) and have no ToUnicode table. This gives four different drawings that can all appear as A. The U4 file remains missing. The older CFC fonts with the Kh- prefix also remain separate.

## Two display specimens

**Khmer Type.** Frédéric Snauwaert’s [archived portfolio](https://web.archive.org/web/20161009170555/http://matterofmanner.com/) credits Equus Design Consultants and describes redrawing a design for construction hoarding. [Luc Devroye’s catalog](https://luc.devroye.org/fonts-64156.html) dates the project to 2012 in Phnom Penh. Eleven consecutive components match the [catalog image](https://www.khmerfonts.info/wanted/snauwaert.png) with similarities of 0.913–0.982. The two images may share an original. ABC-FANCY-05 resembles several letters. The project title provides no installable family name or encoding.

**Handwritten video lettering.** Four pairs of shapes repeat closely in the [wanted catalog](https://www.khmerfonts.info/wanted.php) sample. The strongest external comparison among 14 crops scored 0.819, below the 0.950–0.979 seen within the image. A reused drawing could explain this. The designer, family, and encoding remain unknown.

[Paired shapes](../data/specimens/display-pairs.tsv) gives bounding boxes as left, top, right, and bottom, excluding the last two edges. For Khmer Type the first image is the catalog’s right half rotated 28.5° clockwise with the canvas expanded. The second is [Devroye’s sample](https://luc.devroye.org/FredericSnauwaert-KhmerType-2012.jpg). Both boxes for the handwritten pairs refer to the unrotated catalog image. The comparison scales trimmed masks proportionally to a 24 × 24 grid. The reference collection covers 1,532,705 glyph rasters from 5,032 file hashes. Similarities rank visual candidates only.
