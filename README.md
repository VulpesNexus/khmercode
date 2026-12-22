# Khmercode

Converts Khmer text typed with legacy fonts to Unicode, and works out the layouts of those fonts from the fonts themselves.

Before Unicode, Khmer was typed with fonts that drew Khmer signs on the codes of Latin letters. Copied out of an old document, such text reads `GkSrbBa©Úl`. Each family of fonts laid the signs out differently, so the same letters mean different Khmer in Limon, ABC, Khek, or FK.

*Khmercode* holds a table for 61 layouts, including ten variants and the provisional SraiKhmer layout. The evidence comes from 984 fonts, pictures of ten more, fonts embedded in PDFs, earlier converters, and real text. Each code has a grade. The converter can also identify the likely layout of a passage. See the reviews of the [held material](docs/HELD-REVIEW.md) and of the [open keys](docs/OUTLINE-REVIEW.md).

To share a layout, keyboard chart, or correction, write to `pu.barang.kmeng.steav☆gmail.com` (☆ → @). The [wanted fonts guide](docs/WANTED.md) explains which samples help.

## The website

Open *index.html* in a browser: from a copy on disk, or from any static server, with no build step. Paste or type legacy text, or open a document; nothing leaves the page: it loads only its own files and sends nothing anywhere.

- **Text:** the layout is found as you type, from the first passage that looks like legacy text, wherever it starts; a sentence says how sure that is, and the Khmer appears in Unicode, to copy. A menu offers the layouts that fit first, then all the others. Pasted text carries no font names, so a text typed with several fonts has to be pasted one part at a time. Latin passages that read clearly as ordinary writing are left in Latin letters, underlined, and can be converted too.
- **Documents.** Drop a file anywhere on the page or use the file strip below the text. Khmercode converts it automatically. Word (*.docx*), OpenDocument (*.odt*), and RTF retain their formatting. Converted runs use *Khmer OS Battambang*. Plain text saves as UTF-8. Open *Review layouts* for optional corrections, or try an original passage in a new tab.
- **Corrected PDFs.** A PDF is saved with its pages as they look and Khmer Unicode under them, to search and copy.
- **Text extraction.** For saved web pages and Word 97–2003 files, edit the text and save an HTML or XHTML page or a Word (*.docx*) document. These copies contain only the edited text. You can also save UTF-8 text.
- **Conversion log.** Saved files come with a log of warnings, fonts, and layouts, unless you untick it. Text carries it after a separator, and other documents share a ZIP file with it. See [document support and limits](docs/IMPORT.md).
- Scans need OCR first. Word field codes stay unchanged, so updating a field in Word may bring back its original text.

The design is recorded in [DESIGN.md](DESIGN.md), and the changes in [CHANGELOG.md](CHANGELOG.md).

## Use

Use Node.js 22.13 or later. The document tests ran on Node.js 24. No package installation is needed.

```
node bin/khmercode.js old.txt > new.txt
node bin/khmercode.js --detect old.txt
node bin/khmercode.js booklet.pdf > booklet.txt
node bin/khmercode.js --detect page.xhtml
node bin/khmercode.js lesson.doc > lesson.txt
node bin/khmercode.js --layout abc old.txt > new.txt
node bin/khmercode.js --font "Limon S1" old.txt > new.txt
node bin/khmercode.js --list
```

Without *--layout*, the likeliest layout is used and named on standard error, with the runner-up. *--font* takes the layout from the name of the font the text was typed in, as a document or a PDF names it (*data/names.tsv*), and detects where the name stands for several layouts or for none known. *--to-legacy* goes the other way. The command reads plain text as UTF-8. It also accepts the document formats above, writes extracted text to standard output, and sends warnings to standard error. For documents, *--detect* reports the choices for each font. Text already in Khmer Unicode is left as it is, whatever *--layout* or *--font* says: a font's name or a layout chooses a table, it never forces a conversion. The fonts draw ៈ and the colon ៖ alike and the key of ៈ was typed for both, so the converter reads that key as ៈ at the end of a word too, and says on standard error how many words it read so; after a final sign (សម្គាល់៖) it is the colon. It also says there what it does not mend: characters lost in copying, control characters, signs a space cut from their letter, impossible clusters, keys typed twice and read once, and a text read with Khek's Macintosh twin because it holds characters only a Macintosh gives. A word cut by a hyphen at a line end is joined again where the layout has no key for the hyphen and the word list knows the joined word.

In a page or a program, load *js/khmercode.js*, *data/layouts.js*, *data/model.js*, *data/spelling.js*, and, for font names, *data/names.js*, then call `Khmercode.detect(text)` or `Khmercode.toUnicode(text, "limon")`. With *data/words.js* loaded too, `Khmercode.verdict(text)` says what can be told of a text, as the website words it: a kind (`likely`, `close`, `draft`, `short`, `mixed`, `unknown`, `unicode`, `not-khmer`, `empty`), the layout, its look-alikes, and the layouts a menu should offer first. `Khmercode.layoutOfFont("ABCDEF+LimonS1")` gives the layout of a font's name, or null where the name is unknown, stands for several, or is also the name of a Unicode font (`Khmercode.fontInfo` gives the candidate layouts and the reason); `Khmercode.toUnicode(text, layout, report)` fills *report.wordFinalVisarga* with the number of words read as ending in ៈ, some of which may be colons, and counts the rest as *lostBytes*, *controls*, *loneSigns*, *invalidClusters*, *doubledKeys*, and *macTwin*; `Khmercode.joinLineEnds(text, layout, judge)` joins words cut at line ends.

When the exact font is known, `Khmercode.toUnicode(text, "limon", null, "ThoeunA1")` uses that face’s own readings (*data/font-keys.tsv*). Document conversion supplies the name for each run. Keep combining marks in their original order when pasting CKS Moul. Normalizing Latin text first can turn two legacy keys into one.

Run `node tools/pack.js --check` to check the small yes/no detector in the neighboring Khmeroman checkout. Use `node tools/pack.js --sync` to refresh it. Either accepts the checkout path as its last argument. Layouts, font decisions, and document readers stay in Khmercode. Khmeroman links here on request with the text in a URL fragment. Khmercode reads it into an empty input and removes the fragment where the browser allows it.

## Limits

- A pasted text is taken for one layout; a document is converted font by font.
- Layouts that differ on a few codes only (Limon and Truth, the forms of ABC, a layout and its variants) cannot be told apart from a short text. Between families, the one more fonts follow is proposed; within a family, among the readings within 1 % of the best, the one that leaves fewer characters unread, then the one the caller's judge rates higher, then the layout more fonts follow.
- Four layouts have no complete font file. Courbevoie is known from pictures and a catalog table. The Center for Khmer Studies fonts, Banteaymeanchey-Normal, and AKSARCHREANG are known from PDF subsets and their texts. Every layout has passed the draft threshold. Some keys still have only one source, and others remain open (*data/layouts.json*).
- In pasted text, Latin passages that read as ordinary writing are kept. Inside a document, Latin typed in a legacy font is converted with the rest, as is Latin too short or too unlike ordinary writing to be told apart (*docs/FINDINGS.md*, Latin among legacy text).
- Text made on a Macintosh must be given by its bytes, read as Windows-1252. Text a PDF of the Macintosh editions of Khek gives, as Mac Roman characters, is read as it is (`khek-mac`).
- The conversion was checked on 58.19 million letters of real text, 41.98 million of them in the Limon fonts of one government library: FK, Truth, Limon and its Chhay, CAK, Sekmeas, Pisnulok, Thoeun, Truth 11, Wat Phnom, and other renamed faces, AKSARCHREANG, Apsara, Ekreach New and the other New fonts, Baidok, Khek (on Windows and the Macintosh), Kaoh Kong, FTC, Prum Toch and the other Thom and Toch faces, ABC and its zero-space form, Khmer1, the CFC Kh- fonts, the Sekmeas fonts of 2006, the fonts of the Center for Khmer Studies, Banteaymeanchey-Normal, Krakor, the alphabet tables of Aksor Khmer, and a short passage in TSSeSann: 98.5 % of the letters fall in words the dictionaries know (a little more without a Buddhist dictionary whose Pali terms they mostly lack). A separate check used 183 archived titles typed in Anlongvill Khek. Layouts without real text rely on the glyph evidence and round trips.

## What is here

- *index.html*, *css/*, *js/app.js*, *js/wordmark.js*, *webfonts/*, and the icons: the website
- *js/khmercode.js*: the converter, the reordering, the detection, and the verdict
- *data/words.js*: the words of SIL's Khmer line-breaking dictionary, which rate each reading (*tools/words.py*)
- *data/layouts.js* and *data/layouts.json*: the tables, and for each code its grade
- *data/pdf/watchtower.tsv*: the encoding of the Watch Tower Society's Khmer fonts, read from its PDFs (*docs/WATCHTOWER.md*); a table for a PDF reader, not a keyboard layout
- *docs/WANTED.md*: the fonts identified but not found, with every known name, and what would help
- *data/rulings.tsv*: every code where the witnesses disagreed, what was chosen, and how
- *data/grouping.tsv*: which fonts follow which layout, and why
- *data/witnesses/*: the hand-made tables, readings by eye, readings of the charts, codes settled by real text, and a font read through a held font of its design (*twin.tsv*), that the codes are weighed with
- *data/fonts.tsv*: every font held and placed, with the layout it follows, and *data/fonts-unplaced.tsv*, those that were not
- *data/names.tsv* and *data/names.js*: font names as documents, files, and web pages write them, with the layout each stands for and how that is known
- *data/figures.js*: the figures the website gives of the tables, written from them by *tools/figures.js*
- *data/fonts-charted.tsv*: the fonts known only from pictures (the old khmerfonts.info catalog's charts of them, and two Type 1 fonts drawn here), with the layout each follows
- *data/sources.tsv*: where every font pack came from, with its size and SHA-256
- *tools/*: the scripts that read the fonts and build the tables
- [The method](docs/METHOD.md), and [what was found](docs/FINDINGS.md)

No legacy font is kept here (the fonts in *webfonts/* are the website's own). The legacy fonts are old freeware and commercial work with no stated terms; they are read, and only the tables derived from them are published.

## Test

`node --test "tests/*.test.js"`

The font extraction tests need Python 3 with fontTools. Set `PYTHON` to the interpreter if it goes by another name than `python` or `python3`. Setting `KHMERCODE_NO_PYTHON` skips those tests for a JavaScript-only run.

The tests of the website (*tests/page.test.js*) drive a headless Edge or Chrome, with no window, and are skipped where neither is found.

## License

The local PDF reader includes a modified build of Mozilla PDF.js 6.5.438 under the [Apache License 2.0](vendor/PDFJS-LICENSE.txt). See [the build instructions](docs/IMPORT.md).

The project's own code and tables are under the [MIT License](LICENSE). Codes that rest on the Khmer Converter of the KhmerOS project alone come from its tables (LGPL 2.1 or later), as do the converted tables in *data/witnesses/khmeros.tsv*; *data/witnesses/pan.tsv* and *teuktrey.tsv* are the tables of PAN Localization Cambodia and of the Teuk Trey converter, kept as evidence. The tables of khmerfonts.info (GPL 2 or later) were consulted as a witness and are not included. Of the 10,781 codes, 132 still rest on that catalog alone. Without the variants the count is 128 of 8,837. The separately keyed `khek-mac` repeats 190 codes, 0 of them on the catalog alone. Each such reading is graded *single: catalog* in *data/layouts.json*. The two lists of real texts use two of them (four occurrences in Apsara). The pictures the catalog drew from its fonts are not included either; *data/witnesses/charts.tsv* holds this project's own readings of them. *data/model.js* is counted over the words of Google's Khmer lexicon ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), and *data/words.js* holds the words of SIL's Khmer line-breaking dictionary (MIT, *docs/licenses/khmerlbdict-MIT.txt*). The website's fonts, Arimo, Cambo, Tinos, and Noto Serif Khmer, are under the SIL Open Font License (*webfonts/*).

The wordmark and the icon are not covered by the MIT License. They are built from AngloAngkor, a commercial font, under its license, and remain the project's own marks: copies and forks of the page should replace them.