# Wanted: legacy Khmer fonts

The search register dates from 2026-12-21. The notes below include evidence checked through 2026-12-23.

Before Unicode, each family of 8-bit Khmer fonts assigned Khmer signs to Latin character codes in its own way. Khmercode reconstructs these layouts from font files, character charts, PDF subsets, and the text they set. Every legacy file in the current placement review has a layout (*data/fonts.tsv*). Some readings still need independent checks, and many fonts are known only by name or from partial evidence.

The complete editions listed under *Wanted fonts* are still sought, even where a chart or an embedded subset has supplied part of a layout. On 2026-12-20, each listing at khmerfonts.info was checked from the font's own page. For the editions wanted here, the catalog either answered "Redistribution not allowed" or had no file to offer. A copy could reveal an undocumented layout or verify a table that rests on one font or one converter.

**What is done with a font.** Its glyphs are read to work out its layout, and only the resulting table is published, with the rest of Khmercode. The font file is not redistributed, not committed to the repository, and not passed on.

**What helps even without the font:**

- a document typed in it: a Word, PageMaker, or plain-text file, or a saved web page;
- a PDF that embeds it, even as a subset;
- a keyboard chart, a key-top sticker sheet, or a character map;
- a specimen sheet, a catalog page, or a brochure;
- the installer, the diskette or CD image, or the archive as it was handed out (*.zip*, *.sit*, *.hqx*, *.exe*);
- a memory of who made or sold it, when, and under what name.

**Contact Pu Barang** at `pu.barang.kmeng.steav☆gmail.com` (☆ → @). Please include the font name and any version or date you know. For a correction, the original keys and the expected Khmer spelling are especially helpful. Remove private details from samples before sharing them.

## How to read the lists

- The [original register](../data/wanted.tsv) is a snapshot of 153 entries on 2026-12-21. Its four groups covered 46 entries without a known layout, 15 listed only in the khmerfonts.info converter, 79 missing members of known families, and 13 studied through pictures or PDF subsets (class *d*). These counts describe the original search priorities. Later findings stay under those headings so that a name can be traced from the register.
- *ID* is the font's number at khmerfonts.info (*khmerfonts.info/fontinfo.php?font=ID*). Numbers from 32768 up are rows of that site's conversion database that have no catalog page.
- Layout ids in code (`ftc`, `limon`) are Khmercode's tables (*data/layouts.json*).
- A Khmer spelling is that of the word or place a name comes from, reconstructed for this search and marked as the reconstruction marks it: *sure*, *likely*, or *guess*. None was read from a font.
- "Never captured" means the archive searches found no copy with content at the address given. A failed request leaves the contents unknown.

## Wanted fonts

### Fonts first sought without a layout table

#### Watch Tower fonts (Jehovah's Witnesses publications)

The Watchtower Bible and Tract Society of New York used its own fonts for Khmer. The first survey examined 12 of its PDFs from jw.org (2011–2018). It found 15 face names, each with two 8-bit halves (*…01* and *…02*) in the MEPS encoding, which follows Khmer alphabetical order. The WtCa faces in this sample are the Society's designs (1994–1999). The WtLCCa faces reuse Limon Group drawings on different codes. Copying the text gave no Unicode Khmer. Reading the glyph names gave 220 observed codes (179 in the first half and 41 in the second). The recovered text had 99.5 % of its letters in known words. The first survey listed 82 more codes as conjectures.

A second survey checked 53 PDFs, one of which contained none of the target fonts. Together the samples cover 47 distinct font name stems (including 32 Noto stems), 1,289 distinct Type 1C programs, and [238 observed MEPS positions](WATCHTOWER.md). A stem is the part of a font name shared by its two halves. The complete fonts, earlier Khmer publications (before 2011), and documentation of the encoding would help check the remaining positions. The first search found no earlier Khmer PDFs on the site. [Five further readers](WATCHTOWER.md#five-additional-daily-readers) supply 216 positions and strengthen nine component readings.

The following table gives the notices and frequencies in the original 12 PDFs only.

| Face | Notice in the font | Seen in the first survey |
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

XenoType Technologies (Ka'onohi Kai) made its first Cambodian font for the Macintosh in 1989. Its XTT Khmer Language Kit (2000–2001) for WorldScript on Mac OS 8.6 included three legacy fonts. The [kit description](https://web.archive.org/web/20001022065818/http://www.xenotypetech.com:80/XTT-LK/klk.html) and [product page](https://web.archive.org/web/20010221161451/http://www.xenotypetech.com:80/n_cambodian.html) survive without a price. The domain was parked by 2018. The later XenoType Khmer and XenoType Muul are Unicode (AAT) fonts and are outside this search.

A [Washington State translation contract](https://apps.des.wa.gov/contracting/04218%20MC%20Avantpage.pdf#page=29) specifies 14-point Aksarjhar for Cambodian. Seven public documents from the Washington State Health Care Authority embed AksarJhar subsets. Their copyright notices name Daniel J. Kai (1991, KH01XX). The [agreement form](https://www.hca.wa.gov/assets/13_879ca.pdf) preserves version 001.000. The [coverage request](https://www.hca.wa.gov/assets/13-952CA.pdf) shows two ways of encoding the text within a single PDF.

The [provisional AksarJhar readings](../data/pdf/aksarjhar.tsv) apply to those subsets. [Twenty further PDFs](FONT-LEADS.md#aksarjhar) supply 27 more drawings and show why two embedded programs need their own numbering. The [context review](PDF-SAMPLES.md#aksarjhar) accounts for the remaining five positions with editorial readings. [Another 42 PDFs](../data/pdf/review/Washington.md) leave 11 drawings unseen. The complete font, the kit's keyboard chart, and an original Macintosh document would help test the remaining keys and establish whether the kit used the same layout.

| Font | Khmer spelling | Notes |
|---|---|---|
| SiemReapNew | សៀមរាប (sure) | |
| AksarJhar | ឈរ (likely, the spelling of Chhor) | upright text face ("jh" for ឈ in Aksar Chhor), now known from PDF subsets |
| AksarMuul | មូល (sure) | a heavy display face, known from a 2002 specimen; converted later to the Unicode XenoType Muul |

#### Salika: Khm-1 to Khm-4

Salika Co., a translation and typesetting firm in Tokyo, showed four in-house Khmer faces, Khm-1, Khm-2, Khm-3, and Khm-4, on a specimen page, *salika.co.jp/khmer/kh_font.html* (dated 22 October 2002 in its directory listing, first captured 2003-01-01, image *khmfont.gif*). The faces look like ABC or Limon styles. They predate Khmer OS, which Salika's 2013 page says the firm then used; that they are 8-bit is inferred from the date and was not verified from a file. No sales page was ever captured, and *salika.co.jp* no longer resolves (last capture 2017-05-16). The selapa.net catalog listed them in 2008 and 2011, pointing to *salika.com/khmer*. They are not the Unicode Khmer M1, M2, S1, S2, and S3.

#### Center for Khmer Studies: the Siksacakr faces and the Internet fonts

The [Siksacakr comparison](SIKSACAKR.md) identifies *ThaichhorSiksacakr* and *ThaiitalicSiksacakr* as legacy Thai. The reader uses the two faces for Thai names and titles. Every observed position now has a reading. Original files would establish the remaining keyboard positions.

The center's web pages of 2002 set their Khmer in CKS Internet (8,082 characters), Latin letters with Unicode combining diacritics written as numeric references, which the font drew as Khmer signs, and name Ekreach Internet in their style list; no layout reads them, and the domain's captures hold no font file.

#### The Khek "Pro" series of 2011

The 8-bit subsets in a Khmer translation guide of 2013 (*TipsGrammar.pdf*) have no exact match among the held files. The Khek faces probably use `khek`. The drawings and text support that layout for Khmer Kasskeo Pro and, more tentatively, Khmer Piseth Pro (one short sample). The shared signs of Khmer Kaliyan Pro fit Khek and two ABC layouts equally well. The maker is unknown, and the full files are still wanted.

| Font | Khmer spelling |
|---|---|
| Khek Sangker Pro (regular, italic, bold) | សង្កែ (sure) |
| Khek Anlongvill Pro (regular, italic, bold) | — |
| Khek Sattawat Pro | សតវត្ស (likely) |
| Khmer Kasskeo Pro | កាស់កែវ (guess) |
| Khmer Kaliyan Pro | កល្យាណ (likely) |
| Khmer Piseth Pro | ពិសិដ្ឋ (likely) |

#### Six catalog leads and four related Khmer faces

The [six-font review](SIX-FONTS.md) updates these entries from the original register. The [follow-up](FONT-LEADS.md) adds 230 chart cells, 28 Vat Kdol examples, and a comparison with a later Unicode TaProhm. Mebon and Prah Khan are the likely designs in the two later charts. The six original keyboards remain unknown.

| Catalog lead | Attribution | What is known |
|---|---|---|
| Vat Kdol | FEMC&T, 1992 | Bizot identifies the source manuscript as TK 133 from Battambang and gives 438 signs. The sample shows 42 groups. |
| Unnamed title face in the Bizot illustration | FEMC&T, 1992 | Ta Prohm is the likely design for the large heading. The same book names Ta Som for chapter titles, Mebon for notes, Srah Srang for Khmer, and Prah Khan for Pali. |
| CKS Chhor | Danh Hong in the legacy catalog | The PDFs identify ChhorMo.Kha.Sa. separately. The CKS Chhor name has no confirmed table. |
| U4 Preynokor | Danh Hong | Listed under Unicode in 2011. The 2013 and 2014 lists use DH Preynokor. The Kh-Preynokor subset matches catalog 157. |
| Large-scale lettering | Frédéric Snauwaert | The portfolio names the project Khmer Type. Eleven consecutive forms match the specimen. |
| Handwritten lettering in videos | Designer unknown | Four pairs of drawings recur. The recording source gives no font attribution. |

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

The catalog credits these two Windows fonts of 2004 to Michel Antelme. Each has its own converter table. The published 2011 chart for Hora Chrieng illustrates calendar and divination signs, with lunar dates on the letters and ៰ to ៹ on the digits. Banthem Aksar Chrieng has a 29-key table but no published specimen chart located so far. [Antelme’s inventory](FONT-LEADS.md#michel-antelmes-inventory) supplies printed examples and embedded outlines for two Banthem keys and seven Hora keys. Chrieng is ជ្រៀង.

| Font | ID | Size |
|---|---|---|
| Hora Chrieng | 434 | 32,384 bytes |
| Banthem Aksar Chrieng | 440 | 10,244 bytes |

Asked for from their pages on 2026-12-20, the catalog answered both requests with "Redistribution not allowed".

### Missing members of families whose layout is known

The layout of each of these is known from a sibling font, and most also have a catalog table. They are ordered by what they would prove: first those whose layout in Khmercode rests on one or two fonts.

#### Truth: the Truth-1 and Truth-5 faces

Wat Phnom T3 and Wat Phnom T5 follow the Truth layout (`truth`). Wat Phnom T3 has signs on `#`, `$`, `&`, `(`, `*`, and `@`. The texts set in Truth-1 and Truth-5 also support it, particularly ្ម on the tilde key. The Documentation Center of Cambodia (DC-Cam) offered *Truths.zip* at *d.dccam.org/Database/DC-Cam_Truth_Fonts.htm*. The original search found a 404 response and no archived copy. PDFs from DC-Cam (2000–2004), the ECCC, and *cambodia.gov.kh/krt* name Truth-1, Truth1, Truth5, Truth-5, Truth11, and Truth15. The files still wanted are Truth-1 and Truth-5, to check what they draw on the other keys. Truth 11 (Type 1, 1999, and TrueType, 2004), Truth15 (Type 1, 2000), and dccam (catalog ID 1501) are held and follow Limon. Their distinguishing signs include Latin digits on the shifted digit keys, the Limon logo on the tilde key, ្ម on µ, « and » on the braces, and ៕ on ¼.

A [1994 Truth5 subset](PDF-SAMPLES.md#truth-5) supplies 69 drawings matching Truth15. Its observed keys cannot distinguish the two layouts. A full DC-Cam original would settle the relationship. [Six DC-Cam issues](../data/pdf/review/Truth-DC.md) now give direct evidence for 135 Truth-1 and 125 Truth-5 codes.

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
| ChhorMo.Kha.Sa. | [128 observed positions](../data/pdf/chhormo.tsv) across seven PDFs, with [further evidence](../data/pdf/antelme.tsv) in an eighth | The font programs carry a 2005 Michel Antelme notice. Identity with CKS Chhor remains unproven. |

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

#### Two faces in the 2001 Khmer encoding discussion

[PhnomPenh95 and UtopiaKhmer](BAUHAHN.md) now have chart evidence across the 103 historical Khmer positions. The original keyboard files, applications, and unmodified fonts for the specific editions would help test use outside the charts. PhnomPenhEx95, AksarJharKS, and AksarJharKS-Italic are separate embedded names.

#### Limon family: CAK and Pisnulok

Both follow Limon (`limon`), by the real text set in them.

| Font | ID | Maker | What is known |
|---|---|---|---|
| CAK Text1, CAK Text8 | — | `limon` on sampled text | [Three CAK subsets](PDF-SAMPLES.md#cak-text) bring the combined ink counts to 131 for Text1, 125 for Text2, and 129 for Text8. Text1 closely matches Limon S1. The held 2018 conversion of Text2 credits Ly Seng Chhay (November 1999) and matches Limon S2. Both original Text1 and Text8 programs remain wanted. |
| Pisnulok | — | not known | the font of the APSARA Authority's Khmer web pages (*autoriteapsara.org*, 2006–2007); the text reads with the Limon table |

#### Morn Mon's other fonts: MONA01, MORN_MON_B01, and MORN_MON_B02

Morn Mon published three fonts, MORN_MON_A01 (1992), MORN_MON_B04, and MORN_MON_C01 (1998), all held; their catalog tables form a layout of their own, Khmercode's `mornmon` since 2026-12-21, first a draft and since checked against the drawings. MORN_MON_A01's notice names his home page, *mindspring.com/~mornmn* (captured 1999–2007), which shows three more:

| Font | What is known |
|---|---|
| MONA01 | distributed in 2001 by the page's "Complex Khmer Font Garden" as *complex/mona01.zip*, with keyboard drivers for D-Systems' Keyboard Remapper; the archive is captured only as a redirect of 2013. Two keyboard pages of 2001, *complex/keylay1.htm* and *keylay2.htm*, are tables set in `face=MONA01`, a full chart of its keys given as character codes, which cannot be read without the font |
| MORN_MON_B01 | shown as the specimen MORNMB01 on *fonts.htm* and *font1.htm* (1999-09-09); the download form of *freefont.htm* (1999) offered only MORNMA01, MORNMB04, and MORNMC01, the three held fonts |
| MORN_MON_B02 | shown as the specimen MORNMB02 on the same pages; never offered either |

khmerfonts.info notes that *ikhmer2.wordpress.com* (2011) shows more of his fonts; its 3,288 captured addresses hold no font file. Whether these fonts are 8-bit is not known.

#### UniType: the bold faces and the builds of 2005

The 1999 builds of UT Khmer Angkor and UT Khmer Aksardai are held (`unitype`). FontKe lists checksums for the two bold faces and the 2005 builds of the regular faces (version 1.00, created 2005-01-07, *khmang8.ttf*, *khmang8b.ttf*, *khmaks8.ttf*, and *khmaks8b.ttf*). The sampled character maps confirm the signs at bytes 9D and B7. All four files are still wanted. The captures suggest that they came only with UniType's retail products.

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

These fonts are known through embedded subsets and the text they set. Krakor, LimonS0-MediumA, and A16 use existing layouts. AKSARCHREANG differs from Limon on three keys (`limon-aksarchreang`). The full files would help check the readings and recover missing keys. The [PDF review](METHOD.md#fonts-known-from-a-pdf) also links 16Khmer, Khmer Kasskeo Pro, and Khmer Piseth Pro to existing layouts for name lookup.

| Font | Layout | What is known |
|---|---|---|
| Banteaymeanchey-Normal | `banteaymeanchey` | a Macintosh Type 1 font, embedded as a subset of 140 glyphs in a chronology of Cambodia from 1835 to 2014 with tables of islands and of the 2013 election, laid out with QuarkXPress 7.31 in 2014 (received on 2026-12-20); 52,532 characters of text. A layout nobody had described: the consonants on the small letters, their subscripts on the capitals, the vowels and signs on the punctuation keys and the upper half, Khmer digits on 0 to 9. Its name recalls a province, បន្ទាយមានជ័យ (sure) |
| AngkorVat-Normal | `banteaymeanchey` | its companion in the same PDF, 74 glyphs and 682 characters, drawn heavier; the same layout. អង្គរវត្ត (sure) |
| Krakor | `ftc` | a TrueType font of 1996 (Fontographer, copyright KOU NARIN), embedded as a subset of 58 of its 176 glyphs in one diagram of a Khmer edition of a WHO booklet of 2002 (received on 2026-12-20); 521 characters. FTC's keys with drawings like Limon S1's, and two codes of its own, ឬ on , and ្ភ on Ö, typed once each: the file would show whether it has more. ក្រគរ, a district of Pursat (likely) |
| AKSARCHREANG | `limon-aksarchreang` | Vann Chansaren's font of 2006 ("Genereted by Vann Chansaren 13 06 2006", unique ID *Alts:Bidokk1*), embedded as subsets in a Buddhist dictionary of 2013 and in four Khmer translations of Buddhist books of 2013 and 2016 (eLibrary of Cambodia); 128 glyphs gathered from nine subsets, 104 on known codes. Limon's keys, with បា on ), ឬ on ¤, and ឮ on Ã; its 146,916 letters read 97.4 % with `limon` and 98.3 % with its variant. អក្សរជ្រៀង (sure) |
| A16 | `new` | a build of 1993 of Khek Brothers' Vongmool (Fontographer 3.5, 1993-03-29; © 1991), renamed A16 and embedded in two of those translations: 74 glyphs, drawn nearest UPPMOUL MediumA, on the keys of the New fonts and Baidok, not Khek's (the Khek Mool of 1997 and 1999, also named Vongmool, is a Khek face, above); the codes it holds do not tell New from Baidok; 543 letters, read 89.1 % with either |
| LimonS0-MediumA | `limon` | a TrueType font of 1998 (Fontographer, copyright of the Economics and Finance Institute), embedded as a subset of 63 of its 218 glyphs for the headings of a peacebuilding lexicon of 2004 (received on 2026-12-20); 424 characters. Limon's keys, drawings near ABC-TEXT-FIVE's; not the held Limon S0 |

## Also wanted: text for layouts held but unproven

The tests of 2026-12-21 covered 58.19 million letters of real text in 23 layouts, from a few lines in TSSeSann to whole books in Limon. The layouts below have little text, few fonts to compare, or keys that the available samples leave untested. A Word or PageMaker file, a PDF that embeds the font, or a saved web page that names it would help.

| Layout | Name | Weakness | What would help most |
|---|---|---|---|
| `sekmeas08` | Sekmeas08 | 16 fonts since 2026-12-21 (the Sekmeas fonts of 2005, in Limon before); no real text of its own: the texts found in its fonts are read as Limon, which they read alike | a document typed in the Sekmeas fonts that uses the shifted digit keys (៕ × » ÷) |
| `sekmeas-2006` | Sekmeas A, B, and C (2006) | six fonts (Sekmeas A1 placed by eye); its shifted digit row is read by eye; one real text since 2026-12-21, the Forestry Administration's pages in itCITY Basic (26,500 characters, read 98.9 %), which confirms W ឺ | more documents typed in Long Bolay's Sekmeas fonts of 2006 |
| `jayavarman` | JAYAVARMANHead | checked by eye against JAYAVARMANHead 1 (Chheana, JSRC printing house) and taken out of draft. Only one face is held | text typed in it and other faces by the same maker |
| `kampot` | Kampot and Moolkhom | Seven builds, the chart of Chrieng Siksacakr, and [174 Moolkhom placements](FONT-LEADS.md#moolkhom). Five of the 195 family codes rest on one family and six remain open. | Longer passages in Kampot, Moolkhom, or Chrieng Siksacakr and the file of Chrieng Siksacakr |
| `truth` | Truth (Wat Phnom T3, Wat Phnom T5, Truth-1, and Truth-5) | the Wat Phnom files are held, but Truth-1 and Truth-5 are known only from documents | the Truth-1 and Truth-5 faces of DC-Cam (above) |
| `courbevoie` | Courbevoie (Khmer Courier Jyf) | no font file; one font known from its images; no real text | Khmer Courier Jyf or any Courbevoie font (above); documents of the École Khmère de Courbevoie |
| `baidok` | Baidok | five fonts, all builds of Baidok3D; one source of real text since 2026-12-21, three Khmer translations in Baiduk3A (142,356 letters, eLibrary of Cambodia), which tell it from New on %, ?, and Ç | other Baidok documents, the Buddhist Institute's above all |
| `kuhear` | Kuhear | one font and no running text | Kuhear V3 (above) and text set in Kuhear |
| `vihear` | Vihear, Pnomthom, and Sampeuv | one Vihear Regular file and no running text. The Pnomthom and Sampeuv variant draws Kuhear's signs on *Z* and *§* | Phnomthom V3 and Sampeou V3 (above) and text in Vihear, Pnomthom, or Sampeuv |
| `abc3` | ABC-TEXT-24 | [14 positions confirmed](PDF-SAMPLES.md#abc-text-24) in one running title. The 1997 *FONTTYPE.DOC* also holds a 14-character keyboard sample. | Independent body text that exercises the other keys |
| `rasmei` | A Rasmei Kampuchea Text | one font (2008); 36 codes rest on the KhmerOS converter alone; no real text | documents typed in it; the fonts of the *Rasmei Kampuchea* newspaper before 2008; a legacy Khmer Kep or Khmer Chantha, if one existed: the KhmerOS converter files both names under this table, but only their Unicode versions were found |
| `preah-vihear` | Preah Vihear | one font (Sane Technology, 1995); 8 codes rest on the catalog alone; no real text | text typed in it, or in the originals Thamsour_Thmey, ThanMonous_thmey, and ThanNorouk_thmey, of which Preah Vihear, Angkor, and Jay Varaman are renamings |
| `cks` | CKS Moul | one font; 3 codes rest on the catalog alone; no real text | other fonts of the Center for Khmer Studies (CKS Chhor above); documents set in CKS Moul |
| `gocambodia` | GoCambodia.com | one font; no real text | text typed in it; other fonts of the same source |
| `anlongvill` | Anlongvill | one font and 389 characters of text (a glossary of place names, 1998) | longer text typed in it |
| `anlongvill-khek` | Anlongvill Khek (upper half) | four builds keep Latin letters on A to Z and put Khmer in the upper half. The same name also occurs on texts that use Khek | more documents with the original font or a known encoding |
| `vanthear` | New Vanthear | one font with Khek letters and an upper half of its own | documents typed in New Vanthear |
| `ftc333` | FTC333 | one font (two copies); no real text | text typed in FTC333 |
| `abc`, `abc2` | ABC; ABC (1994 form) | many fonts; real text since 2026-12-21: a report of 2007 in ABC-TEXT-THREE (56,737 characters) and RACHA's pages | longer documents in the ABC fonts of 1995 and later |
| `abc-zwsp`, `abc-zwsp-1996` | ABC Zero Space (2000) and ABC Zero Space (1996 to January 2000) | 222,493 characters from the later web pages and 2,501 characters from *SEROSPAC.DOC* (1997) | ABC-TEXT-18A itself, other early Word documents, and printouts of the same texts |
| `abc-mac`, `abc-mac-abc` | ABC for the Macintosh and ABC's own conversions | no original Macintosh text to check the two encodings | documents typed on the Macintosh in ABC fonts (original files) |
| `apsara` | Apsara and Vorleak | ten fonts; real text since 2026-12-21: the UNESCO convention of 2003 and a health plan of 2008 in APSARA (139,828 characters) | documents set in VORLEAK or NORLEAK |
| `limon-b` | UT and Mrt fonts | the upper half differs from cut to cut. The readings come from the drawings, with no running text | documents set in the UT Computer Center fonts (UT and Mrt), with the font names intact |
| `cfc` | CFC Kh- fonts | 47 fonts; real text since 2026-12-21: cfcambodge.org's pages of 2001 and 2002 (4,532 characters) | longer documents typed in the Kh- fonts, before 2003, when the names went to Unicode fonts |
| `thom-toch` | Prum, Thom, and Toch | 24 fonts, and Thoukmeas's variant; real text since 2026-12-21: a compilation of 2008 in Prum Toch and four more faces (39,997 characters), which settles J | more documents set in Apsara Thom or Toch, Prum, Bayon, Hangmeas, or Seila |
| `upp` | UPP | 13 fonts; no real text | documents typed in the UPP fonts (CINOTEC, 1992–1996) |
| `ts` | Datagraphic TS fonts | eleven fonts; a key chart and 121 characters of a page of 1998 in TSSeSann | documents in the TS fonts; Datagraphic's own AZERTY keyboard driver, known only from its web page |
| `cjt` | KhmerM and KhmerR CJT | seven fonts; no real text | documents made with Uppaco-Nippuen v3 |
| `cic` | CiC Khmer | eight fonts; no real text | documents typed in the CiC_Khmer fonts |
| `aphnom` | ABaphnom and other A fonts | eight fonts; no real text | documents typed in them |
| `letter` | Khmer Letter | eleven fonts (Pierre Thivet's six once charted among them; Khmer Title Chrung and Khmer Normal Moul placed by eye on 2026-12-21); no real text | documents typed in Pierre Thivet's Norkhvak fonts |
| `angkor` | Angkor and Jay Varaman | two fonts; no real text | documents typed in them (the PCS Software package) |
| `kscii` | Mondulkiri K (KSCII) | two fonts; no real text | KSCII documents from the classic Macintosh |
| `aksor` | Aksor Khmer | two fonts; the alphabet tables of Paeak Khmer's pages (844 characters) | documents made with Paeak Khmer '98; its conversion tables *ksw.imp* and *un.imp*, which were never archived |
| `vri` | VriKHmer | four fonts (two faces in two builds each); no real text | documents typed in VriKHmer (Shwebontha Software, 1998) |
| `unitype` | UniType UT Khmer fonts | the two regular faces (1999) and sampled FontKe character maps are available, but running text is missing | documents typed with UniType's software and fonts |
| `khmer1` | Khmer1 | two builds of one font, FK1's drawings on keys of their own; real text since 2026-12-21: SEAsite's pages of 2003 to 2012 in SEAsiteKhmer1 and KhmerJava (92,158 characters, read 92 %) | who made it; other documents typed in it |
| `mornmon` | Morn Mon | three fonts and their renamed copies. The catalog alone supports 8 codes | documents typed in Morn Mon's fonts; MONA01 and its keyboard pages (above) |
| `angkorian` | Angkorian letters (Angkor1 to Angkor5) | some codes rely on the catalog alone. The letters on the shifted digit keys have no Unicode form | the NUNV/UNDP and UNESCO team's documentation and texts set in these fonts |
| `srai` | SraiKhmer Normal | One file, catalog 1113. The draft follows its literal Windows keys. | An original keyboard chart, a named document, and its printout |
| the variants `abc-zwsp-head01`, `abc-head08`, `abc-zwsp-head08`, `limon-b-sample`, `new-baktouk`, `thom-toch-thoukmeas`, `vihear-pnomthom` | ABC-HEAD-01A, ABC-TEXT-22 and ABC-HEAD-08, ABC-HEAD-08A, the LimonFant, LimonRound, and LimonSample cuts, Baktoukwin and Peterawin, Thoukmeas, Pnomthom and Sampeuv | one to nine fonts each, display faces mostly; no real text; their own codes read by eye | documents typed in any of them |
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
  - Om Mony's Macintosh series of 1992 as Windows files (Cbhrungs, Cwhrungs, Chrungs, Cmhrungs, Lmumphat, Llumphat, Lhumphat, and Kbachmool Regular, IDs 482, 461, 462, 454, 458, 472, 473, and 464) and Vealsbev of 1993 (483). All except Cbhrungs were already known from charts. Vealsbev follows `new` and the others follow `ftc` (Cwhrungs and Chrungs placed by eye after the automatic check failed).
  - Pierre Thivet's Khmer Title Letter, Khmer Title Chrung, Khmer Bold Kveak, Khmer Bold Kbach, Khmer Normal Kveak, and Khmer Bold Chrung (680 to 687), formerly known from charts. All follow `letter` (Khmer Title Chrung placed by eye).
  - Sipar Style 2, Style 6, Style 8, Text 2, and Text 3 (1229 to 1233) and VATHANA (1234), all in `limon`. The first labels read អ on the closing parenthesis in Sipar Text 2, as in Limon S2. The placement was checked by eye.
  - Baiduk3A, Baidok3C, and Baidok3D of the Buddhist Institute (1358 to 1360), in `baidok`;
  - dccam (1501), in `limon`, by eye;
  - Vong Sotheara's Angkor1 to Angkor5 (Centuries, 1513 to 1517), filed by the catalog with Truth. The 223 images of Angkor4 showed Angkorian letters on Limon's keys and distinctive signs on the shifted digit keys. The five fonts were initially unplaced and now have their own layout (`angkorian`). Angkor, AngkorKhmer, and AAngkor Wat Kham are separate fonts.
- The same search recovered 31 builds that the first crawl had skipped because their names matched held files of different sizes. These included the Siemreap, Shiemreap, Sliemreap, Smiemreap, and Sbiemreap faces of 1992 and their A builds of 1995–1996, Batambang and Bhatambang of 1996, Khmer Light Kaoh Kong, Khmer Title Battambang, 16 Limon cuts of 1994 (catalog copies of 2009–2011), and VriKHmer CB and CN. These were in addition to the 19 read and placed on 2026-12-20 (*docs/FINDINGS.md*). The first automatic checks missed Limon F1, F7, and S2. The files are now in `limon`. The character maps of VriKHmer CB and CN were read later that night and the files placed in `vri`. Six builds remained unavailable (the four Khek builds wanted above and Sipar's ApsaraMedium and ApsaraRegular, known from pictures).

- Recovered by a second pass over the whole catalog (2,680 pages, 2026-12-20), which asked every page for its file: 43 legacy fonts no held file matched by SHA-256, of which twelve had been read already from other copies and two are Thai-encoded Khom fonts (below). The other 29 were read that night: Kh-Srok Khleang (170), which the first pass had listed as in no CFC installer, and the catalog's builds of Kh-Koh Rong, Kh-KohTang Roman, Kh-Koh Nou Roman, and Kh-PreahTrapaing; eleven Limon cuts of 1994 and 2002 (369 to 384, 1280 to 1297); Ekreach V3 (442); Om Mony's Bakheing in five weights, Lumphat, Toukmeas, and a Tuolkork of 1992 to 1993 (448 to 487), which the first pass had said were only in a never-captured archive; Khmer1 (542); a Battambang of Khmer Smart Writer (651); Apsara Thom (710); and DC-Cam's Truth (1500). The first pass had taken 111 legacy entries for not downloadable that the site hands out with the font's page as Referer, and 14 for held by name that are other builds; for Khek Battambang (1120), which it also took for held by name, no held file has the size the page gives, and the site refuses the file (wanted above).

**Not 8-bit Khmer fonts:**

- JG ChamCambodia (JG Fonts, "9/11/98", received on 2026-12-21): Cham letters of the Cham script of Cambodia on Latin codes, an 8-bit Cham font of the same kind as the legacy Khmer ones, not a Khmer one; no code is drawn as any held font's.

- Khom2004 (ID 1507, Watt Srisawang, "Version 2.1 - July 1995") and kmbkhom (ID 1508, Chomrom DAAP-FAH-FEUN, 2009): Thai-encoded Khom fonts. Their information pages map code points of the Thai block (77 and 87 of them) and none of the Khmer block, and the 64 images the catalog drew from Khom2004 show Khom letters on Thai code points and on the Private Use codes of Thai fonts' raised and lowered marks. They follow the Thai keyboard and Unicode Thai text, as Khom fonts of Thailand do, so a table for them would map Thai to Khmer letters rather than describe a legacy layout.
- Patimokkha and Patimokkha-Bold (IDs 2552 and 2553, Worawut Thanawatanawanich, version 1.00 of 2018-05-06): Thai-encoded too. Their files, recovered from khmerfonts.info on 2026-12-20, map 88 code points of the Thai block, 169 of the Private Use Area, and none of the Khmer block.

**Look-alike names already checked against the wanted fonts:**

- The name Anlongvill Khek can mean the upper-half encoding (`anlongvill-khek`) or the ordinary Khek encoding (`khek`, also keyed as `khek-mac` for Macintosh PDF text). Khek Anlongvill follows Khek. Kh-Anlongvill Khek follows CFC (`cfc`), and Anlongvill alone has its own layout (`anlongvill`).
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