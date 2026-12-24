# New evidence for incomplete Khmer typefaces

This supplement to the [six-font review](SIX-FONTS.md) and the [wanted list](WANTED.md) separates printed shapes, source codes observed in individual PDF files, and proposed readings. The six Bizot designs remain research subjects. The two projects share the verified Moolkhom and AksarJhar reader changes described below.

## Bizot’s six Khmer designs

Two charts extend the [six named specimens from 1992](https://archive.org/details/le-chemin-de-lanka/page/n13/mode/2up). The [chart index](../data/specimens/bizot-charts.tsv) records **230 cells**. A cell can show several forms, and the same sign can recur in several columns.

| Source and printed pages | PDF pages | Column | Cells | Closest 1992 design | Best on how many of 20 consonants | Median similarity |
|---|---|---|---:|---|---:|---:|
| [*La Guirlande de joyaux*, 233–234](https://archive.org/details/la-guirlande-de-joyaux/page/n171/mode/2up) | 172–173 | k. | 71 | Mebon | 20 | 0.9299 |
| [*La pureté par les mots*, 271–275](https://lao-online.com/all_files/books/B01711.pdf#page=255) | 255–259 | k. | 81 | Mebon | 14 | 0.9076 |
| Same chart | 255–259 | m. | 78 | Prah Khan | 15 | 0.8751 |

The 1996 chart pairs letters with lower forms and shows all ten numerals in both columns. Across the charts there are 79 distinct proposed main readings and 32 distinct proposed lower forms. Of the 230 cells, 179 have a reading supported by the printed label and shape, 42 are provisional, and nine need a distinction between variants. In particular, *Ak*, *Ūk*, and *O, Ao* need a closer reading. An empty lower-form field makes no claim about what the typeface contains.

**How to find a sign.** Count PDF pages from one. Scale the page proportionally to the reference width in pixels. Coordinates run right and down from the upper left, excluding the right and bottom edges. Row numbers include intervening rows with dashes. The label keys abbreviate the transliterations for lookup. The scans supply no source bytes.

**How to judge the match.** The [per-letter scores](../data/specimens/bizot-design-scores.tsv) cover every simple consonant common to all six samples and the three columns. Each comparison uses grayscale ink cropped to the letter body. The 1996 chart required an extra cut near the lightest horizontal band separating the body from the subscript. The table above gives cosine similarity with proportions preserved on a 48 × 48 canvas, allowing one pixel of translation. Fitting each letter to a square independently yields the same three leaders (18, 14, and 15 wins). These scores measure resemblance. They cannot identify a particular font file.

The cuts are unreliable where signs meet or wrap around one another, especially ឃ, ឈ, ញ, យ, រ, and ស. Keeping those six out as a sensitivity check leaves Mebon ahead on 14 of 14 letters in each k. column and Prah Khan ahead on 13 of 14 in m. with proportions preserved. The full results above include the difficult letters.

### Vat Kdol

The [28 examples](../data/specimens/vat-kdol-examples.tsv) locate all 13 distinctions discussed in [*Le Chemin de Laṅkā*, pp. 69–70](https://archive.org/details/le-chemin-de-lanka/page/n59/mode/2up). A normalized component describes what to look for, sometimes only part of a printed group. In particular, examples 7 and 8 isolate the subscript in *kaṃm*. The enclosures and the abbreviated *khñuṃ* remain unexpanded.

Examples 24–27 support the order កិ, កី, កឹ, កឺ in groups 3–6 of the [page 19 sample](../data/specimens/bizot-signs.tsv). Compare the plain cap, single stroke, ring, and paired strokes. Only the second example shares the full letter body clearly enough for a strong whole-shape match. Keep the four readings provisional. These examples cannot establish how many keys produced a group or how many of the reported 438 signs it uses.

### Ta Prohm, Ta Som, and Srah Srang

[Chhom Kunthea’s thesis](https://cdn.angkordatabase.asia/libs/docs/publications/le-r%C3%B4le-du-sanskrit-dans-le-d%C3%A9veloppement-de-la-langue-khm%C3%A8re-sanskrit-and-the-development-of-khmer-language/LE_ROLE_DU_SANSKRIT_DANS_LE_DEVELOPPEMEN.pdf#page=9) embeds *Unicode TaProhm* on PDF pages 9 and 750 (objects 169 and 4421). The two subsets retain 22 distinct inked positions. Eight simple bases could be compared with the named 1992 sample. The loop on the left of យ and the pointed terminals distinguish the later drawings. A search of 1,010 TrueType builds with the same units per em found no exact outline match at the tested glyph or base positions. The incomplete metrics preclude a spacing comparison.

Keep the later font separate. The earlier [chapter heading](SIX-FONTS.md#vat-kdol-and-the-unnamed-title-design) remains a probable Ta Prohm specimen. Ta Som and Srah Srang remain identifiable by the named strips. Neither later chart adds a convincing column for them. An original typesetting file for pages 19–20 with the six resources it references would answer more questions than another scan.

## AksarJhar

The [20 additional Washington PDFs](../data/pdf/aksarjhar-sources.tsv) contain 1,374,786 AksarJhar placements on 994 pages. The counts come from text instructions, so painting the same text twice for fill and stroke does not inflate them. The [440-page guide](https://www.dshs.wa.gov/sites/default/files/2026-10/22-1830CA%28low-res%29.pdf) alone supplies 644,301 placements.

Use the [27 newly observed drawings](../data/pdf/aksarjhar-supplement.tsv) alongside the [original 180 positions](../data/pdf/aksarjhar.tsv), joined by reference glyph ID (GID). The 137 earlier drawings all recur with matching contours and metrics. The [next 42 PDFs](../data/pdf/review/Washington.md) add GIDs 9, 126, and 151. The combined reference now has 167 drawn positions, one space, one missing-glyph slot, and 11 unseen positions (89, 94, 103, 105, 106, 114, 143, 148, 154, 155, and 164).

The new drawings occur 1,153 times. In the initial review, seventeen readings have high confidence and two have medium confidence. Four depend on context (49, 97, 99, and 116), and four were left open (34, 131, 132, and 140). For example, the V key appears in a Latin acronym and in ដំបៅ after a preposed vowel. A fixed substitution could duplicate that vowel.

**Check the embedded program first.** The [first](https://www.dshs.wa.gov/sites/default/files/2026-09/22-1962CA.pdf) and [second](https://www.dshs.wa.gov/sites/default/files/2026-09/22-1963CA.pdf) renumbered PDFs change the GID on 65,977 of 69,844 placements. In the [file-specific index](../data/pdf/aksarjhar-renumbered.tsv), *d25.4258* means sample d25, PDF font object 4258. Its local 9 corresponds to reference 10 and local 88 to reference 108. There is no fixed offset. The index covers only those two PDF versions, identified by SHA-256 in the source list.

TrueType matches use decomposed contours at the same position in the em. Where identical drawings occur at different keys, a source character key disambiguates them. Type 1C resources in d14 and d23 account for 8,253 placements. Their local encodings, glyph names, and approximate path matches add no new drawing. GID 0 and the replacement character remain unsafe as input keys.

The PDF reader uses the 17 high-confidence additions. It recognizes the two reordered Identity-H programs by their embedded SHA-256 and warns about unverified numbering. It accepts both Unicode forms of Omega for the same source key in d14. Three of the context rules handle quotes and diacritics. GID 98 after ណ supplies ៍ (as in អារម្មណ៍), GID 99 can close an opening quote in the same run, and 116 between ចា and ះ gives ចា៎ះ. The follow-up also treats three uses of 116 as probable spelling errors.

The first replay reduced unreadable AksarJhar positions from 11,026 to 215. The [context review](PDF-SAMPLES.md#aksarjhar) reduced 215 to five. Edition-specific decisions account for those five and four empty boxes. The [Bauhahn archive](BAUHAHN.md) also contains AksarJharKS and an italic face. Their relationship to the Washington family remains open.

## Moolkhom

The bibliography of [Michel Antelme’s article on Khmer dialects](https://cdn.angkordatabase.asia/libs/docs/tranet-pb-dialectes-archasie-2005.pdf#page=79) supplies direct evidence for Moolkhom. It even cites both of Bizot’s books. The [50 positions](../data/pdf/moolkhom.tsv) account for 174 placements on PDF pages 79, 80, 81, 83, and 84. Each of the 49 inked positions matches a drawing in the held Moolkhom (catalog entry 1226). The other position is a space. The subsets do not preserve all the original metrics.

The PDF bytes are hexadecimal. The label and held key columns use hexadecimal Unicode points for the extracted label and the key whose drawing matches. The two can differ. The reading column gives individual components before the converter orders them into syllables.

| PDF page | Evidence | Decision |
|---|---|---|
| 79 | The [cover of *La Guirlande de joyaux*](https://archive.org/details/la-guirlande-de-joyaux/page/n0/mode/1up) and [the authors’ title](https://www.academia.edu/99586915/) give ឥតិបិសោរតនមាលា. | In a named Moolkhom run, ÷ gives តិ. Retain ។ in ordinary Kampot. The drawing labeled with an underscore matches the held U+F8FF and reads ឥ here and on p. 80. |
| 80 | The [Center for Khmer Studies catalog](https://library.khmerstudies.org/bib/4261) confirms the spelling of ពិតឥតក្លែងក្លាយ and ព្រះរាជពង្សាវតារខ្មែរ. | The flat-topped ក in ក្លាយ is on î. The existing reading of Ò as subscript ស is supported. |
| 80 and 83 | Object 416 supplies two signs in the middle of Moolkhom words. The second restores [ជីវភាពកសិករខ្មែរ](https://cdn.angkordatabase.asia/libs/docs/tranet-pb-dialectes-archasie-2005.pdf#page=83). | PDF labels R and b correspond to the drawings on € (subscript រ) and ∂ (ភ). Rejoin these runs only when the two-entry encoding, labels, and embedded font digest match. |

The input exceptions apply to Moolkhom. The reader does not register Moolkhom-a as a general alias or change the reverse keyboard. None of these positions settled the six questions then open in the common Kampot table. One is still open ([register](open-positions.tsv)).

## Michel Antelme’s inventory

The [81-page inventory](https://www.aefek.fr/wa_files/antelme_bis.pdf#page=36) contains usable text. The [observed codes](../data/pdf/antelme.tsv) cover 43 positions in six resources. Bytes are hexadecimal. Object and glyph numbers are decimal and local to this PDF. In the pages column, 36x1 means one placement on PDF page 36. The byte counts agree with an independent check of rendered glyph IDs on each page.

| Embedded face | Object | Findings |
|---|---:|---|
| Banthem Aksar Chrieng | 348 | Two of 29 catalog keys occur. Byte 23 gives ឲ four times on pp. 36–39. Byte 2E shows a decorated ៙ once on p. 47. The sequence U+17D9 U+17C9 comes from catalog entry 440. |
| Hora Chrieng | 356 | Seven used bytes, including three beyond the earlier nine. On pp. 40 and 42, 2F supports U+17D1 and A7 supports U+17DC. Byte 30 is a small circle. On p. 47 the discussion concerns a scribal mark, so the catalog reading U+17F0 needs context. |
| ChhorMo.Kha.Sa. | 314 | Four additional TrueType witnesses (4B, 4D, 58, and 67) bring TrueType coverage to 21 of the [same 128 positions](../data/pdf/chhormo.tsv). The eight PDFs contain six distinct programs. Identity with CKS Chhor remains open. |
| Lekh Hora B and Lekh Hora Mool | 359 and 382 | The ten numerals on p. 44 and one cluster on p. 62 match the held originals in outline, GID, and metrics. |
| Khmeradditionnel | 333 | Page 45 gives values 0–8 on 69–71 and 9 on 72 and 7C. The value alone cannot select a Unicode numeral series. Bytes 5A and 62 remain open. |

The full Banthem and Hora fonts and their original keyboard charts remain wanted. These observations support specific readings in the PDF. They supply no general alias or automatic conversion rule.

The 2005 dialect article also shows why PDF bytes alone are insufficient. Hora Chrieng object 422 places ណ្ឌ three times using PDF byte 01 (glyph 38). The same drawing occurs at 4E in the inventory. In Mo.Kha.Sa.Chrieng object 320 all 96 used positions have earlier TrueType matches, although the local PDF bytes differ from their source keys.
