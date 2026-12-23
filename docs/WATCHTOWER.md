# The Watchtower (MEPS) Khmer encoding

The Watch Tower Society's Khmer publications embed subsets of its own fonts. The study of 2026-12-20 reconstructed their encoding from 12 public PDFs (2011–2018). *data/pdf/watchtower.tsv* records observed codes, and *data/pdf/watchtower-unseen.tsv* records conjectures. The scripts and folders cited below (*tools/…*, *proof/…*, and the study tables) belong to the separate study material kept with the PDFs and font subsets.

Sections 1 to 5 describe the first sample. Section 6 records the larger survey and its exceptions. The two TSV files combine both studies.

## 1. What was extracted

*tools/extract.py* interpreted the content streams, including Form XObjects, and recorded the font dictionaries, */Differences*, */Widths*, embedded programs, and positions of 1,749,007 displayed glyphs. Two dense pages needed a higher parsing budget in pypdf. The original extraction counted 236 Khmer font objects containing **216 distinct embedded programs** (Type 1C, no subroutines) and 8,849 glyphs. The records are in *data/fonts.json*, *data/subsets.tsv*, and *data/glyphs.tsv*, with programs in *data/subsets/*. Two programs each occur in four PDFs (*bh*, *gt*, *lr*, and *my*). An earlier count of 222 subsets counted the *bh* and *w* extractions twice.

A separate inventory (2026-12-22) found 238 font references across the same 12 PDFs. All pointed to one of those 216 programs by file hash. Comparing glyph names in each half reproduced all 8,849 glyph records and the same 220 MEPS codes. None of the 82 conjectured codes appeared.

## 2. The encoding

**Codes are glyph names.** Every subset names each glyph after its code position (*SOH* = 1, *breve* = 5, *dotaccent* = 6, *x0000* or *927* = 32, *A* = 65 …), and in all 216 subsets each name sits at one code only (*data/names.tsv*). That is the MEPS code. The PDFs do **not** show text by those codes: 229 of the 236 font objects carry a */Differences* array that renumbers the glyphs used from 2 upward (in *fg*, the PDF's code 2 draws glyph *DLE* = MEPS 16), so the bytes of the text are not MEPS codes. A converter must go PDF code → glyph name (*/Differences*, else the built-in encoding) → MEPS code. The ToUnicode maps give the Latin names, hence no Khmer on copy.

**Two fonts per face.** Each of the 15 faces comes as two 8-bit fonts sharing one Khmer repertoire, and words switch between them glyph by glyph.

| Range | Half 01 (codes 1–251) |
|---|---|
| 1–33 | consonants ក … វ (1–29, Unicode order without ឝ ឞ), then ស ហ ឡ អ (30–33) |
| 34–52, 82–95 | subscripts ្ក … ្ធ, then ្ន … ្អ; 44 is the one drawing of ្ដ and ្ត (49 is never used) |
| 53–62 | digits ១ … ៩, ០ |
| 65–81 | ។ (65); Latin punctuation : ; . , ? ! ( ) / - — – (66–81) |
| 97–113 | vowel parts and signs: ិ ី ឹ ឺ ុ ូ ួ (97–103), the right parts of ឿ (104) and ៀ (105), េ ែ ៃ (106–108), ំ (110), ះ (111), the hook that turns ា into ៅ (113), ៈ (116) |
| 117–128 | ‹ › « » (117–120), ៖ (121), a wide ្ញ (124), ៗ (125), [ ] (127–128) |
| 138–151 | independent vowels ឥ ឦ ឧ ឪ ឯ ឰ ឱ ឱ្យ (138–146), ឫ ឬ ឭ ឮ (148–151) |
| 152–159 | ់ ៉ ៊ ័ ៍ ៌ ៏ ៎ |
| 163–234 | a subscript with the vowel below it, in three series of the same 24 subscripts in order (ក ខ គ ង ច ឆ ជ ញ ដ ឋ ឌ ណ ថ ទ ធ ន ផ ព ភ ម ល វ ហ អ): ុ at 163–186, ូ at 187–210, ួ at 211–234 |
| 235–251 | ប៊ ស៊ ហ៊ អ៊ (235–238), ិ៍ (240), wide ្ញ + ុ (251) |

| Range | Half 02 (codes 1–51) |
|---|---|
| 2–34 | consonant + ា, one glyph each, in the order of half 01 (consonant *n* at *n* + 1): កា … អា |
| 38–40 | ្បា ្យា ្សា (the subscripts that rise right of the base, joined to ា) |
| 42, 47 | ញា and ញ without the tail, drawn over a subscript (ញ្ញា, ញ្ជ); 47 is also ពា (see section 5) |
| 45 | ហ៊ា |
| 48–51 | variants: ្រ, the tails of ឿ and ៀ, ំ (the ំ written over a ា ligature) |

ា never occurs alone: it is always part of a half-02 ligature, and a subscript is drawn under the ligature. ោ is េ + ligature; ៅ is េ + ligature + the hook 113; ើ is េ + ី; ឿ and ៀ are េ + the tail.

**One encoding for all 15 faces.** Three checks. (1) The sheets *img/faces_01_*.png* and *img/faces_02_*.png* draw each code in all 15 faces side by side: the same sign in every column. (2) The text check of section 4 counts, per face, the share of letters in known words in runs set wholly in that face: 97–100 % for every face with more than 100 letters (WtCaFormalBook 98.8 %, WtLCCaLimonS1 99.6 %, S6 99.6 %, SongHaBold 99.8 %, FormalBold 99.6 %, S4 98.4 %, R1 99.2 %, RoundedScriptBook 99.6 %, RoundedScriptBold 97.4 % of 455 letters, SongHaBook, F6, R2, R4, F2 100 %; *proof/final/faces.tsv*, per code in *proof/final/face_codes.tsv*). The Outline face appears only as drop capitals (17 letters split from their words), so its 76 % says nothing. (3) The two cuts of a face share every outline but two.

**Exceptions** (none of them a different code assignment):
- The 2011 re-cuts (WtCaFormalBook, WtCaFormalBold, WtLCCaLimonS1, S4) redrew only code 65 (។) and 72 (?) in half 01, narrower (FormalBook 65: 541 → 437 units); S1 only 65. Their half 02 is identical to the 1990s cut. *data/cuts.json*.
- 02:47 is one drawing for two signs, ពា and the tailless ញ; 44 (and 171, 195, 219) one drawing for ្ដ and ្ត.
- ុ also stands for the shifter where the shifter would collide with a vowel above (ស៊ី is written ស + ុ + ី, ញ៉ាំ as ញា + ុ + ំ).
- Two half-02 slots that the order predicts are not used: 24 (ពា; the text uses 47) and 15 (ឍា, rare anyway).

## 3. The table and its three routes

*data/pdf/watchtower.tsv* (*tools/build_table.py*) has one row per code that occurs in any subset: **220 codes, 179 of half 01 and 41 of half 02**. Columns: half, code (decimal and hex), signs in Unicode order, code points, position (how the PDFs store it), method, confidence, number of routes agreeing, the labels of routes (a) and (b), the disagreements, faces, PDFs, and the number of glyphs in the text.

- **(a) Limon drawings** (*tools/cands.py*, *tools/match.py*): each glyph of the eight WtLCCaLimon faces with a held twin (S1 S4 S6 R1 R2 R4 F2 F6) is compared, cropped and scaled, with every glyph and every two-glyph sequence (drawn at its advance, as typed) of the 1995 Limon font of that style, gated on proportions and height relative to the font's ក; the sign comes from Khmercode's Limon table. The Outline face has no held twin (its best matches scatter over S4, S1, S2, S7, R2).
- **(b) Unicode raster match**: the same comparison against about 2,300 clusters per font shaped with HarfBuzz in Khmer OS, Khmer OS System, Khmer OS Battambang, Khmer OS Siemreap, and Hanuman for every face, plus Kh Baphnom Limon of the same style for the Limon faces; labels come from the text shaped. *tools/aggregate.py* sums the votes (*data/routes.tsv*).
- **(c) By eye**: *tools/sheet_eye.py* draws each code in up to six faces beside the two best candidates of each route (*img/eye/*.png*, 19 sheets), *tools/sheet_compare.py* the signs 152–159 beside Khmer OS (*img/cmp_signs.png*). All sheets were looked at except the consonant and plain-subscript ones (*eye_01_001*, *013*, *038*, *051*, *205*, *eye_02_014*), where (a) and (b) agree and the text confirms.
- **Text** (section 4): the share of letters in known words in all runs containing the code.

**Agreement.** Route (a) agrees with the final reading on 170 codes, route (b) on 144; all three plus the text on 133, (a) + eye + text on 37, (b) + eye + text on 11, eye + text alone on 39. Confidence: 194 high, 17 medium-high, 9 medium, none low. The text check confirms 205 codes (≥ 90 % known, ≥ 5 runs), 14 weakly (fewer runs), and does not apply to one (78, /, seen only between digits).

**Where the routes are wrong** (84 codes with at least one dissent, listed in the *disagreements* column): both routes fail on the small signs and vowel parts (97–100, 110, 152–159: no gate fits marks drawn at baseline height in one font and above the line in the other), on the Latin and Khmer punctuation that Limon lacks (117–120, 127–128), on ឫ ឬ ឭ ឮ ឰ (148–151, 144), and on the precomposed variants; (a) took the ូ series as ួ on 187, 190, 191, 208 (the text has ចង្កូត, ថ្ងូរ, បញ្ចូល, ហ្វូង); (b) confuses subscripts of similar outline (្ឋ for ្ទ ្ធ ្ម ្ល ្អ). Both routes read 02:47 as ពា only, which is half the truth (section 4).

## 4. Proof on the text

*tools/decode.py* rebuilds the lines from the glyph positions, splits words at gaps in the ink (0.16 em), translates each glyph through the table with the half of its own font, puts each cluster in Unicode order, and scores the result with Khmeroman's word lists (*tools/score.js*, the measure of Khmercode's *realtext.js*: letters in known words over all letters).

**The order the PDFs store** (*tools/study_order.py*, *data/order_study.tsv*): visual, with one twist. Every zero-width glyph (subscripts below, vowels above and below, signs) is stored **before** the base it sits on: of 70,234 ី, 67,182 lie on the next spacing glyph and 1 on the previous one; the same holds for every mark. េ ែ ៃ and ្រ come before their base, as drawn. Stored **after** the base: the spacing subscripts ្ប ្យ ្ស ្ឃ ្ឈ ្ឍ (marks stored just before them belong to the same base: ដើម្បី is stored ី ដ … ម ី ្ប), ះ, the tails of ឿ ៀ, the ៅ hook (113, zero width), and ំ over a ligature (02:51). Example, *សៀវភៅនេះ*: េ ស ៀ-tail វ េ ភា ៅ-hook េ ន ះ.

**Scores** (*proof/final/scores.tsv*), 1,895,219 Khmer letters:

| PDF | Letters | Known |
|---|---|---|
| bh (2012) | 299,182 | 99.5 % |
| fg (2018) | 42,743 | 99.7 % |
| gt (2012) | 537,409 | 99.5 % |
| hf (2014) | 31,470 | 99.7 % |
| jl (2017) | 57,266 | 99.7 % |
| km (2011) | 16,085 | 99.8 % |
| lr (2014) | 267,820 | 99.6 % |
| lv (2017) | 329,484 | 99.7 % |
| my (2012) | 95,538 | 98.1 % |
| w 2015-01-15 | 63,545 | 99.3 % |
| wp 2011-10-01 | 76,222 | 99.4 % |
| wp 2012-01-01 | 78,455 | 99.3 % |
| **all** | 1,895,219 | **99.5 %** |

**Controls**: the measure moves when the table is wrong. Swapping ន and ល alone drops it to 86.6 % (and the runs with those codes to 83 %); shifting the half-02 ligatures by one consonant gives 85.0 %; shuffling the 33 consonants gives 27.9 % (*proof/control/*). Variants that make no difference to the word lists: ្ដ or ្ត for 44, ឱ្យ or ឲ្យ for 146 (99.49 % either way; 8 letters differ).

**Errors found by the text and fixed** (*proof/v1*–*v4* keep the scores and unknown words of each step):
1. v1, 98.45 %: commonest unknown words *វិញ្ញណ*, *បញ្ជក់*, *សញ្ញ*, *ចិព្ចា*, *សេចក្តីអព្ជោ*. 02:42 had been read ញ; it is **ញា** (វិញ្ញាណ, បញ្ជាក់, សញ្ញា); 02:47 had been read ពា by both routes; over a subscript it is **ញ** (ចិញ្ចឹម, អញ្ជើញ, បញ្ចូល).
2. *សីុ*, *អីុ*: ុ with a vowel above is the shifter (ស៊ី, អ៊ី). v2: 98.64 %.
3. v2's new top unknowns *ញេះ*, *ញក្យ*, *ញេល*, *ញក់*: 02:47 without a subscript is **ពា** (ពោះ, ពាក្យ, ពោល, ការពារ). Rule: 02:47 is ញ when a subscript is written under it, ពា otherwise. v3: 99.47 %.
4. *ម៊ឺន*, *ញាុំ*, *រ៉ូមាុំង*: the shifter written as ុ is ៉ under ង ញ ម យ រ វ ប and ៊ elsewhere; ុ beside any other vowel (not only one above) is the shifter. v4 = final: 99.49 %.
Readings settled by the text from the start: 66 is the Latin colon (*យ៉ូហាន ៥:២៨*, *បន្ថែម:*) and 116 is ៈ (*ទស្សនៈ*, *លក្ខណៈ*, *ឋានៈ*); 113 is the ៅ hook (*សៀវភៅ*, *នៅ*); 148–151 are ឫ ឬ ឭ ឮ (*ឬទេ?*, *ឮ*), 144 is ឰ (*ឰយុកោ*), not the ligatures the routes proposed.

**Remaining unknown words** (*proof/final/unknown.tsv*, with the codes of the run): proper names and book names (ម៉ូថេ, យ៉ូប, ហេរ៉ូឌ, ម៉ាថាយ, ចោទិយកថា, យ៉ូណាស, និក្ខឌីម, យេរីខូរ, អ័ប្រាហាំ, split by the word list), abbreviations of Bible books (*ពេ.*, *សុ.*), words hyphenated across lines (*ដំ-* / *ណើរ*), and spellings the lists lack (បុ័ង, ល្បងល). None points to a code. *my* scores lowest (98.1 %) because Bible stories are dense in names.

**Comparison with known text.** No Unicode edition of these publications is held offline, so the check is against the titles and fixed phrases. The titles decode to the publications' Khmer titles, matching their English ones in the same PDFs: *ទស្សនាវដ្តីប៉មយាម / ប្រកាសអំពីរាជាណាចក្ររបស់ព្រះយេហូវ៉ា* (The Watchtower / Announcing Jehovah's Kingdom), *តើព្រះគម្ពីរពិតជាបង្រៀនយ៉ាងណា?* (What Does the Bible Really Teach?), *សៀវភៅរឿងព្រះគម្ពីររបស់ខ្ញុំ* (My Book of Bible Stories), *សូមស្តាប់គ្រូដ៏ល្អប្រសើរ* (Learn From the Great Teacher), *ក្រុមគ្រួសារលោកអ្នកអាចមានសុភមង្គលបាន!* (Your Family Can Be Happy), *នៅសព្វថ្ងៃនេះ តើអ្នកណាកំពុងធ្វើតាមបំណងប្រាថ្នារបស់ព្រះយេហូវ៉ា?* (Who Are Doing Jehovah's Will Today?), *ព្រះមានដំណឹងល្អសម្រាប់យើង!* (Good News From God!), *កិច្ចបម្រើព្រះ … ខែមករា ឆ្នាំ២០១២* (Our Kingdom Ministry, January 2012). Recurring forms come out whole: ព្រះយេហូវ៉ា 2,172 times, ស្មរបន្ទាល់ព្រះយេហូវ៉ា 23, references such as *(ម៉ាថាយ ៦:៩-១៣)* and *យ៉ូហាន ៣:១៦* (17) with the Lord's Prayer quoted beside them (*ព្រះវរបិតានៃយើងខ្ញុំ*, *ដូចនៅស្ថានសួគ៌ដែរ*). The whole decoded text is in *proof/final/decoded.txt*.

## 5. What a converter needs

1. Read each glyph's MEPS code from its glyph name (through */Differences*), never from the byte, and keep the half (01 or 02) of its font: the same code means different signs in the two halves.
2. Group glyphs into words by gaps in the ink, not by the order of show operators: marks are stored before their base and often move back over it.
3. Build clusters in stream order: pre-posed េ ែ ៃ ្រ and zero-width marks wait for the next base; spacing subscripts, ះ, vowel tails, the ៅ hook, and 02:51 attach to the previous base, together with any marks stored just before them.
4. Emit base, subscripts (្រ last), shifter, vowel, signs. Join េ + ា → ោ, េ + ា + hook → ៅ, េ + ី → ើ, េ + tail → ឿ or ៀ.
5. Rules for shared drawings: 02:47 is ញ with a subscript under it, else ពា; 44 (and 171, 195, 219) is ្ដ after ណ and ្ត elsewhere (or a fixed choice; the word lists accept both); ុ beside another vowel is the shifter, ៉ under ង ញ ម យ រ វ ប, ៊ elsewhere.
6. Latin fonts of the same documents carry Latin text and some punctuation; the Khmer half 01 has its own Latin punctuation (66–81, 117–120, 127–128).

## 6. Second sample (22 December 2026)

The public [Khmer publication library](https://www.jw.org/km/បណ្ណាល័យ/ទស្សនាវដ្ដី/w20120615/) supplied a second sample of 53 PDFs. Of these, 52 used the target faces. Their 1,075 distinct Type 1C programs gave 237 positions in 4,665,470 text placements. Matching charsets across both studies yields **1,289 distinct programs, 47 face stems, and 238 positions** (187 in half 01 and 51 in half 02). Only the first sample supplied 01-139. The new material includes 32 Noto stems. These are embedded subsets.

The [combined table](../data/pdf/watchtower.tsv) retains the original counts and evidence on the 220 older rows. The 18 rows marked “Second sample” account for 7,371 placements in the later PDFs. The methods record readings of drawings and their text, with an additional parallel publication for 02-44. The older Limon and Unicode raster scores apply only to the first sample.

A scan of explicit CFF encodings alone missed positions. Some programs use StandardEncoding or ExpertEncoding. Check every glyph name in the charset and use the actual PDF encoding and Differences to resolve the shown byte. In these samples 02-24 is never displayed with byte 24. A MacRomanEncoding mapping in the songbook takes byte 253 to hungarumlaut (02-10).

| Half | Positions | Evidence and reading |
| --- | --- | --- |
| 01 | 96 | A short ា after ្ប in the name of Spain, four times. This limits the first sample’s rule about ា never standing alone. |
| 01 | 122, 123 | ៕ at song endings and ° after coordinates on maps. The latter occurs 52 times. |
| 01 | 163, 170, 184, 189, 204 | The drawings and text support the earlier predictions ្កុ, ្ញុ, ្វុ, ្គូ, and ្ពូ. The sample for 170 is a single placement. |
| 02 | 24, 47 | The predicted ពា at 24 occurs 1,918 times (1,912 Noto and six FormalBook). All 427 Noto examples of 47 carry a subscript, consistent with ញ. The contextual rule remains necessary for older cuts. |
| 02 | 44 | ស៊ា twice in the spelling of Xhosa. See paragraph 6 in [Khmer](https://wol.jw.org/km/wol/d/r124/lp-cb/402017526) and [English](https://www.jw.org/en/library/magazines/watchtower-study-august-2017/put-on-keep-on-new-personality/). |
| 02 | 58–61 | ្ត, ្តុ, ្តូ, and ្តួ. All 5,132 instances of 58 precede a base. Compare the spelling of ចិត្ត in the [chapter title](https://wol.jw.org/km/wol/d/r124/lp-cb/1102009072). Keep 01-44 distinct. |
| 02 | 66, 67, 74, 75 | Western digits 1, 2, 9, and 0 in the year 1902. |

## Open points and concerns

The [unseen register](../data/pdf/watchtower-unseen.tsv) has 64 positions in half 01 and eight in half 02. Ten positions from the old register have appeared. Eight more lie beyond its original range. The remaining 72 are conjectures within the original ranges. There is no evidence for a fixed upper bound on future extensions.

- **Low**: the codes read partly from the order of their series (the subscript + vowel forms) are confirmed by words for the 42 that occur, but some occur in one to four runs only (166, 169, 187, 190, 197, 206, 211, 213, 233, 234).
- **Low** (first sample) 02:47 and 01:44 are each one glyph for two signs; the rules of section 5 decode the text, but a different rule (for ្ដ/្ត) cannot be told apart by these word lists, which accept both.
- **Low**: the Outline face occurs only in drop capitals (146 glyphs of 27 codes, one PDF); its 23 + 4 codes agree with the encoding on the eye sheets and route (b), but the text says little about it. No held Limon font is its twin.
- **Low**: route (a)'s Limon labels for marks and route (b) in general are weak on these designs (section 3); the table rests on eye and text alone for 39 codes, which is stated row by row.
- The order of signs inside a cluster follows Unicode's rules; where Khmeroman's lists hold a word in another order, it counts as unknown, which keeps the score a lower bound.
- No Unicode edition of these texts was available offline, so the comparison with known text is limited to titles, citations, and fixed phrases.

## Five additional daily readers

The [2017–2021 register](../data/pdf/watchtower-editions.tsv) covers 650 pages and 1,545,560 glyph placements. The readers exercise 216 of the 238 known positions and add one face name. WtCaNotoSerifSemiCondBolIta and WtCaNotoSerifSmCondBoldIta have identical outlines and advance widths at all 134 positions they share. Count their overlap once. Their combined sample covers 169 positions.

Comparing the [subscripts and vowels](../data/pdf/watchtower-components.tsv) strengthens nine of the thirteen original medium-confidence positions. At 166, 187, 190, 191, 194, 195, 201, and 208 both components match exactly in at least one face. At 180 the subscript and a compact short vowel match separately. Positions 96, 122, 170, and 184 still depend on partial or approximate matches. No Unicode assignment changed. The confidence and route counts in the original table describe the first two samples.
