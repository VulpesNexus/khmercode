# Wanted: legacy Khmer fonts

State of 2026-12-21.

Before Unicode, Khmer was typed with 8-bit fonts that drew Khmer signs on the codes of Latin letters, and each family laid the signs out its own way. Khmercode converts such text to Unicode by reading each font's layout, which code draws which Khmer sign, from the font itself: it holds tables for 58 layouts, read from 973 fonts, from pictures of 10 more, and, for the fonts of the Center for Khmer Studies, two fonts known from a PDF of 2014, and AKSARCHREANG, from the fonts embedded in PDFs and their text. The fonts below are known by name from catalogs, archived web pages, and documents, but no copy was found in any archive consulted. khmerfonts.info hands out many of the fonts it lists when the download is asked for from the font's own page, and answers "Redistribution not allowed" for the others; every font below that has a page there was asked for so on 2026-12-20, and refused or found to have no file. Some would reveal a layout nobody has described; others would check a table that rests on one font, or on another converter's word alone.

**What is done with a font.** Its glyphs are read to work out its layout, and only the resulting table is published, with the rest of Khmercode. The font file is not redistributed, not committed to the repository, and not passed on.

**What helps even without the font:**

- a document typed in it: a Word, PageMaker, or plain-text file, or a saved web page;
- a PDF that embeds it, even as a subset;
- a keyboard chart, a key-top sticker sheet, or a character map;
- a specimen sheet, a catalog page, or a brochure;
- the installer, the diskette or CD image, or the archive as it was handed out (*.zip*, *.sit*, *.hqx*, *.exe*);
- a memory of who made or sold it, when, and under what name.

How to get in touch: to be added.

## How to read the lists

- The list names 153 fonts in four groups, most valuable first: 46 whose layout is not described anywhere, 15 for which only the khmerfonts.info converter has a table, 79 missing members of families whose layout is known from a sibling or from text, and 13 known from pictures or from a PDF, whose layout is read but whose file is still wanted. *wanted.tsv*, in *data/*, has one row per font with every field below; its class *d* is the last group.
- *ID* is the font's number at khmerfonts.info (*khmerfonts.info/fontinfo.php?font=ID*). Numbers from 32768 up are rows of that site's conversion database that have no catalog page.
- Layout ids in code (`ftc`, `limon`) are Khmercode's tables (*data/layouts.json*).
- A Khmer spelling is that of the word or place a name comes from, reconstructed for this search and marked as the reconstruction marks it: *sure*, *likely*, or *guess*. None was read from a font.
- "Never captured" means the Wayback Machine holds no copy of that address with content.

## Wanted fonts

### Layout unknown: no table anywhere

#### Watch Tower fonts (Jehovah's Witnesses publications)

The Khmer publications of the Watchtower Bible and Tract Society of New York are set in the Society's own Type 1 fonts. Each face is split into two 8-bit halves (*…01* and *…02*) whose encoding is the same in every face and follows Khmer alphabetical order rather than a keyboard: the MEPS encoding of the Society's typesetting system. The WtCa faces are the Society's own designs of 1994–1999; the WtLCCa faces carry the Limon Group's Limon drawings, re-encoded. All 15 faces are known only from subsets embedded in 12 Khmer PDFs of 2011–2018 from jw.org (subset names such as *ADFLJB+WtCaFormalBook014BjAiDw*); even the 2014 PDFs carry no Unicode, so their text cannot be extracted. A table read from those subsets covers the 220 codes that occur in them (179 of the first half, 41 of the second) and reads 99.5 % of the letters of the 12 PDFs as known words (*docs/WATCHTOWER.md*); 72 codes of the first half and 10 of the second never occur in those PDFs and are only guessed. Wanted: the fonts, Khmer publications from before 2011 in any form, and any description of the MEPS Khmer encoding. No Khmer PDF older than 2011 is served today; whether older ones were ever online is unverified.

| Face | Notice in the font | Seen in |
|---|---|---|
| WtCaFormalBook | © 1995, "DAC 4-26-94" (second half "DAC 2-10-95"); re-cut © 2011 | 11 of the 12 PDFs |
| WtCaFormalBold | "Watch Tower Type1 Production DAC: 02/13/95"; re-cut © 2011 | 12 PDFs |
| WtCaRoundedScriptBook | © 1995, "DAC 5-3-94" | 4 PDFs |
| WtCaRoundedScriptBold | © 1995, "DAC date:05/04/94" | *My Book of Bible Stories* only |
| WtCaSongHaBold | © 1996 | 5 PDFs |
| WtCaSongHaBook | © 1999 (first half), © 1996 (second half) | 3 PDFs |
| WtLCCaLimonS1 | © 1997; re-cut © 2011 | 10 PDFs |
| WtLCCaLimonS4 | © 1997; re-cut © 2011 | 8 PDFs |
| WtLCCaLimonS6 | © 1997 | 3 PDFs |
| WtLCCaLimonR1 | © 1997 | 5 PDFs |
| WtLCCaLimonR2 | © 1997 | 4 PDFs |
| WtLCCaLimonR4 | © 1997 | 3 PDFs |
| WtLCCaLimonF2 | © 1997 | *Our Kingdom Ministry*, January 2012, only |
| WtLCCaLimonF6 | © 1997 | 3 PDFs |
| WtLCCaLimonOutline | "Generated by Sath SokhaMony & Chhit WornNarith (Limon Group)" | *Learn From the Great Teacher* only |

#### CyberCambodia: Samrae, Rum Peun, Phnom Kraom

CyberCambodia sold three legacy Khmer fonts in 2001, at US$ 110 and US$ 150, with the note "these fonts will allow you to word wrap". The sale page, *cybercambodia.com/fonts/index.html*, was captured on 2001-07-01 with specimen images and answered 404 by 2002-11-06; the domain later carried unrelated pages. No font was ever offered for download, and searches by name found no file.

| Font | Khmer spelling | Notes |
|---|---|---|
| Samrae | សំរែ (likely) | four styles, whose names are not known |
| Rum Peun | រំពឹង (guess) | |
| Phnom Kraom | ភ្នំក្រោម (sure) | also spelled Phnom Krom |

#### LaserCambodian (Linguist's Software): CambodianLS

Still sold: <https://www.linguistsoftware.com/lcam.htm> (live on 2026-12-20) offers LaserCambodian for Windows at US$ 99.95 (hinted TrueType and Type 1; plain, bold, oblique, and bold oblique; keyboard driver) and for the Macintosh at US$ 149.95. The page says it adds "Cambodian text … even in software that does not support the Unicode Standard". It was on sale by 1998-01-28 (capture of *lcam.htm*, page © 1997), and its Macintosh edition required System 6.0.7, which dates it to the early 1990s. Its layout is described nowhere. A text sample is known: the glossary of Buddhist terms of Ian Harris's *Cambodian Buddhism: History and Practice* (University of Hawai‘i Press, 2005), in the library of the National Committee for Sub-National Democratic Development, embeds a CFF subset of CambodianLS from a Macintosh, with 1,725 characters of text, most of them ASCII letters and Mac Roman signs; no table reads more than 78.8 % of its letters, so it is not a layout known under another name. The font itself would give its layout.

#### XenoType: the legacy Khmer Language Kit

XenoType Technologies (Ka'onohi Kai) made its first Cambodian font for the Macintosh in 1989. Its "XTT Khmer Language Kit" of 2000–2001, for WorldScript on Mac OS 8.6, held three legacy fonts, described on *xenotypetech.com/XTT-LK/klk.html* (captured 2000-10-22) and *xenotypetech.com/n_cambodian.html* (captured 2001-02-21); its price was not captured. The domain was parked by 2018 and no longer resolves. The later XenoType Khmer and XenoType Muul are Unicode (AAT) fonts and are not wanted.

| Font | Khmer spelling | Notes |
|---|---|---|
| SiemReapNew | សៀមរាប (sure) | |
| AksarJhar | ឈរ (likely; the spelling of Chhor) | an upright text face, "jh" for ឈ (Aksar Chhor) |
| AksarMuul | មូល (sure) | a heavy display face, known from a 2002 specimen; converted later to the Unicode XenoType Muul |

#### Salika: Khm-1 to Khm-4

Salika Co., a translation and typesetting firm in Tokyo, showed four in-house Khmer faces, Khm-1, Khm-2, Khm-3, and Khm-4, on a specimen page, *salika.co.jp/khmer/kh_font.html* (dated 22 October 2002 in its directory listing, first captured 2003-01-01, image *khmfont.gif*). The faces look like ABC or Limon styles. They predate Khmer OS, which Salika's 2013 page says the firm then used; that they are 8-bit is inferred from the date and was not verified from a file. No sales page was ever captured, and *salika.co.jp* no longer resolves (last capture 2017-05-16). The selapa.net catalog listed them in 2008 and 2011, pointing to *salika.com/khmer*. They are not the Unicode Khmer M1, M2, S1, S2, and S3.

#### Center for Khmer Studies: the Siksacakr faces and the Internet fonts

A reader of the Center for Khmer Studies of 2005 (selected readings on Southeast Asia, in the library of the National Committee for Sub-National Democratic Development) sets its headings in two faces named after the center's newsletter, embedded as CFF subsets: ThaichhorSiksacakr (1,332 characters) and ThaiitalicSiksacakr (78). No table reads them above 86.1 % and 64.4 % of their letters; Kampot's layout, which Chrieng Siksacakr follows, is not among the five that read them best. The center's web pages of 2002 set their Khmer in CKS Internet (8,082 characters), Latin letters with Unicode combining diacritics written as numeric references, which the font drew as Khmer signs, and name Ekreach Internet in their style list; no layout reads them, and the domain's captures hold no font file.

#### The Khek "Pro" series of 2011

Known only from subsets embedded in a Khmer translation guide of 2013, *TipsGrammar.pdf*, in 8-bit encodings. No held font draws any of them the same, point for point. By family, the Khek ones most likely follow the Khek layout (`khek`), and Khmer Kasskeo Pro too, as the Khmer Kasskeo of 2006 does; Kaliyan and Piseth cannot be placed from a subset. The maker is not stated.

| Font | Khmer spelling |
|---|---|
| Khek Sangker Pro (regular, italic, bold) | សង្កែ (sure) |
| Khek Anlongvill Pro (regular, italic, bold) | — |
| Khek Sattawat Pro | សតវត្ស (likely) |
| Khmer Kasskeo Pro | កាស់កែវ (guess) |
| Khmer Kaliyan Pro | កល្យាណ (likely) |
| Khmer Piseth Pro | ពិសិដ្ឋ (likely) |

#### Legacy status unverified

| Font | Maker | What is known |
|---|---|---|
| CKS Chhor | Danh Hong, for the Center for Khmer Studies | named without a link on the selapa.net catalog's front page (2008-01-09, 2011-10-03) and marked WANTED on a 2013 copy of its legacy list; Danh Hong's 2004 OpenType list names a Unicode Chhor. Khmer spelling ឈរ (likely). Not CKS-CHRIENG. A face named ChhorMo.Kha.Sa. is embedded in four readers of the Center for Khmer Studies of 2008 to 2010, on the keys of the CKS fonts (`abc-zwsp-cks`): 121 codes and 8,188 characters in one of them, its drawings upright and its labels agreeing with the ABC tables on 98 % of 107 codes; that it is CKS Chhor rests on its name and publisher |
| Vat Kdol, and its unnamed title font | François Bizot | used in his publications (khmerfonts.info wanted page); no date found |
| U4 Preynokor | Danh Hong | named on the selapa.net front page of 2011-10-03; not Kh-Preynokor (CFC, 1993); U4 Rongdomrey, named with it, is on khmerfonts.info's Unicode wanted list. Khmer spelling ព្រៃនគរ (sure) |
| Khmer typeface for big-scale use (unnamed) | Frédéric Snauwaert | made for a Singapore design company (*matterofmanner.com*), per khmerfonts.info |
| Handwritten font (unnamed) | YouTube user athch5 | the handwriting of that user's videos, per khmerfonts.info; no name known |

### Table in the catalog, but no font to check it

khmerfonts.info has a conversion table for each of these fonts, made font by font from glyph names, but offers no file, and no held font follows the same table. A copy would let the table be checked against the drawings.

#### École Khmère de Courbevoie

A whole layout, now in Khmercode as `courbevoie`: the catalog's table of Khmer Courier Jyf is confirmed code for code by pictures of that font, the 143 per-character images the catalog drew from it in 2018 (*char.php*, kept by the Wayback Machine): all 141 single entries, and every part of its 11 sequences (b@ ឬ, p@ ឮ, àù ៅ, and the rest), are drawn as the table says. The layout rests on that one font and those two witnesses; the font file, the other Courbevoie fonts, and any document typed in them are still wanted. The other faces differ from Khmer Courier Jyf on 11 entries of the catalog's tables (Khmer Courier Normal on 21) and would be forms of the layout once read.

khmerfonts.info says these fonts were "in use at the École Khmère de Courbevoie in the '90s". Only Khmer Courier Jyf has a catalog page (ID 1679): family Khmer Courier Jyf, style Normal, PostScript name *Khmer-Courier*, unique ID *Alts:Khmer Courier*, version "1.0 Fri Nov 12 23:00:38 1993", file dated 1998-09-12, 50,484 bytes, no download (asked for from its page on 2026-12-20, the catalog answers "Redistribution not allowed"). Its designer is given as Jean-Yves Fusil, which explains "Jyf"; the *Alts:* prefix and the version string are those of Altsys Fontographer, so it was made in Fontographer, first in November 1993. Its copyright field reads "Et l'aventure continue, c'est promis !", and its preview shows a monoline, nearly monospaced Khmer, a "Courier" in the typewriter sense. The other names exist only as rows of the conversion database. All are Windows 8-bit fonts, their tables keyed by Windows-1252 characters; no held font agrees with any of their tables on more than 46 % of the codes.

The school, "Ecole E.K.C (Ecole Khmère de Courbevoie) (92)", was listed on the Vivre Khmer site (capture of 2010-02-10), whose page about it, *vivrekhmer.free.fr/fr/assoc/ekc.htm*, was never captured. *L'Écrit d'Angkor* no. 2 (August 2003, p. 16) says the Courbevoie school had had to stop its courses after a prosperous period. No PDF embedding any of these fonts was found. The fonts of the APSARA Authority's GIS unit (1997) carry the unique ID *Khm Courier Regular* and the version *Khm Courier 1997.06.11*, but follow the Limon layout; they were made from a Khm Courier template, and nothing shows that it came from Courbevoie.

| Font | ID | Khmer spelling | Notes |
|---|---|---|---|
| Khmer Courier Jyf | 1679 | — | the catalog page described above |
| Khmer Courier Normal | 32768 | — | |
| Khmer Courier Jyf Separe mots | 32769 | — | "Separe mots": French for word separation |
| Khmer Courier | 32770 | — | the name on the wanted page |
| Khmer Chaktomukh | 32771 | ចតុមុខ (sure) | |
| Khmer kbachmoule Regulier | 32772 | ក្បាច់ មូល (sure) | "Khmer kbachmoule" on the wanted page |
| Khmer kbachmoule Reussey | 32773 | ក្បាច់ មូល ឫស្សី (sure) | |
| Khmer Reussey | 32774 | ឫស្សី (sure) | |
| Khmer OCR-A | 32775 | — | |

#### MoulPro, Pro2, MACPRO2, A-Pro

Four rows of the conversion database with no catalog page, forming a layout of their own. The Vivre Khmer site's page on Khmer fonts (*vivrekhmer.free.fr/fr/cultu/police.htm*, © 1998, live but never captured) offered two Macintosh fonts, "MoulPro Fev93" (*MoulProFev93.sit*, "a heavy weight, our favorite") and "Pro2" (*Pro2.sit*, "a thin font"), which are very likely the database's MoulPro and Pro2. Both files were linked from *chez.com/cvallantindulac/VK/police/*: the Wayback Machine holds one redirect (2013) for them, and only 404 answers (2013) for *cvallantindulac.chez.com*; the files answer 404 today. The Teuk Trey converter also has a table for MACPRO2 (*PiloteFK_MACPRO2.ini*). The catalog's own Pro2 (ID 1680) is a rebuild of 2013, not the Macintosh file of 1993: its information page reads "FontForge : Pro2 : 16-12-2013", version 001.000, 258 glyphs, 17,568 bytes, and its download answers with a redirect (2026-12-20): the site has no file for it. Khmer spelling of Moul: មូល (sure).

| Font | ID |
|---|---|
| MoulPro (MoulPro Fev93) | 32777 |
| Pro2 | 1680 |
| MACPRO2 | 32776 |
| A-Pro | 32778 |

#### Michel Antelme: Hora Chrieng and Banthem Aksar Chrieng

Two Windows fonts of 2004 ("Version 1.000 2004 initial release"), credited by khmerfonts.info to Michel Antelme, each a layout of its own in the catalog. Their catalog pages give no download link. The catalog's code chart of Hora Chrieng (2011) shows a calendar and divination face, with lunar-date signs on the letters and the numerals ៰ to ៹ on the digits: no layout of text. Banthem Aksar Chrieng has no chart. Khmer spelling of Chrieng: ជ្រៀង (sure).

| Font | ID | Size |
|---|---|---|
| Hora Chrieng | 434 | 32,384 bytes |
| Banthem Aksar Chrieng | 440 | 10,244 bytes |

Asked for from their pages on 2026-12-20, the catalog answered both requests with "Redistribution not allowed".

### Missing members of families whose layout is known

The layout of each of these is known from a sibling font, and most also have a catalog table. They are ordered by what they would prove: first those whose layout in Khmercode rests on one or two fonts.

#### Truth: the Truth-1 and Truth-5 faces

Khmercode's Truth layout (`truth`) is that of Wat Phnom T3, its one held face, and of the Truth-1 and Truth-5 faces seen in texts: signs, not digits, on # $ & ( * @, and ្ម on ~. The Truth fonts of the Documentation Center of Cambodia (DC-Cam) were offered as *Truths.zip* on *d.dccam.org/Database/DC-Cam_Truth_Fonts.htm*; the file answers 404 and was never captured. The names embedded in PDFs of DC-Cam (2000–2004), the ECCC, and *cambodia.gov.kh/krt* are Truth-1, Truth1, Truth5, Truth-5, Truth11, and Truth15. Two faces are held, Truth 11 (the Type 1 file of 1999 and its TrueType conversion of 2004) and Truth15 (the Type 1 file of 2000), and both follow Limon, not this layout: Latin digits on the shifted digit keys, the Limon logo on ~, ្ម on µ, « » on { }, and ៕ on ¼. So the faces wanted are Truth-1 and Truth-5, which the texts show typing ្ម on ~; nothing says yet what they draw on the other keys. The same page offered the font dccam (ID 1501), which khmerfonts.info hands out; it is now held and read, and it follows Limon too (see Ruled out).

#### Chrieng fonts of 2004–2005: ChriengCKS-RegularAlternate

Four Chrieng (slanted) fonts were never offered publicly; three of them, ChriengCKS-Regular, Mo.Kha.Sa.Chrieng, and Chrieng Siksacakr, are now known from pictures (below), and Mo.Kha.Sa.Chrieng also from a book of 2008 that embeds it (Center for Khmer Studies fonts, below). The fourth, ChriengCKS-RegularAlternate (ID 439; Xavier Dupré, for the Center for Khmer Studies; catalog date 2004-10-27; internal names Limon R2 and *LmnTTFantBig*, so a copy may sit under those names), has a catalog table of its own; its code chart of 2011 shows a companion of alternates to ChriengCKS-Regular (Latin digits and punctuation, rare letters, independent vowels, ligatures, and ornaments) rather than a layout of text. Asked for from its page on 2026-12-20, the catalog answered "Redistribution not allowed". Khmer spelling of Chrieng: ជ្រៀង (sure).

#### Om Mony (Theodore Rith Heng): the V3 releases of 2003

Theodore Rith Heng, known as Om Mony, made the "New" fonts in 1993–1994 and later sold "V3" versions through Ximplex and khmerlanguage.com. The selapa.net catalog's front page named all 34 V3 releases below on 2008-01-09 as known but not held. Of the V3 line only Ekreach V3 is held. For every face the 1992–1993 original or the 1994 New release is held, mostly in Khmercode's `new` layout (Kuhear's in `kuhear`, and Vihear Regular's in `vihear`, the layout of Vihear, Pnomthom, and Sampeuv); for Vealsbev, Vealsbev New and Vealsbev of 1993 since 2026-12-20. khmerfonts.info has tables for four V3 fonts (Aksardai, Bakprea, Kasskeo, and Lumphat, dated 2003-02-16 and 17, which left the front-page list by 2011); they follow the Ekreach and New family and are keyed by Windows-1252 characters, and the catalog refuses their downloads ("Redistribution not allowed", 2026-12-20). The held Ekreach V3, however, also maps 214 code points of the Khmer Unicode block, so how far the V3 fonts are 8-bit is not settled. *ximplex.com* is now a parking page and *khmerlanguage.com* a domain for sale; the full Wayback listings of those hosts, and of *gokhmer.net* and *ratanaca.net*, which served *Ekreach V3.ttf*, show no other V3 file.

| Font | Khmer spelling | Held siblings | ID |
|---|---|---|---|
| Aksardai V3 | អក្សរដៃ (sure) | Aksardai (1993), Aksardai New (1994) | 524 |
| Bakprea V3 | បាក់ព្រា (guess) | Bakprea (1993), Bakprea New (1994) | 540 |
| Baray V3 | បារាយណ៍ (sure) | Baray (1993), Baray New (1994) | |
| Bayon V3 | បាយ័ន (sure) | Bayon New (1992) | |
| Chantrea V3 | ចន្ទ្រា (likely) | Chantrea New (1993) | |
| Chrung V3 | ជ្រុង (sure) | Chrung New (1994) | |
| Chuoktip V3 | ជួកទិព្វ (guess) | Chuoktip New (1994) | |
| Donpenhs V3 (Donpenh, Daun Penh) | ដូនពេញ (sure) | Donpenhs, Donpenhs New (1992) | |
| Kasskeo V3 | កាស់កែវ (guess) | Kasskeo (1994), Kasskeo New (1994) | 488 |
| Kassotin V3 | កាសូទីន (guess) | Kassotin, Kassotin New (1992) | |
| Kasthom V3 | កាសធំ (guess) | Kasthom (1993), Kasthom New (1994) | |
| Kbach V3 | ក្បាច់ (sure) | Kbach (1994), Kbach New (1994) | |
| Kraches V3 (Kratie, Kracheh) | ក្រចេះ (sure) | Kraches New (1994) | |
| Kuhear V3 | គុហា (sure) | Kuhear (1992), Kuhear New (1994) | |
| Lumphat V3 | លំផាត់ (sure) | Lumphat Regular (1992), Lumphat New (1994) | 525 |
| Mundul V3 (Mondul, Mondulkiri) | មណ្ឌល (sure) | Mundul New (1994) | |
| Norkor V3 | នគរ (sure) | Norkor New (1994) | |
| Otaki V3 (Ou Ta Ki) | អូរតាគី (guess) | Otaki Regular (1993), Otaki New (1994) | |
| Phnomthom V3 (Pnomthom, Phnom Thom) | ភ្នំធំ (sure) | Pnomthom (1992), Pnomthom New (1994) | |
| Phnomyat V3 | ភ្នំយ៉ាត (sure) | Phnomyat New (1994) | |
| Prasat V3 | ប្រាសាទ (sure) | Prasat (1993), Prasat New (1994) | |
| Prektrop V3 | ព្រែកត្រប់ (guess) | Prektrop (1993), Prektrop New (1994) | |
| Rachana V3 | រចនា (sure) | Rachana (1993), Rachana New (1994) | |
| Rachany V3 | រាជនី (guess) | Rachany (1993), Rachany New (1994) | |
| Sakal V3 | សកល (sure) | Sakal New (1994) | |
| Sampeou V3 (Sampeuv, Sampov) | សំពៅ (sure) | Sampeuv (1992) | |
| Samroang V3 | សំរោង (sure) | Samroang New (1994) | |
| Slakeit V3 (Sla Kaet) | ស្លាកែត (likely) | Slakeit (1993), Slakeit New (1994) | |
| Takeo V3 | តាកែវ (sure) | Takeo Regular (1993), Takeo New (1994), TaKeo (1995) | |
| Taprom V3 (Ta Prohm) | តាព្រហ្ម (sure) | Taprom (1993), Taprom New (1994) | |
| Toukmeas V3 (Touk Meas) | ទូកមាស (sure) | Toukmeas (1992), Toukmeas New (1994) | |
| Tuolkork V3 (Toul Kork) | ទួលគោក (sure) | Tuolkork (two builds of 1993), Tuolkork New (1994) | |
| Uddong V3 (Oudong) | ឧដុង្គ (sure) | Uddong (1992), Uddong New (1994) | |
| Vealsbev V3 (Veal Sbov) | វាលស្បូវ (sure) | Vealsbev New (1994), Vealsbev (1993) | |

#### Center for Khmer Studies fonts of a book of 2008 and of five readers

A Khmer translation published by the Center for Khmer Studies in 2008 (*Ethnic Chinese in Cambodia*, from W. E. Willmott's work) and five readers of the same publisher of 2008 to 2010 embed the fonts below as Type 1 or TrueType subsets, all on the keys of the zero-space ABC of December 2000, with consonants of a plain top stroke, for ា and the subscripts, on î Ô Ë Ï È Ì Î (ក ភ គ ច ត ឆ ធ): Khmercode's `abc-zwsp-cks`, which rests on the chart of Mo.Kha.Sa.Chrieng, its catalog table, these subsets, and the texts of the six books, about 1.7 million letters. Mo.Kha.Sa.Chrieng is the body face (known from pictures, below). None of the others is held by name or by hash; one, Moul, is held by drawing. The files would check the codes no subset holds. The books came with files received on 2026-12-20.

| Font | Text in the books | What is known |
|---|---|---|
| EkasarYong | about 170,000 characters | draws the seven consonants as Mo.Kha.Sa.Chrieng; a companion, HoraEkasarYong, supplies one glyph |
| KhmerBaley | about 11,000 characters | six of the seven consonants in the subset of 2008; a companion, HoraKhmerBaley |
| Chamnangchoengmoul | about 6,400 characters, headings | |
| Moul | about 23,000 characters, headings | Moolkhom's drawings (`kampot`) moved onto these keys: 87 of the 97 glyphs of its TrueType subset are drawn point for point as the held Moolkhom; so its text reads some of Kampot's codes (*docs/FINDINGS.md*). Not the held CKS Moul, which has a layout of its own (`cks`) |
| Konthanittes-CondensedBold | about 29,000 characters | a companion, HoraKonthanittes-CondensedBold |
| MoulKonthanittes | about 15,500 characters, headings | |
| ChhorMo.Kha.Sa. | 8,188 characters in one reader, 121 codes | perhaps CKS Chhor (Danh Hong, for the Center for Khmer Studies), by its name alone |

#### Limon family: the fonts of a Buddhist dictionary (2013)

A Buddhist dictionary of 2013 (fourth printing, PDF of 1,000 pages) is typed in Limon-family fonts, mostly held (ThoeunA1, Sekmeas02 and 03, and the APSARA name over AKSARMOUL's drawings); four of its embedded TrueType subsets match no held font:

| Font | What is known |
|---|---|
| Thoeun-B | Limon R1's drawings on all 100 codes of its subset, redrawn; about 9,800 characters |
| ThoeunB1 | 23 glyphs drawn as CHHAY ROUND 1's; about 22,000 characters, which read wholly with `limon` |
| Bidokk1 | parts of speech and Pali, about 137,000 characters: AKSARCHREANG (Vann Chansaren, 2006), whose unique ID is *Alts:Bidokk1*, known from four PDFs of 2013 and 2016 and read since 2026-12-21 (below, *Known from a PDF*). A commentary of 2008 (*Saddhammappajotika*, part 2, received on 2026-12-20) types 428,000 characters in it; that PDF also embeds a second font named Bidokk1, on its first 16 pages, which draws ABC's signs on ABC's keys (ះ on ¼, ៈ on £) |
| Thoeun-A | nine glyphs, too few to place |

#### Khek Brothers: the builds of 1997, 1999, and 2007

Commercial fonts of Khek Brothers (Skokie, Illinois), designed by Kantol Khek and Huy Savy, in the Khek layout (`khek`). *khekbros.com* no longer resolves, and its captures hold images and PDF brochures but no font. Of Khek Mool and Khek Riel only the 1994 builds named *@Mool Khek* and *@Riel Khek* are held; they follow the same tables, but whether they are the same drawings is not known. Khek Vannserey, Khek Huysavy, Khek Wat Sangker, and Khek Battambang are held under their names, but in other builds: the catalog's five below match no held file by size (Khek Battambang's was taken for held by its name until the second pass over the catalog, 2026-12-20). The catalog's tables of all of these follow Khek, and it refuses every one of their downloads ("Redistribution not allowed", asked for from the font's page on 2026-12-20). Khmer spellings: Mool មូល (sure), Riel រៀល (sure), Sangker សង្កែ (sure).

| Font | ID | Platform | Date | Last known address |
|---|---|---|---|---|
| Khek Mool (also Vongmool) | 1139 | Windows | 1997-03-18 (Fontographer 4.1) | *khekbros.com/html/fonts.html* |
| Khek Mool Italic | 1116 | Windows | 1997-03-18 | *khekbros.com/html/fonts.html* |
| Khek Mool | 1126 | Macintosh | 1999 (Fontographer 4.1 2/6/99) | *magma.ca* (the provider's home page only) |
| Khek Riel | 1123 | Macintosh | 1999 (Fontographer 4.1 2/6/99) | *magma.ca* (the provider's home page only) |
| Khek Wat Sangker, build of 1997 | 1146 | — | 1997-03-18 (Fontographer 4.1); 66,704 bytes | *khekbros.com/html/fonts.html* |
| Khek Vannserey, build of 1999 | 1117 | — | 1999 (Fontographer 4.1.3 11/23/99); 66,956 bytes | *magma.ca* (the provider's home page only) |
| Khek Battambang, build of 1999 | 1120 | — | 1999 (Fontographer 4.1 2/7/99); 63,084 bytes | *magma.ca* (the provider's home page only) |
| Khek Huysavy, build of 1999 | 1119 | — | 1999 (Fontographer 4.1 2/6/99); 83,468 bytes | *magma.ca* (the provider's home page only) |
| Khek Wat Sangker, build of 1999 | 1125 | — | 1999 (Fontographer 4.1 2/6/99); 72,068 bytes | *magma.ca* (the provider's home page only) |
| Khek Sangker, build of 2007-07-22 | — | — | 2007 | known from a subset in *TipsTranslating.pdf*; unlike the held build of 2007-06-03 |

#### Limon family: CAK and Pisnulok

Both follow Limon (`limon`), by the real text set in them.

| Font | ID | Maker | What is known |
|---|---|---|---|
| CAK Text1, CAK Text8 | — | not known | embedded in PDFs from Open Development Cambodia and *un.org.kh* (UNDP); the text reads with the Limon table. CAK Text2 was recovered on 2026-12-21 (a FontForge conversion of 2018 of its PFB, "Generated by Ly Seng Chhay … Nov 1999", the maker of the CHHAY fonts): Limon S2's drawings, placed in `limon` |
| Pisnulok | — | not known | the font of the APSARA Authority's Khmer web pages (*autoriteapsara.org*, 2006–2007); the text reads with the Limon table |

#### Morn Mon's other fonts: MONA01, MORN_MON_B01, and MORN_MON_B02

Morn Mon published three fonts, MORN_MON_A01 (1992), MORN_MON_B04, and MORN_MON_C01 (1998), all held; their catalog tables form a layout of their own, Khmercode's `mornmon` since 2026-12-21, a draft that rests on those tables, which a reading by eye of the three, made with them in view, confirms without counting apart. MORN_MON_A01's notice names his home page, *mindspring.com/~mornmn* (captured 1999–2007), which shows three more:

| Font | What is known |
|---|---|
| MONA01 | distributed in 2001 by the page's "Complex Khmer Font Garden" as *complex/mona01.zip*, with keyboard drivers for D-Systems' Keyboard Remapper; the archive is captured only as a redirect of 2013. Two keyboard pages of 2001, *complex/keylay1.htm* and *keylay2.htm*, are tables set in `face=MONA01`, a full chart of its keys given as character codes, which cannot be read without the font |
| MORN_MON_B01 | shown as the specimen MORNMB01 on *fonts.htm* and *font1.htm* (1999-09-09); the download form of *freefont.htm* (1999) offered only MORNMA01, MORNMB04, and MORNMC01, the three held fonts |
| MORN_MON_B02 | shown as the specimen MORNMB02 on the same pages; never offered either |

khmerfonts.info notes that *ikhmer2.wordpress.com* (2011) shows more of his fonts; its 3,288 captured addresses hold no font file. Whether these fonts are 8-bit is not known.

#### UniType: the bold faces and the builds of 2005

UniType's UT Khmer Angkor and UT Khmer Aksardai of 1999 are held (`unitype`). FontKe lists, with their checksums, UT Khmer Angkor Bold and UT Khmer Aksardai Bold, and builds of 2005 of the two regular faces (Version 1.00, created 2005-01-07, *khmang8.ttf*, *khmang8b.ttf*, *khmaks8.ttf*, *khmaks8b.ttf*), none of them held and none offered anywhere else: as far as the captures show, they came only with UniType's retail products.

#### Named on web pages and in a converter's list, not held

Web pages of 2003 to 2012 name fonts in their markup whose text reads with a held layout, so their layout is known, but no file of them is held. The PAN converter of 2006 (*FontType.dat* of Khmer Unicode Conversion 1.0.0) lists two more FK names.

| Font | Layout | Where |
|---|---|---|
| itCITY Basic | `sekmeas-2006` | the Forestry Administration's pages of 2010 to 2012: 26,500 characters, read 98.9 %, the first text of that layout |
| LMN_No_Space | `limon` | the Buddhist Institute's thesis abstracts of 2006 (15,361 characters, read 98.4 %), declared by @font-face |
| LMNS1, SARA_Limon S1, KDS Basic, Khmer R1, Khmer N2, Khmer N7, Limon S01, Limon R01 | `limon` | government, election committee, and COMFREL pages of 2006 to 2012, read 97.7 to 99.5 % |
| KhmerJava | `khmer1` | SEAsite's pages (1,415 characters, read 95.1 %) |
| FK1s, FK2s | `fk` | the PAN converter's list of fonts, in its FK family |

### Known from pictures

No file of these fonts was found, but the old catalog, then at selapa.net, drew a chart of every code of each from its own copy in 2011 (*charmap.php*), and the Wayback Machine kept it. Read cell by cell, each chart shows which layout the font follows, and its readings are a witness for that layout in Khmercode (*docs/METHOD.md*); the fonts are listed, with how well they agree, in *data/fonts-charted.tsv*. The files are still wanted: a chart shows nothing of the codes 80 to 9F, and its small cells cannot tell some marks apart. The catalog refuses the downloads of all seven below ("Redistribution not allowed", asked for from each font's page on 2026-12-20); the files of the other 14 fonts known from charts, Pierre Thivet's six, Om Mony's seven of 1992, and Vealsbev, it hands out, and they are now held and read (see Ruled out); their charts stay witnesses.

| Font | ID | Layout | Notes |
|---|---|---|---|
| ApsaraLight, ApsaraRegular, ApsaraMedium, ApsaraBold | 441, 437, 435, 436 | `limon` | Xavier Dupré, for Sipar (Fontographer 4.1.4, 2003-09-03); « » on { }, ៕ on ~, ÷ on È; Limon's keys, not those of the APSARA fonts of the APSARA Authority (`apsara`); a run of ApsaraMedium is embedded in a road traffic law PDF (Open Development Mekong); a table of Khmer fonts issued on 2015-10-28 (received on 2026-12-20) names all four, version 4.1.4 of 2003, with one sample phrase each, drawn as outlines, which shows their drawings but not their codes |
| ChriengCKS-Regular | 432 | `limon` | Xavier Dupré, for the Center for Khmer Studies (2004-10-27); internal names Limon R2 and *LmnTTFantBig*; as the Apsara fonts of Sipar |
| Mo.Kha.Sa.Chrieng | 433 | `abc-zwsp-cks` | credited to Michel Antelme (2004-08-31); ្ត on ¹, the December 2000 form of the zero-space ABC, with an upper half of its own (C0 to FF), an asterisk on * and a hyphen on -; also known from its subset and text in a book of 2008 (above), which settle seven codes of its upper half the chart leaves unread |
| Chrieng Siksacakr | 438 | `kampot` | credited to Michel Antelme (2005-10-08, filed as a Macintosh font, internal name CKS Chrieng); draws Kampot's outline on every code both have; its chart and its catalog table took `kampot` out of draft |

### Known from a PDF

No file of these fonts was found; a PDF embeds them as subsets, and the subsets and the text they set are all that is known (*docs/METHOD.md*). Krakor, LimonS0-MediumA, and A16 follow layouts held, and add a font to them rather than a layout; AKSARCHREANG draws signs of its own on three keys of Limon, a variant (`limon-aksarchreang`). The files are wanted to check the codes the subsets do not hold, and the readings of those they hold.

| Font | Layout | What is known |
|---|---|---|
| Banteaymeanchey-Normal | `banteaymeanchey` | a Macintosh Type 1 font, embedded as a subset of 140 glyphs in a chronology of Cambodia from 1835 to 2014 with tables of islands and of the 2013 election, laid out with QuarkXPress 7.31 in 2014 (received on 2026-12-20); 52,532 characters of text. A layout nobody had described: the consonants on the small letters, their subscripts on the capitals, the vowels and signs on the punctuation keys and the upper half, Khmer digits on 0 to 9. Its name recalls a province, បន្ទាយមានជ័យ (sure) |
| AngkorVat-Normal | `banteaymeanchey` | its companion in the same PDF, 74 glyphs and 682 characters, drawn heavier; the same layout. អង្គរវត្ត (sure) |
| Krakor | `ftc` | a TrueType font of 1996 (Fontographer, copyright KOU NARIN), embedded as a subset of 58 of its 176 glyphs in one diagram of a Khmer edition of a WHO booklet of 2002 (received on 2026-12-20); 521 characters. FTC's keys with drawings like Limon S1's, and two codes of its own, ឬ on , and ្ភ on Ö, typed once each: the file would show whether it has more. ក្រគរ, a district of Pursat (likely) |
| AKSARCHREANG | `limon-aksarchreang` | Vann Chansaren's font of 2006 ("Genereted by Vann Chansaren 13 06 2006", unique ID *Alts:Bidokk1*), embedded as subsets in a Buddhist dictionary of 2013 and in four Khmer translations of Buddhist books of 2013 and 2016 (eLibrary of Cambodia); 128 glyphs gathered from nine subsets, 104 on known codes. Limon's keys, with បា on ), ឬ on ¤, and ឮ on Ã; its 146,916 letters read 97.4 % with `limon` and 98.3 % with its variant. អក្សរជ្រៀង (sure) |
| A16 | `new` | a build of 1993 of Khek Brothers' Vongmool (Fontographer 3.5, 1993-03-29; © 1991), renamed A16 and embedded in two of those translations: 74 glyphs, drawn nearest UPPMOUL MediumA, on the keys of the New fonts and Baidok, not Khek's (the Khek Mool of 1997 and 1999, also named Vongmool, is a Khek face, above); the codes it holds do not tell New from Baidok; 543 letters, read 89.1 % with either |
| LimonS0-MediumA | `limon` | a TrueType font of 1998 (Fontographer, copyright of the Economics and Finance Institute), embedded as a subset of 63 of its 218 glyphs for the headings of a peacebuilding lexicon of 2004 (received on 2026-12-20); 424 characters. Limon's keys, drawings near ABC-TEXT-FIVE's; not the held Limon S0 |

## Also wanted: text for layouts held but unproven

Khmercode was checked on 58.17 million letters of real text in 22 layouts: FK, Truth, Limon and AKSARCHREANG's variant, Apsara, the Sekmeas fonts of 2006, Khek (its Windows and Macintosh editions), Kaoh Kong and its variant, FTC, the New fonts and Baidok, Thom and Toch, ABC, its 1994 form, and its zero-space form, Khmer1, the CFC Kh- fonts, Anlongvill, the fonts of the Center for Khmer Studies, and Banteaymeanchey-Normal's, known from a PDF. The layouts below were not, or barely: they are drafts, rest on one font, or have little or no real text behind them. For each, any document typed in one of its fonts would help: a Word or PageMaker file, a PDF that embeds the font, or a saved web page that names it.

| Layout | Name | Weakness | What would help most |
|---|---|---|---|
| `sekmeas08` | Sekmeas08 | 16 fonts since 2026-12-21 (the Sekmeas fonts of 2005, in Limon before); no real text of its own: the texts found in its fonts are read as Limon, which they read alike | a document typed in the Sekmeas fonts that uses the shifted digit keys (៕ × » ÷) |
| `sekmeas-2006` | Sekmeas A, B, and C (2006) | six fonts (Sekmeas A1 placed by eye); its shifted digit row is read by eye; one real text since 2026-12-21, the Forestry Administration's pages in itCITY Basic (26,500 characters, read 98.9 %), which confirms W ឺ | more documents typed in Long Bolay's Sekmeas fonts of 2006 |
| `jayavarman` | JAYAVARMANHead | draft: one font, JAYAVARMANHead 1 (Chheana, JSRC printing house); all 126 codes rest on the drawings, 10 open | text typed in it; other faces of the same maker |
| `kampot` | Kampot and Moolkhom | four fonts and the chart of Chrieng Siksacakr; no real text of its own, only the Moul of the CKS readers, Moolkhom's drawings on other keys; 16 of its 196 codes rest on one family, 6 open | text typed in Kampot, Moolkhom, or Chrieng Siksacakr; the file of Chrieng Siksacakr |
| `truth` | Truth (Wat Phnom T3, Truth-1, Truth-5) | one held face (Wat Phnom T3), though checked on 41 texts | the Truth-1 and Truth-5 faces of DC-Cam (above) |
| `courbevoie` | Courbevoie (Khmer Courier Jyf) | no font file; one font known from its images; no real text | Khmer Courier Jyf or any Courbevoie font (above); documents of the École Khmère de Courbevoie |
| `baidok` | Baidok | five fonts, all builds of Baidok3D; one source of real text since 2026-12-21, three Khmer translations in Baiduk3A (142,356 letters, eLibrary of Cambodia), which tell it from New on %, ?, and Ç | other Baidok documents, the Buddhist Institute's above all |
| `kuhear` | Kuhear | one font; 80 codes rest on the catalog alone; no real text | Kuhear V3 (above); text in Kuhear |
| `vihear` | Vihear, Pnomthom, Sampeuv | one font, Vihear Regular; Pnomthom and Sampeuv, a variant since 2026-12-21, draw Kuhear's signs on Z and §; 77 codes rest on the catalog alone; no real text | Phnomthom V3 and Sampeou V3 (above); text in Vihear, Pnomthom, or Sampeuv |
| `abc3` | ABC-TEXT-24 | one font | a document set in ABC-TEXT-24 |
| `rasmei` | A Rasmei Kampuchea Text | one font (2008); 46 codes rest on the KhmerOS converter alone; no real text | documents typed in it; the fonts of the *Rasmei Kampuchea* newspaper before 2008; a legacy Khmer Kep or Khmer Chantha, if one existed: the KhmerOS converter files both names under this table, but only their Unicode versions were found |
| `preah-vihear` | Preah Vihear | one font (Sane Technology, 1995); 82 codes rest on the catalog alone; no real text | text typed in it, or in the originals Thamsour_Thmey, ThanMonous_thmey, and ThanNorouk_thmey, of which Preah Vihear, Angkor, and Jay Varaman are renamings |
| `cks` | CKS Moul | one font; 84 codes rest on the catalog alone; no real text | other fonts of the Center for Khmer Studies (CKS Chhor above); documents set in CKS Moul |
| `gocambodia` | GoCambodia.com | one font; no real text | text typed in it; other fonts of the same source |
| `anlongvill` | Anlongvill | one font; 389 characters of real text (a glossary of place names of 1998) | longer text typed in it |
| `ftc333` | FTC333 | one font (two copies); no real text | text typed in FTC333 |
| `abc`, `abc2` | ABC; ABC, 1994 form | many fonts; real text since 2026-12-21: a report of 2007 in ABC-TEXT-THREE (56,737 characters) and RACHA's pages | longer documents in the ABC fonts of 1995 and later |
| `abc-zwsp`, `abc-zwsp-1996` | ABC Zero Space (2000); ABC Zero Space (1996 to January 2000) | many fonts; real text since 2026-12-21 for the first (the Open Forum's digest of 2001 to 2004 and other web pages, 222,493 characters), none for the second; 24 and 17 codes open | documents typed in the zero-space builds of 1996 to January 2000 |
| `abc-mac`, `abc-mac-abc` | ABC for the Macintosh, and ABC's own fonts converted for it | 14 fonts of other makers and 41 ABC conversions; no real text; 52 codes of the first rest on the catalog alone | documents typed on the Macintosh in ABC fonts, as files from the Macintosh, not converted copies |
| `apsara` | Apsara and Vorleak | nine fonts; real text since 2026-12-21: the UNESCO convention of 2003 and a health plan of 2008 in APSARA (139,828 characters) | documents set in VORLEAK or NORLEAK |
| `limon-b` | Limon, UT and Mrt fonts | 30 fonts; no real text; 29 codes open | documents set in the UT Computer Center fonts (UT, Mrt, LimonFant, LimonRound) |
| `cfc` | CFC Kh- fonts | 47 fonts; real text since 2026-12-21: cfcambodge.org's pages of 2001 and 2002 (4,532 characters) | longer documents typed in the Kh- fonts, before 2003, when the names went to Unicode fonts |
| `thom-toch` | Prum, Thom, and Toch | 24 fonts, and Thoukmeas's variant; real text since 2026-12-21: a compilation of 2008 in Prum Toch and four more faces (39,997 characters), which settles J | more documents set in Apsara Thom or Toch, Prum, Bayon, Hangmeas, or Seila |
| `upp` | UPP | 13 fonts; no real text | documents typed in the UPP fonts (CINOTEC, 1992–1996) |
| `ts` | Datagraphic TS fonts | eleven fonts; no real text but a key chart and 121 characters of a page of 1998 in TSSeSann | documents in the TS fonts; Datagraphic's own AZERTY keyboard driver, known only from its web page |
| `cjt` | KhmerM and KhmerR CJT | seven fonts; no real text | documents made with Uppaco-Nippuen v3 |
| `cic` | CiC Khmer | eight fonts; no real text | documents typed in the CiC_Khmer fonts |
| `aphnom` | ABaphnom and other A fonts | eight fonts; no real text | documents typed in them |
| `letter` | Khmer Letter | eleven fonts (Pierre Thivet's six once charted among them; Khmer Title Chrung and Khmer Normal Moul placed by eye on 2026-12-21); no real text | documents typed in Pierre Thivet's Norkhvak fonts |
| `angkor` | Angkor and Jay Varaman | two fonts; no real text | documents typed in them (the PCS Software package) |
| `kscii` | Mondulkiri K (KSCII) | two fonts; no real text | KSCII documents from the classic Macintosh |
| `aksor` | Aksor Khmer | two fonts; no real text but the alphabet tables of Paeak Khmer's pages (844 characters) | documents made with Paeak Khmer '98; its conversion tables *ksw.imp* and *un.imp*, which were never archived |
| `vri` | VriKHmer | four fonts (two faces in two builds each); no real text | documents typed in VriKHmer (Shwebontha Software, 1998) |
| `unitype` | UniType UT Khmer fonts | two fonts (UT Khmer Aksardai and UT Khmer Angkor, 1999), read since 2026-12-20; 42 codes rest on the catalog alone; no real text | documents typed with UniType's software and fonts |
| `khmer1` | Khmer1 | two builds of one font, FK1's drawings on keys of their own; real text since 2026-12-21: SEAsite's pages of 2003 to 2012 in SEAsiteKhmer1 and KhmerJava (92,158 characters, read 92 %) | who made it; other documents typed in it |
| `mornmon` | Morn Mon | draft: three fonts and their renamed copies; every code rests on the catalog's tables | documents typed in Morn Mon's fonts; MONA01 and its keyboard pages (above) |
| `angkorian` | Angkorian letters (Angkor1 to Angkor5) | draft: every code rests on the catalog's tables; the letters on the shifted digit keys have no Unicode form | the NUNV/UNDP and UNESCO team's documentation of the fonts; texts set in them |
| the variants `abc-zwsp-head01`, `abc-head08`, `abc-zwsp-head08`, `limon-b-sample`, `new-baktouk`, `thom-toch-thoukmeas`, `vihear-pnomthom` | ABC-HEAD-01A, ABC-TEXT-22 and ABC-HEAD-08, ABC-HEAD-08A, LimonSampleStand, Baktoukwin and Peterawin, Thoukmeas, Pnomthom and Sampeuv | one to four fonts each, display faces mostly; no real text; their own codes read by eye | documents typed in any of them |
| `limon-aksarchreang` | AKSARCHREANG | no font file; four PDFs and their text (146,916 letters), which settle its three codes of its own | the font itself, which would place its 24 glyphs that no PDF puts on a code |

## Ruled out

These need no search.

**Unicode fonts, or never released:**

- CambodianLSU (Linguist's Software): the Unicode (OpenType) edition of LaserCambodian, first seen in 2010.
- CDT Mool Angkor, CDT Text Kampuchea, CDT Text Mondulkiri, and CDT Text Bavet (Om Mony, Cambodian Digital Technology, 2004): Unicode by khmerfonts.info's own account; *camboday.com* showed them only as specimen images (2004–2006) and never offered them for download.
- XenoType KH Muul: the earlier name of XenoType Muul, a Unicode (AAT) font converted from the legacy AksarMuul (wanted above).
- Roaat Regular (Jasper Habicht): a Unicode (AAT) font "still in development" in 2012; no download in any capture. Its layout sources survive without outlines: *RoaatRegular.fea* and *RoaatRegular.mif*, the OpenType and AAT rules of a Unicode font (received on 2026-12-21).
- Souriya Chrieng (Zachary Quinn Scheuren, University of Reading, 2010): a Unicode font; it survives as a specimen PDF of 2010 that embeds a subset of 138 glyphs named after their code points (*uni1780* and up), with maps to Unicode (received on 2026-12-21).
- Krochma (Visay Seng): announced in 2007 as artwork to be developed "for Khmer Unicode"; no release found. Not Kh KrouchChhmar (2015, Unicode).
- U4 Rongdomrey (Danh Hong): on khmerfonts.info's Unicode wanted list (2017 copy); DH Rongdomrey (2003, Unicode), of the same maker and name, is held.

**Probably Unicode, not verified from a file:**

- Mirna Khmer (Teja Smrekar, University of Reading, 2014): Unicode by its date.
- Monotype Khmer (WorldType, page © 1997–2000): WorldType was Monotype's Unicode-indexed multilingual set, and khmerfonts.info calls it "not really usable"; not verified.
- XenoType KH Jayavarman: most probably (moderate confidence) the "Ancient Khmer typeface" that XenoType planned to convert to Unicode (AAT) and, as far as the captures show, never shipped. With high confidence it is not the held JAYAVARMANHead 1, a heavy display face naming another maker.

**Sold today, no lost font:**

- Robam Khmer MT (Monotype): sold on MyFonts since 2016-03-11, Unicode by its date and maker; today's name of what Monotype sold as Monotype Khmer.

**Held, some under another name:**

- Kh-PreahTrapaing Regular: held as Kh-PreahTrapaing (certain).
- ABC-TEXT-9: held as ABC-TEXT-9 and ABC-TEXT-09 (certain).
- ABC-HEAD-FIVE: held as ABC-HEAD-5 and ABC-HEAD-05 (certain).
- ABC-TEXT-2: held as ABC-TEXT-TWO and ABC-TEXT-02 (likely).
- ABC-TEXT-8: held as ABC-TEXT-EIGHT and ABC-TEXT-08 (likely).
- Khek Anlongvill, Khek Battambang, Khek Huysavy, Khek Sambot, Khek Samreth, Khek Sangker, Khek Sattawat, Khek Sovannak, and Khek Wat Sangker: held under the same names (certain), though not the catalog's builds of Khek Battambang (1999), Khek Huysavy (1999), and Khek Wat Sangker (1997 and 1999), which are wanted above.
- Khek Vannsery: held as Khek Vannserey and Khek Vannserey Italic, though not the catalog's build of 1999, which is wanted above.
- TSSesann, TSMoul, TSMekong: held as TSSeSann, TSMoul, and TSMeKong, and TSMekong also as Kh-TSMeKong (certain).
- Kirirom (*KiriromRegular*, embedded in *GrammarGuide.pdf*): Ekreach New, whose PostScript name it is; the subset draws all 116 of its codes as Ekreach New (certain).
- Khmer Mondulkiri A, .Mondulkiri A, .Mondulkiri A Primer, Khmer Mondulkiri A primer, .Mondulkiri A space, Khmer Mondulkiri A space, .Mondulkiri A narrow, and Khmer Mondulkiri A narrow: recovered on 2026-12-20 from captures of *selapa.net/khmerfonts/download.php*.
- Vealsbev New, Tuolkork New, and Slakeit New (Om Mony, 1994): recovered on 2026-12-20 from *KhmerFonts.zip* of *cambodianview.com/documents/KhmerFonts/* (capture of 2007-01-22), with Uddong New, which was not on the list (catalog ID 511); all four follow `new`.
- Truth 11 and Truth15 of DC-Cam: held as Type 1 files (*TRUTH11.PFB*, 1999; *TR______.PFB*, 2000), and Truth 11 also as its TrueType conversion of 2004; they follow `limon` (see Truth above).
- Recovered on 2026-12-20 from khmerfonts.info itself, whose download serves a font only when asked for from the font's own page (*fontinfo.php?font=ID* as the Referer); an earlier test without it had taken the site's redirect for a refusal. Vihear Regular was read the same day; the others below were read into Khmercode later that day (*data/fonts.tsv*, *docs/FINDINGS.md*):
  - the 16 remaining Mondulkiri A cuts (IDs 338 to 361), so all 24 are held, all in `abc-zwsp-mondulkiri`;
  - Kh-Anlongvill Khek (178), a CFC Kh- font (`cfc`);
  - Om Mony's Macintosh series of 1992 as Windows files: Cbhrungs, Cwhrungs, Chrungs, Cmhrungs, Lmumphat, Llumphat, Lhumphat, and Kbachmool Regular (482, 461, 462, 454, 458, 472, 473, 464), and Vealsbev of 1993 (483), all but Cbhrungs known from their charts before, now in `ftc` and `new` but for Cwhrungs and Chrungs, whose labels fall short of the test of fit;
  - Pierre Thivet's Khmer Title Letter, Khmer Title Chrung, Khmer Bold Kveak, Khmer Bold Kbach, Khmer Normal Kveak, and Khmer Bold Chrung (680 to 687), known from their charts before, now in `letter` but for Khmer Title Chrung, whose labels fall short of the test of fit;
  - Sipar Style 2, Style 6, Style 8, Text 2, and Text 3 (1229 to 1233), and VATHANA (1234), in `limon` (Sipar Text 2 falls short of the test of fit: its labels read អ on ), as Limon S2's do);
  - Baiduk3A, Baidok3C, and Baidok3D of the Buddhist Institute (1358 to 1360), in `baidok`;
  - dccam (1501), in `limon`, by eye;
  - Angkor1 to Angkor5 "Centuries" of Vong Sotheara (1513 to 1517), filed by the catalog with Truth; the 223 images the catalog drew from Angkor4 had shown Angkorian letters on Limon's keys and signs of its own on the shifted digit keys, no Truth font. They are not Angkor, AngkorKhmer, or AAngkor Wat Kham. They follow no layout and are not placed.
- Recovered the same way: 31 builds the first crawl of the catalog had skipped as held because a held font has their name, while no held file has their size (the Siemreap, Shiemreap, Sliemreap, Smiemreap, and Sbiemreap faces of 1992 and their A builds of 1995–1996, Batambang and Bhatambang of 1996, Khmer Light Kaoh Kong, Khmer Title Battambang, 16 Limon cuts of 1994 in the catalog's copies of 2009–2011, and VriKHmer CB and CN), besides the 19 read and placed on 2026-12-20 (*docs/FINDINGS.md*); all read the same day and placed in their namesakes' layouts, where three Limon cuts (F1, F7, and S2) fall short of the test of fit, as their held namesakes do; VriKHmer CB and CN, whose character maps *tools/outlines.py* could not read then, were read and placed in `vri` that night. The other six such builds the catalog refuses: the four Khek builds wanted above, and ApsaraMedium and ApsaraRegular of Sipar, known from pictures.

- Recovered by a second pass over the whole catalog (2,680 pages, 2026-12-20), which asked every page for its file: 43 legacy fonts no held file matched by SHA-256, of which twelve had been read already from other copies and two are Thai-encoded Khom fonts (below). The other 29 were read that night: Kh-Srok Khleang (170), which the first pass had listed as in no CFC installer, and the catalog's builds of Kh-Koh Rong, Kh-KohTang Roman, Kh-Koh Nou Roman, and Kh-PreahTrapaing; eleven Limon cuts of 1994 and 2002 (369 to 384, 1280 to 1297); Ekreach V3 (442); Om Mony's Bakheing in five weights, Lumphat, Toukmeas, and a Tuolkork of 1992 to 1993 (448 to 487), which the first pass had said were only in a never-captured archive; Khmer1 (542); a Battambang of Khmer Smart Writer (651); Apsara Thom (710); and DC-Cam's Truth (1500). The first pass had taken 111 legacy entries for not downloadable that the site hands out with the font's page as Referer, and 14 for held by name that are other builds; for Khek Battambang (1120), which it also took for held by name, no held file has the size the page gives, and the site refuses the file (wanted above).

**Not 8-bit Khmer fonts:**

- JG ChamCambodia (JG Fonts, "9/11/98", received on 2026-12-21): Cham letters of the Cham script of Cambodia on Latin codes, an 8-bit Cham font of the same kind as the legacy Khmer ones, not a Khmer one; no code is drawn as any held font's.

- Khom2004 (ID 1507, Watt Srisawang, "Version 2.1 - July 1995") and kmbkhom (ID 1508, Chomrom DAAP-FAH-FEUN, 2009): Thai-encoded Khom fonts. Their information pages map code points of the Thai block (77 and 87 of them) and none of the Khmer block, and the 64 images the catalog drew from Khom2004 show Khom letters on Thai code points and on the Private Use codes of Thai fonts' raised and lowered marks. They follow the Thai keyboard and Unicode Thai text, as Khom fonts of Thailand do, so a table for them would map Thai to Khmer letters rather than describe a legacy layout.
- Patimokkha and Patimokkha-Bold (IDs 2552 and 2553, Worawut Thanawatanawanich, version 1.00 of 2018-05-06): Thai-encoded too. Their files, recovered from khmerfonts.info on 2026-12-20, map 88 code points of the Thai block, 169 of the Private Use Area, and none of the Khmer block.

**Look-alike names already checked against the wanted fonts:**

- Anlongvill Khek and Khek Anlongvill are not Kh-Anlongvill Khek, which follows the CFC layout.
- The APSARA fonts of the APSARA Authority (APSARA, APSARA_1 to _4, APSARA-ROUND, AKSARMOUL, NORLEAK, VORLEAK, Udaya_Kh) are not the Courbevoie fonts, despite their *Khm Courier* unique ID, nor ApsaraLight, Regular, Medium, and Bold.
- MORN_MON_A01 (PostScript name *Kbachmool Regular*) and Kh-Koh Russey are not Khmer kbachmoule or Khmer Reussey.
- .Mondulkiri K, whose preferred family name reads *.Mondulkiri A*, is a KSCII font, not a Mondulkiri A cut.
- Vihear Regular is not a Siem Reap or Siemreap font, though its PostScript name is *Siemreap Regular*.
- Lumphat New is not Lmumphat, Llumphat, or Lhumphat; kh2004a and kh2004b are not Khom2004; Angkor, AngkorKhmer, and AAngkor Wat Kham are not Angkor 1 to 5; Prum Toch and MoolBoran are not Pro2 or MoulPro.
- Kh KrouchChhmar is not Krochma; Khmer M1, M2, S1, S2, and S3 are not Salika Khm-1 to Khm-4; Kh-Preynokor is not U4 Preynokor; CKS-CHRIENG is not CKS Chhor.

## Sources consulted

- khmerfonts.info: the catalog pages (*fontinfo.php*), the downloads (*download.php*, asked for on 2026-12-20 from each font's page, which the site requires), the wanted page (*wanted.php*), the transcoder pages and the conversion database of its converter (KhmerConverterPHP, as published in 2018): <https://www.khmerfonts.info/>
- The pictures the same catalog drew from its fonts at selapa.net: code charts (*charmap.php*, 2011) and per-character images (*char.php*, 2015–2018), and its information pages, through the Wayback Machine.
- Morn Mon's home page at *mindspring.com/~mornmn* (1999–2007), and *cambodianview.com/documents/KhmerFonts/* (2007), through the Wayback Machine.
- The older form of the same catalog, selapa.net/khmerfonts (2007–2011, front pages of 2008-01-09 and 2011-10-03; download captures of 2016–2018), and its copies on khmerword.blogspot.com (2013, 2014) and sculptuerartangkor.blogspot.com (2017), through the Wayback Machine.
- Luc Devroye, *Cambodian (Khmer) fonts*: <https://luc.devroye.org/cambodia.html>
- The Internet Archive's Wayback Machine and its CDX listings: <https://web.archive.org/>
- The KhmerOS Khmer Converter (SourceForge, SVN revision 119 and release 1.5.1): <https://sourceforge.net/p/khmer/code/>; the PAN Localization Cambodia tables (2008); the Teuk Trey converter.
- Toshiya Suzuki, Masatake Yamato, and Yoshiki Mikami, "Encodings in Legacy Khmer TrueType Fonts", *Document numérique* 9 (3–4), 2006.
- Maurice Bauhahn's Khmer FAQ and files, as mirrored on khmerfonts.info.
- The SIL Mondulkiri pages at *projects.thedanielmay.com/khmerfonts* (2004–2007).
- Vivre Khmer (*vivrekhmer.free.fr*) and *L'Écrit d'Angkor* (*lecritdangkor.free.fr*, issues of 2003–2005).
- jw.org's Khmer publications, through its public media API (*b.jw-cdn.org*).
- Real text: Open Development Cambodia and Mekong, dccam.org, eccc.gov.kh, cdc-crdb.gov.kh, cambodia.org, samrainsyparty.org, autoriteapsara.org, and other Cambodian public sites, mostly through the Wayback Machine.
- Vendor pages: linguistsoftware.com (live), and the captures of xenotypetech.com, cybercambodia.com, salika.co.jp, monotype.co.uk, khekbros.com, ximplex.com, camboday.com, and abc.com.kh; MyFonts for Robam Khmer MT.
