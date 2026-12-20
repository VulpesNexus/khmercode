# Findings

State of 2026-12-20.

## The fonts

The build of 2026-12-19 read 2,369 fonts without Unicode Khmer; 787 of them look Khmer, and it gathered 780 into 40 automatic groups. A rerun of *tools/build.py*, which now also writes the labels of each font one by one, gave the same 40 groups byte for byte.

Eight fonts recovered on 2026-12-20, D. Kanjahn's Khmer Mondulkiri A in its eight cuts, were read by a build of the enlarged corpus: 2,377 fonts without Unicode Khmer, 794 of them Khmer-looking, 787 gathered into 39 automatic groups, the eight new ones into the first, with the ABC fonts. A build relabels every font a little when the corpus grows, since the pictures its basis is drawn from are a sample of the whole corpus, and it numbers its groups anew: 535 of the 38,756 tight labels of the fonts held before changed, and the groups were not the same. So the fonts held before keep the labels of the build of 2026-12-19, and the eight new ones take theirs from the new build; read so, the tables of the 38 layouts found before are unchanged, code for code.

Four more fonts were recovered the same day, Om Mony's Vealsbev New, Tuolkork New, Slakeit New, and Uddong New of 1994, from a copy of 2007 of *cambodianview.com*; Uddong New was not on the list of fonts wanted. A build of the corpus enlarged again read 2,381 fonts without Unicode Khmer, 798 of them Khmer-looking, and put the four in its automatic group of the New fonts; they take their labels from it, the fonts held before keep theirs, and the grouping places the four in `new` by their files, where they agree with the table on 86 to 97 % of the codes. That build also says which fonts it set aside before labeling and why: the TrueType Truth 11 of DC-Cam, a thin slanted monoline face, is set aside as unlike Khmer (a Khmer confidence of 0.28 against the 0.30 required, and one tight Khmer label). Read by eye, it follows Limon, as its Type 1 original does; a grouping row places it there without labels, and it does not vote.

**A name is not a build.** An audit of 2026-12-20 found that the first crawl of the khmerfonts.info catalog had skipped 452 entries as already held because a held font has their name. For 56 of them no held file has the size the catalog gives: they are other builds of the same names. The catalog's download, *download.php?font=ID*, serves a font only when it is asked for from the font's own page (*fontinfo.php?font=ID* as the Referer), and redirects any other request to that page, which an earlier test without it had taken for a refusal. Asked for so, it handed out 50 of the 56; for the other six, and for every font it will not hand out, it answers "Redistribution not allowed". It also handed out 50 of the fonts on the list of those wanted, Vihear Regular among them (*docs/WANTED.md*). So a held font is matched to a catalog entry by size or hash, never by name alone, and a download is asked for from the font's page.

Nineteen of those other builds were read on 2026-12-20, by a build of the corpus enlarged again (2,400 fonts without Unicode Khmer, 817 of them Khmer-looking); the fonts held before keep their labels, and the 19 take theirs from it, as before. Fourteen are Limon cuts in the catalog's own builds, 13 made with Fontographer 4.1.5 on 2002-02-28 and Limon F1 with FontCreator 6.0 in 2010: they have the codes of the held cuts of the same names, with other outlines. Ten are placed in `limon` (0.88 to 0.98); LimonF7 (0.82), Limon F1 (0.78), the display face LimonF4 (0.63), and LimonS2 (whose labels read អ on ), where Limon has ប) are taken out by the test of fit, as their held namesakes are. Prum Toch and two Apsara Thom builds join `thom-toch` (0.92, 0.87, 0.88). Vihear Regular (Om Mony, 1992; PostScript name *Siemreap Regular*) was grouped by the build with Kuhear, Pnomthom, and Sampeuv, and its drawings follow Kuhear on 54 of the 57 codes on which Kuhear and FTC differ, the upper half among them; it is placed in `kuhear` (0.92), its catalog table agreeing with that layout on 97 % of 202 codes. Bayon of 1992 (Om Mony, Fontographer 3.5 of 1992-05-15), not the held Bayon, draws ៛ on $, ឭ on %, × on +, and ំ on ?, as the New fonts and not Baidok, and nothing of FTC's that tells it from New: it is placed in `new` (0.91).

Regrouped by hand (*data/grouping.tsv*, with the reason for every row) and then tested font by font, 674 fonts are placed in 39 layouts (*data/fonts.tsv*); a 40th layout, Courbevoie, follows no held font. Another 24 fonts are known from pictures only, or, for the two Type 1 Truth fonts, from drawings of files the outlines do not read (*data/fonts-charted.tsv*). A font stays in its layout when its labels agree with the layout's table on 85 % of the codes both give, with no letter that differs but for the pairs one stroke apart that the labels are known to confuse (ឪ ឳ ឱ, ឧ ឩ, ឫ ឬ, ឭ ឮ, ម ឞ). Four fonts whose drawings the labels misread are placed by eye and do not vote: Khek Battambang and @Battambang Khek, Sekmeas08, and the TrueType Truth 11. 137 Khmer-looking fonts are not placed; *data/fonts-unplaced.tsv* says why for each: 110 agree with the nearest table on less than 85 % of the codes (display, italic, and Macintosh faces mostly, whose labels are noisy), 18 differ from it on a letter, 7 are the display faces Limon F4, ABC-FANCY-4, CHHAY STYLE 4 and their copies, which no layout fits, Khmer1 draws only the lower half, and PHAN RAVI R1 fits each Limon form on 74 to 76 % only. Eight fonts of the corpus draw no Khmer at all and are left out of the listings, each by a *notkhmer* row of *data/grouping.tsv* that says what it draws: the four BC I25 barcode fonts, Compacta Light BT, and the Jokerman, Smudger, and University Roman Alts LET faces.

A document names its font only by its name, and 33 names stand for files in two layouts or more, all of ABC: ABC-TEXT-01, 04, 05, 07, 08, 15, and 19 are both Windows ABC and Macintosh conversions; ABC-TEXT-06, 10, 12, 13, 16, and 17 also have a 1994 build; and 19 zero-space names (ABC-FANCY-01A, ABC-TEXT-05A, and the rest) have both a 2000 build and an earlier one. *data/fonts.tsv* names the other layouts in its last column.

## The witnesses

Each code of a layout is weighed by families of witnesses: the drawings (the labels of *tools/build.py*), the readings by eye of eleven sheets, the readings of fonts known from pictures, the KhmerOS converter (*fontdata.xml* of SVN revision 119), the PAN Localization tables, the Teuk Trey tables, the per-font tables of khmerfonts.info (counted as a family, kept outside the repository, and recorded here only as whether they confirm each code), and two makers' tables. *data/witnesses/* holds the converted tables; *data/witnesses/sources.tsv* says which table speaks for which layout.

- **Copies.** The PAN tables of ABC, the zero-space ABC, Limon, and FK give the same sign as the KhmerOS ones on every Khmer code both have (126, 125, 123, and 132 codes), and the FK pair shares the KhmerOS slip on ë and ü, which the drawings and the catalog have the other way round. PAN and KhmerOS count as one family for these four; for Khek, where they differ on ten codes (the subscripts ជ and ផ among them), they count apart.
- **The catalog of khmerfonts.info is not a copy.** Its converter's code was ported from KhmerOS, but its tables were made font by font from the glyph names: it fills about 43 codes per layout that KhmerOS leaves out, does not share the KhmerOS errors on Truth Á, on FK ë and ü, or on the Khek subscripts, and writes the glyphs Unicode lacks by their names. It counts as a family of its own. A reading of it counts when most of the member fonts it holds give it, and two at least where it holds more than three: one font's extra glyph is no reading of the layout.
- **Teuk Trey** names each glyph (c_ka, s_nio_de_nio, grv_aa…): each name stands for one sign throughout, read against the tables of the same fonts. Its tables differ from both KhmerOS and the catalog in their own places and count as a family.
- **The two KhmerOS releases.** The released 1.5.1 differs from SVN revision 119 (2008-09-08) only on Rasmei î, which it gives as À; revision 119 gives ៀ. The font draws the right part of ៀ there (À draws the digit 5), so revision 119 is the one used; the json the earlier tables came from had followed 1.5.1 there, and had also mended Truth Á and Baidok G.
- **Lin Chear's ABC table** of 2004 was set aside: it writes several subscripts as letters (H, §, ©) and holds stray values, and it disagrees with the other tables on 9 of the 118 codes they share.
- **The Paeak Khmer table** from Ekreach New to Aksor Khmer was used as a witness for Aksor, through the New table: on the 146 pairs both tables hold, 137 agree.
- **Fonts known from pictures.** The old catalog, at selapa.net, drew charts of the codes of its fonts in 2011 and images of their characters in 2015 to 2018, and the Wayback Machine kept them for fonts of which no file was found. Those of 22 fonts that follow a layout were read cell by cell by this work (*docs/METHOD.md*): the six missing fonts of Pierre Thivet, the four Apsara fonts of Sipar, three Chrieng fonts, seven fonts of Om Mony's Macintosh series of 1992, Vealsbev of 1993, and Khmer Courier Jyf. The catalog handed out the files of 14 of them on 2026-12-20, the six Thivet fonts, the seven of 1992, and Vealsbev; they are held and not yet read, and their charts stay witnesses until they are. With the two Type 1 Truth fonts, drawn from their files, they are a family of witnesses, *charts* (*data/witnesses/charts.tsv*), and are listed in *data/fonts-charted.tsv*. Each follows a held layout but Khmer Courier Jyf, which gives a new one, Courbevoie. The charts of Hora Chrieng and ChriengCKS-RegularAlternate show a calendar face and a companion of alternates, no layout of text. The catalog files several of them under other layouts: the Apsara fonts of Sipar and ChriengCKS-Regular are Limon, not Apsara, and Vealsbev, filed under Baidok, is New, as its own tables say.
- UniType's *Khmer.map* and the KSCII and Arun TECkit maps of Bauhahn were converted or read but speak for no held font (the UT and Arun fonts are not held) or were not parsed (KSCII's map is built of several passes of rules). The keyboard drivers give keys and bytes, not signs, and were not used as witnesses.

## The layouts

Every code of a table is graded (*data/layouts.json*, `grades`): *agreed* when two families or more give the sign and none another, *single* when one family alone gives it (`singles` says which), *ruled* when the families disagreed or a decision was needed (each in *data/rulings.tsv*), *open* when it could not be settled (left out of the table, listed in `open` with the reason). `catalog` lists the codes the catalog's tables confirm and those they contradict.

| Id | Layout | Fonts | Codes | Agreed | Single | Ruled | Open | Draft | Single codes rest on |
|---|---|---|---|---|---|---|---|---|---|
| `abc` | ABC | 44 | 176 | 153 | 19 | 4 | 17 | | catalog 12, KhmerOS 4, Teuk Trey 3 |
| `abc2` | ABC, 1994 form | 63 | 203 | 173 | 20 | 10 | 1 | | catalog 13, KhmerOS 6, drawings 1 |
| `abc3` | ABC-TEXT-24 | 1 | 165 | 149 | 12 | 4 | 0 | | catalog 7, KhmerOS 5 |
| `abc-zwsp` | ABC Zero Space (2000) | 26 | 163 | 145 | 13 | 5 | 33 | | KhmerOS 6, catalog 4, Teuk Trey 3 |
| `abc-zwsp-1996` | ABC Zero Space (1996 to January 2000) | 44 | 163 | 140 | 22 | 1 | 28 | | catalog 11, drawings 11 |
| `abc-zwsp-mondulkiri` | Mondulkiri A (ABC Zero Space) | 8 | 168 | 154 | 11 | 3 | 0 | | catalog 11 |
| `abc-mac` | ABC for the Macintosh | 19 | 171 | 119 | 51 | 1 | 19 | | catalog 50, drawings 1 |
| `limon` | Limon | 117 | 183 | 159 | 21 | 3 | 16 | | catalog 10, Teuk Trey 5, KhmerOS 5, drawings 1 |
| `apsara` | Apsara and Vorleak | 9 | 156 | 137 | 15 | 4 | 1 | | catalog 15 |
| `sekmeas08` | Sekmeas08 | 1 | 96 | 0 | 84 | 12 | 0 | draft | readings by eye 84 |
| `limon-b` | Limon, UT and Mrt fonts | 26 | 172 | 137 | 26 | 9 | 29 | | catalog 16, drawings 10 |
| `truth` | Truth (Wat Phnom T3, Truth-1, Truth-5) | 2 | 164 | 131 | 18 | 15 | 0 | | KhmerOS 13, catalog 4, drawings 1 |
| `khek` | Khek | 63 | 184 | 155 | 14 | 15 | 5 | | catalog 9, PAN 2, KhmerOS 2, Teuk Trey 1 |
| `new` | Ekreach and the New fonts | 57 | 192 | 151 | 27 | 14 | 9 | | catalog 20, Teuk Trey 7 |
| `baidok` | Baidok | 2 | 169 | 146 | 15 | 8 | 4 | | catalog 10, KhmerOS 4, drawings 1 |
| `kuhear` | Kuhear, Pnomthom, Sampeuv | 2 | 221 | 141 | 72 | 8 | 4 | | catalog 72 |
| `ftc` | FTC | 51 | 161 | 143 | 11 | 7 | 6 | | catalog 10, readings by eye 1 |
| `ftc333` | FTC333 | 2 | 170 | 145 | 22 | 3 | 7 | | catalog 20, drawings 2 |
| `kaohkong` | Kaoh Kong (Khmer Smart Writer) | 27 | 184 | 152 | 27 | 5 | 4 | | catalog 23, drawings 2, KhmerOS 2 |
| `fk` | FK | 4 | 193 | 176 | 6 | 11 | 0 | | catalog 3, KhmerOS 3 |
| `rasmei` | A Rasmei Kampuchea Text | 1 | 202 | 145 | 50 | 7 | 3 | | KhmerOS 46, drawings 4 |
| `cfc` | CFC Kh- fonts | 31 | 167 | 136 | 30 | 1 | 4 | | catalog 23, drawings 7 |
| `thom-toch` | Prum, Thom, and Toch | 19 | 181 | 154 | 20 | 7 | 11 | | catalog 10, readings by eye 10 |
| `jayavarman` | JAYAVARMANHead | 1 | 126 | 0 | 126 | 0 | 10 | draft | drawings 126 |
| `upp` | UPP | 8 | 153 | 140 | 13 | 0 | 5 | | catalog 12, readings by eye 1 |
| `ts` | Datagraphic TS fonts | 10 | 140 | 125 | 15 | 0 | 2 | | catalog 14, drawings 1 |
| `cjt` | KhmerM and KhmerR CJT | 7 | 242 | 174 | 67 | 1 | 2 | | catalog 66, drawings 1 |
| `cic` | CiC Khmer | 6 | 174 | 156 | 14 | 4 | 5 | | catalog 14 |
| `kampot` | Kampot and Moolkhom | 4 | 195 | 170 | 19 | 6 | 7 | | catalog 19 |
| `aphnom` | ABaphnom and other A fonts | 5 | 158 | 121 | 37 | 0 | 3 | | catalog 36, drawings 1 |
| `letter` | Khmer Letter | 2 | 153 | 141 | 11 | 1 | 7 | | catalog 9, drawings 2 |
| `angkor` | Angkor and Jay Varaman | 2 | 239 | 193 | 44 | 2 | 1 | | catalog 42, readings by eye 1, drawings 1 |
| `preah-vihear` | Preah Vihear | 1 | 201 | 113 | 82 | 6 | 0 | | catalog 82 |
| `kscii` | Mondulkiri K (KSCII) | 2 | 194 | 168 | 21 | 5 | 1 | | catalog 16, drawings 5 |
| `aksor` | Aksor Khmer | 2 | 213 | 163 | 39 | 11 | 3 | | catalog 37, drawings 1, Paeak Khmer 1 |
| `vri` | VriKHmer | 2 | 164 | 136 | 23 | 5 | 3 | | catalog 22, drawings 1 |
| `cks` | CKS Moul | 1 | 175 | 89 | 85 | 1 | 0 | | catalog 84, drawings 1 |
| `gocambodia` | GoCambodia.com | 1 | 160 | 138 | 20 | 2 | 1 | | catalog 19, drawings 1 |
| `anlongvill` | Anlongvill | 1 | 152 | 135 | 16 | 1 | 3 | | catalog 15, drawings 1 |
| `courbevoie` | Courbevoie (Khmer Courier Jyf) | 0 (1 known from pictures) | 134 | 123 | 11 | 0 | 0 | | catalog 11 |

In all, 6,977 codes: 5,526 agreed, 1,249 on a single family, 202 ruled; 254 codes are left open. A layout is a draft when most of its codes rest on a single family: Sekmeas08 (readings by eye) and JAYAVARMANHead (drawings). Kampot and Moolkhom was a draft on its drawings alone until the chart of Chrieng Siksacakr, which draws Kampot's outline on every code both have, and the catalog's table of that font joined them: 170 of its 195 codes are now agreed. The single-font layouts other than these rest on two families, the drawings and the catalog, for most codes; their single codes are mostly the catalog's alone, in the upper half that one font fills. Courbevoie rests on the catalog's table of Khmer Courier Jyf and the reading of that font's images, which agree on every code; its 11 single codes are the catalog's sequences.

The charts changed these codes of the layouts that were there before; every other code of every layout is as it was, and so is every grade:

- `letter`: © is no longer read as ៙ but left as the Latin © (ruled by the six Thivet charts and the drawing of Khmer Normal Letter); N ឍ, i ្ឫ, u ញ, v ប, µ ៚, ¹ ៚, Ø ្ម, ß ្វ, and ÿ ៈ, the catalog's alone before, are agreed by the charts.
- `ftc`: , is the comma it draws, not ់ (ruled by the seven Om Mony charts and the depth of the held fonts' glyph).
- `limon`: € is open, the fonts drawing >, …, ៕, or កា there; ¤ ្ញុ, KhmerOS's alone before, is agreed by the Truth fonts. The TrueType Truth 11 joins its fonts.
- `new`: ° ប៉ៅ and ½ វ៉, the catalog's alone before, are agreed by the chart of Vealsbev; the four New fonts join its fonts and change no code.
- `abc-zwsp`: * is left as the asterisk most of its fonts draw (the catalog's ☆ named the starred faces), and - stays _, now ruled: every held font draws a bar on the baseline.
- `kampot`: ` Å Ò Ú ß are the subscripts ្ឈ ្ឍ ្ស ្យ ្ប, not the letters, by the depth of the glyphs; # is ឲ alone, not ឱ្យ; @ ¥ æ è are open, the readings of Kampot and of Chrieng Siksacakr's table differing on look-alikes or the fonts differing; 92 codes are added from the chart and the catalog's table of Chrieng Siksacakr, 73 of them agreed by both and 19 the catalog's alone (43 of the 92 were open before, read too weakly by the drawings); and the other 97 codes, which the drawings alone gave, keep their sign and are now agreed.
- `truth` is renamed for what it is; none of its codes changed.

The 19 fonts of the catalog re-check changed these codes; every other code of every layout is as it was, and so is every grade:

- `kuhear`, which Vihear Regular joins: Vihear Regular draws FTC's ្ថ on / and ឯ on S, where Kuhear draws ្ង and សា, and ហ្នឹ on â, where Kuhear draws ហ; on ‚ Kuhear draws ឪ and Vihear Regular another sign, which its catalog table reads ឱ. Pnomthom and Sampeuv, not placed, side now with the one, now with the other. These four codes, agreed before, are ruled open. % stays ្ឋ, now ruled (the subscript FTC draws there, ruled ្ឋ in `ftc`; the labels of Vihear Regular read ្ធ), and Ç stays ្ឈា, now ruled by the depth of the glyph against the labels' ឈ. z ឋ, } ខ្ញុំ, ² រា, ¾ លា, ¿ យា, Ã ្សា, Æ ្ឃា, and š +, the catalog's alone before, are agreed by the drawings of Vihear Regular. On Z, Vihear Regular draws FTC's ្ផ, the three others ្គ; it stays ្គ, agreed by the catalog's tables of both placed fonts and the drawings of Kuhear.
- `thom-toch`: á stays -, but rests on the catalog alone: the labels of the two new Apsara Thom builds, like those of the held one, read their short bar above the line as ៑, so the drawings no longer agree by 80 %.
- `limon`, with ten of the Limon cuts, `new`, with Bayon, and `thom-toch` otherwise change no code.

Families of layouts that a text cannot tell apart are recorded (`family`) and detection is judged by them: the seven forms of ABC; Limon with its UT and Mrt form, Truth, Apsara, and Sekmeas08; the New fonts with Baidok; FTC with FTC333 and Kuhear; FK with Rasmei; Angkor with Preah Vihear.

## The regrouping

- **ABC** splits six ways, besides the Macintosh form. The 1994 fonts (ABC-TEXT-1 to 13, the spelled-out names, ABC-TEXT-06 and 11) draw only the right part of ឡ on L, typed after T: the KhmerOS abc2 table, followed by 63 fonts, not 2. ABC-TEXT-24 has ៌ on ·. The zero-space fonts have an invisible space on the space bar and a space on the full stop; the builds of December 2000 put ្ត on ¹, the builds of 1996, 1997, and January 2000 keep ខ្ញុំ there, as plain ABC (the change is the one Teuk Trey 2.00's notes describe for Ctrl+Alt+Shift+1). D. Kanjahn's Khmer Mondulkiri A fonts (SIL, 2002 to 2004, eight cuts) follow the earlier zero-space builds on every letter, ខ្ញុំ on ¹ and nothing on ` among them, and agree with their table on 93 to 97 % of the codes; but they put the full stop on / and the comma on ¿, the other way round from ABC, and fill an upper half of their own: the Latin digits 1 to 9 on • – — ˜ ™ š › œ ž, « » on “ ”, ៚ on ¸, ័ on î, and ៝ ឝ ឞ ៙ on è ê ì û. Where some earlier zero-space builds draw signs on those codes, the two disagree (˜ is ៸ there and 4 here, “ ឪ and «), so Mondulkiri A is a layout of its own in the ABC family.
- **The Macintosh editions.** Fonts converted from the Macintosh show their glyphs at the characters their Mac bytes are in Mac Roman. The Khek faces of the second Khek group, read so, agree with the Windows Khek table on 98 to 99 % of their codes: the Mac editions of Khek keep the bytes, and their text is converted with the Khek table once read by its bytes (a newspaper typeset on the Mac reads 95.9 % right by its bytes and 74.6 % read as Mac Roman characters). The ABC fonts converted from the Macintosh agree with no Windows table in their upper half, read either way: ABC for the Macintosh is a layout of its own, keyed by its Mac bytes.
- **Limon** has three forms beside Truth. The UT Computer Center faces (UT, Mrt, LimonFant, LimonRound, LimonSample) swap ឪ and ឧ between ] and «. The APSARA, VORLEAK, and NORLEAK fonts put ឫ ឬ ឭ ឮ ៖ on the shifted digit keys, as PAN's Apsara and Vorleak tables do. Sekmeas08 has signs of its own there. Chhay, KhmerSmart, and the other Sekmeas fonts follow Limon. The two automatic Limon groups differ only on codes some fonts fill, and were merged. Known from their charts, Xavier Dupré's Apsara fonts for Sipar (Light, Regular, Medium, Bold) and ChriengCKS-Regular follow Limon too, not the APSARA fonts their names recall: Latin digits on ! # $ % & * ( @ ^, ប on ). Like DC-Cam's Truth 11 and Truth15, they draw « » on { } where Limon S1 draws “ ”, a difference of fonts within the layout, which stays ruled “ ”; the Sipar fonts also draw ៕ on ~ and ÷ on È, the Truth fonts ៕ on ¼, and Truth 11 ligatures on 80, 81, and 8D to 90 (កា គា ភា មា យា ្យា) and ៚ ៙ on 9D and 9E, each one font's or one maker's and not the layout's.
- **Truth** is the layout of Wat Phnom T3 and of the Truth-1 and Truth-5 faces seen in texts, and is named so. Wat Phnom T3 draws signs, not digits, on $ & ( * @ #, as the catalog's tables of the other Wat Phnom faces have them; real Truth text decides ~ (្ម, typed so in the texts set in Truth-1 and Truth-5, where Wat Phnom T3 draws ្ហ) and Á. Three files of DC-Cam's Truth fonts are held: Truth 11 as a Type 1 file of 1999 and as its TrueType conversion of 2004, and Truth15 as a Type 1 file of 2000. They are not of this layout: they follow Limon, with Latin digits on the shifted digit keys, the Limon logo on ~, ្ម on µ, « » on { }, and ៕ on ¼ (Truth 11 144 of 148 codes, Truth15 144 of 147, against 135 of 147 for `truth`). The texts set in Truth 11 read alike with either table, since they never type the codes that tell them apart. The Truth-1 and Truth-5 faces themselves are not held.
- **Baidok** is not the New layout: Baidok3D, the font of the KhmerOS table, differs from the New fonts on a few codes of the upper half. The New fonts, Ekreach among them, are the New layout, and so are the four recovered on 2026-12-20 and Vealsbev of 1993, known from its chart: ៛ on $, ឭ on %, × on +, ំ on ?, which tell New from Baidok. The catalog files them under Baidok, but its own tables of them agree with New on more codes. Vealsbev New draws a full stop on ÿ, where the table has ញ; the other three draw nothing there.
- **Courbevoie** is a layout of its own, read from the catalog's 143 images of Khmer Courier Jyf: monoline, nearly monospaced, with ឬ ឮ ឫ ឭ typed as ប or ព and a tail (b@, p@), and ៅ as ា and a hook (àù). No held font agrees with it on more than 46 % of the codes.
- **FTC** has two forms on E8 to FF: FTC111 and ICS01 draw ornaments there, FTC333 copies of other signs, and ្ញ on í where the others draw ៉. FTC333 is a layout of its own. Kuhear, Pnomthom, and Sampeuv have FTC's lower half and an upper half of their own. Om Mony's Macintosh series of 1992 (Cwhrungs, Chrungs, Cmhrungs, Lmumphat, Llumphat, Lhumphat, and Kbachmool), known from charts of Windows copies, follows FTC, not FTC333: ” on í and រ្តិ៍ on ø. The catalog files them as Macintosh fonts but keys its tables of them by the characters of Windows.
- **Khmer Letter** has six more faces known from their charts, Pierre Thivet's Title Letter, Title Chrung, Bold Kveak, Bold Kbach, Normal Kveak, and Bold Chrung, which draw the layout's sign on every code but ©, a Latin ©. **The zero-space ABC** of December 2000 has Mo.Kha.Sa.Chrieng, known from its chart, with an upper half of its own (C0 to FF).
- **FK** and FK2 differ only on ü and Ó by their drawings (the KhmerOS team noted "FK2 (font differ from FK1)"); FK2 draws a different glyph on ü, but no other code differs, so they stay one layout, with ü read by FK1's drawing. A Rasmei Kampuchea Text follows FK's lower half with its own upper half, as stated.
- **Prum, Thom, and Toch** are one layout, with the two italic Thom faces of their own group. JAYAVARMANHead 1 differs from them on some 20 codes and is a draft of its own. Angkor and Jay Varaman are one layout; Preah Vihear differs from them on 25 codes, letters among them, and is a layout of its own.
- The CFC Kh- fonts, the Datagraphic TS fonts, the KhmerM and KhmerR CJT fonts, Kampot and Moolkhom, Mondulkiri K, the Khmer Letter set, UPP, CiC (its two automatic groups differ on ç alone), Kaoh Kong, Aksor Khmer, VriKHmer, and the ABaphnom and other A fonts (with AReaseyRoman and ASophorn from a mixed group) are layouts of their own. The mixed automatic group of VriKHmer, Limon F1, the Chhay styles, the Mrt and UT Big faces, and three ABC fancy faces was sorted font by font.
- **Battambang Khek** formed a group because the labels misread its angular drawings, its digits one place off among them; read by eye, the digits are Khek's. It is placed in Khek without voting. Sekmeas08 the same.

## The rulings

*data/rulings.tsv* holds 249 rulings, each with the sign chosen, the witnesses for and against, and how it was decided: 60 by a clear majority of families against one, 66 by eye in this work (the drawings large beside the candidate signs, in the work folder's *hunt/rulings/*, or the charts of fonts known from pictures beside a held font, in its *hunt/charts/sheets/*), 16 by the readers of the sheets, 7 by real text, 37 where the drawing is a Latin sign that looks like a Khmer one (”, ’, ÷, /, -, 0 against ៉ ់ ៖ ៸ ៑ ០), 28 among Latin signs only, 12 between a letter and its subscript by the depth of the glyph below the baseline, and 23 others (sequences, codes no held font draws); 35 rulings leave a code open. The notable ones:

- **FK**: the KhmerOS sequence u p → ញ is removed: FK writes ពា as u p (ពាក់, ពេល, ពាណិជ្ជ), about 1,600 times in the FK texts, and ញ over a subscript is the converter's rule. ë is ឪ and ü is ឳ: the curl of the top comes back down on ë and rises to a flag on ü (the drawings and the catalog, against KhmerOS and PAN). ˜ is ប៉ and ™ is ុំ, by eye.
- **Truth**: ~ is the subscript ម (46 times in the Truth texts, those set in Truth-1 and Truth-5) and Á the subscript គ (348 times); b¤ is ឬ (370 times), so the KhmerOS sequences with ¤ and £ stand against the catalog's; - is the hyphen (72 times), not the ៑ the labels read.
- **Khek**: ¹ is ្ផ and Ø and ‚ are ្ជ (KhmerOS has them the other way); J is ពា, not the ញ the drawings and the catalog name: the glyph is ញ without its tail, and Khek texts write ពាក់ and ព្រោះ with it. The same holds for J in the New fonts and in Baidok.
- **Kaoh Kong**: Í is ឳ by eye (the labels read ឪ), ½ is ុះ, ­ is ូ by the real texts (93.3 % against 92.2 % with ួ).
- **Rasmei**: î is ៀ, as revision 119 says; I is the right part of ៀ, not ្យ.
- **New**: ` is ខ្ញុំ, " and ¨ the shifter ៉, ¾ ៍ and * ៏, all confirmed by the New texts; ¼ is the ligature រ្តិ៍.
- **CiC**: j is ឰ by its drawing, as the labels and the catalog say, against the readers of sheet 11, who read ញ.
- **Limon**: ~ is an ornament (the word limon in an oval), not the ៹ the labels read nor the ិ៍ of the earlier table. € is open: the fonts that fill it draw >, …, ៕, or កា.
- **Kampot**: ` Å Ò Ú ß reach 473 to 494 units of 1000 below the baseline in Kampot's fonts, against 0 to 9 for its letters, and hang below the line in the chart of Chrieng Siksacakr: they are the subscripts ្ឈ ្ឍ ្ស ្យ ្ប, which the labels had read as letters. # is ឲ alone, so that the ្យ typed after it is not doubled.
- **Letter** ©, **FTC** , and **ABC Zero Space** * are the Latin signs they draw (a C in a circle, a comma on the baseline, an asterisk in most of the fonts); the labels' ៙ and ់ and the catalog's ☆ named look-alikes.

## On real text

Real text was converted with the tables before this work (the earlier *data/layouts.json* and converter) and after, and the share of letters in words the dictionaries of Khmeroman know was counted (*tools/realtext.js*). The texts stay in the work folder; only counts are kept here.

| Texts | Layout | Texts | Letters | Before | After | Detection after |
|---|---|---|---|---|---|---|
| FK | `fk` | 39 | 989,071 | 98.3 % | 99.0 % | FK 39 |
| Truth | `truth` | 41 | 309,904 | 98.1 % | 98.2 % | Limon family 40, ABC 1 |
| Chhay | `limon` | 13 | 141,092 | 99.0 % | 99.0 % | Limon 12, ABC 1 |
| New (Ekreach New) | `new` | 5 | 49,064 | 96.1 % | 99.0 % | New 4, CKS Moul 1 |
| Pisnulok | `limon` | 31 | 45,681 | 95.8 % | 95.8 % | Limon family 31 |
| Khek, a Mac newspaper read by its bytes | `khek` | 2 | 19,607 | 95.7 % | 95.9 % | Khek 2 |
| Kaoh Kong (KSW) | `kaohkong` | 69 | 17,245 | 91.2 % | 93.4 % | Kaoh Kong 67, others 2 |
| FTC | `ftc` | 4 | 10,043 | 69.3 % | 98.0 % | FTC 4 |
| CAK | `limon` | 3 | 5,309 | 96.9 % | 96.9 % | Limon 2, Anlongvill 1 |
| Khek, PDF readings | `khek` | 5 | 4,983 | 84.2 % | 85.1 % | Khek 3, others 2 |
| Sekmeas, Apsara | `limon` | 2 | 465 | 99.6 % | 99.6 % | Limon 2 |

Over the 2.68 million letters, 97.7 % before and 98.3 % after. FTC rose from 69 % to 98 % because the earlier table rested on the drawings alone and the upper half is now settled by PAN's Battambang and Siemreap table, Teuk Trey's BhatA table, and the catalog. The eight Limon and ABC fragments of the tests read as before.

The two Khek readings show the Macintosh question at work: the ABN newspaper, typeset on the Mac and extracted as Mac Roman characters, reads 74.6 %; the same bytes read as Windows-1252 read 95.9 %.

Detection names the right family for 206 of the 214 texts above (before, among 21 layouts: 209). The misses are a Truth text and a Chhay text taken for ABC, single texts taken for CKS Moul, Anlongvill, Letter, or Kuhear, and two Khek texts whose PDF readings are not the bytes. A layout of many fonts is now preferred when two read a text nearly alike, since layouts of one font otherwise won on chance; within a family the forms cannot be told apart, as before.

The charts and the four New fonts changed one of these results: the FTC texts read 98.0 % instead of 97.7 %, the comma now being a comma (10,043 letters counted instead of 10,055). Over all the texts of the work folder's list (2,682,960 letters, the raw extractions included), the share is 98.349 % after, against 98.347 % before. One Khek PDF reading detected as Kampot before is detected as CKS Moul after, a miss either way. The 19 fonts of the catalog re-check changed none of these results: every text reads and is detected as before (98.349 % of the 2,682,960 letters).

## Habits of typing

Found in the real texts, and left as they are typed unless the rule is plainly safe:

- **Now a rule**: ញ over a subscript typed as ព ា with a vowel of the syllable between them and the subscript (បញ្ហា typed ព ា ា ្ហ in FK, បញ្ជី typed ព ា ី ្ជ in Chhay), or with a vowel above between the subscript and the ា (ចិញ្ចើម typed េ ព ្ច ី ា). ព with ា and another vowel is no Khmer, so the rule cannot misread a real word.
- The colon ៖ typed with the key of ៈ (³ in Limon, Truth, Chhay; F in FK; ; in the New transcripts after the speaker's name): the fonts draw ៈ and the typists used it for both. Words end in ៈ too (លក្ខណៈ, គណៈ), so no rule.
- ៍ and ៏ typed for each other: ក៏ typed with _ (៍) in the Pisnulok pages (76 times), ការណ៍ typed with µ (៏) in FK (89 times).
- ័ typed after the consonant that follows the one it sits on (ស្ថាបន័ for ស្ថាប័ន in FK, ស្វយ័ in KSW): the drawing sits between the two letters.
- ្ខ typed for ្ច in Pisnulok (បច្ខុប្បន្ន), and ឹ typed with the key of ឺ (ព្រឺត្តិការណ៍).
- Fake bold by overprinting doubles every character of bold runs in the FTC licenses.
- The ABN newspaper writes ឧ with Œ, which the Khek fonts draw as ឩ (agreed by KhmerOS and the drawings), and មន្ត្រី as m å n I, with å read as ្រ: either the Mac Khek face of the newspaper differs there, or these are habits; they are left as the table reads them.

## How sure

- A code *agreed* has two independent families of witnesses and none against.
- A code *single* names its one family. For the layouts of one font, the catalog's table of that font alone is often the only reading of the upper half.
- A code *ruled* has its reasons in *data/rulings.tsv*.
- The drafts rest on one family: Sekmeas08 on its reading by eye, JAYAVARMANHead on the drawings.
- A reading of a chart counts as a family where it is sure; where it was made only as consistent with a held font of the layout, it confirms and never stands against.

## Open

- 254 codes are open, listed per layout in *data/layouts.json* (`open`), most of them codes some fonts fill with signs the drawings read too weakly (`abc-zwsp` 33, `limon-b` 29, `abc-zwsp-1996` 28, `abc-mac` 19, `abc` 17, `limon` 16, `thom-toch` 11), and 35 that a ruling left open: fonts of one layout that draw different signs on the code (limon-b ­ ê ì ï, Limon ' and €, Apsara /, Kampot è, Kuhear / S â ‚), look-alikes that only another font's table names (Kampot @ ¥ æ), one-stroke pairs that could not be told apart even large (Baidok – and —, Mondulkiri K x, limon-b …), and codes no held font draws (Khek Ê ˆ ˜ à, FTC €, Limon ÿ).
- The ABC Macintosh conversions were not drawn on the sheets of this work, so their disputed codes are open.
- Truth rests on one font, Wat Phnom T3, whose ~ differs from the Truth texts; the Truth-1 and Truth-5 faces those texts are set in are not held, and DC-Cam's Truth 11 and Truth15, which are, follow Limon.
- Courbevoie rests on one font known only from its images, Khmer Courier Jyf, and on the catalog's table of it; its sequences (b@ ឬ and the rest) rest on the catalog alone, since a picture of each part does not show how they are typed together.
- In the charts, ¯ and ° of the Thivet fonts (¯ and ° for the catalog, ៑ and ំ by the labels of the held Letter fonts) cannot be told by drawing; they stay as the labels read them.
- FK2's ü and Ó, which its drawings give otherwise than FK1's, were not read by eye.
- .Mondulkiri A space draws a visible space on the space bar, where the other Mondulkiri A cuts draw an invisible one; its table, which follows the catalog there, makes it the invisible space for all eight.
- Real text was found for none of the layouts of the CFC, Datagraphic, CJT, UPP, CiC, Aksor, VriKHmer, Angkor, Thom, KSCII, Kampot, Letter, Baidok, Rasmei, Mondulkiri A, ABC Macintosh, and Courbevoie fonts.
- The KSCII TECkit map of Bauhahn would be a further witness for Mondulkiri K; its passes of rules were not parsed.
