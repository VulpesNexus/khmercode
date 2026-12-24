# Data

*Khmercode* knows 61 layouts, read from 984 fonts, pictures of others, fonts embedded in PDFs, earlier converters, and real text. Ten are variants, for fonts that draw a few signs of their own, and one (SraiKhmer) is a draft that rests on one kind of evidence. Each reading of a key has a grade that tells how well it is supported.

## What each file holds

- *index.html*, *css/*, *js/app.js*, *js/wordmark.js*, *webfonts/*, and the icons: the website
- *bin/khmercode.js*: the command line
- *js/khmercode.js*: the converter, the reordering, the detection, and the verdict
- the other files of *js/*: the readers and writers of documents ([Reading documents](IMPORT.md)), and *js/latin.js*, which finds the Latin passages to keep
- *data/words.js*: the words of SIL's Khmer line-breaking dictionary, which rate each reading (*tools/words.py*)
- *data/model.js*: how often each sign follows each other sign in Khmer words, for detection (*tools/model.py*)
- *data/spelling.js*: whether a subscript is ដ or ត, by the consonant above it and by word (*tools/spelling.py*)
- *data/layouts.js* and *data/layouts.json*: the tables, and for each code its grade
- *data/pdf/watchtower.tsv*: the encoding of the Watch Tower Society's Khmer fonts, read from its PDFs ([its document](WATCHTOWER.md)); a table for a PDF reader, not a keyboard layout
- *data/pdf/*: the other fonts read from PDFs, with their sources ([samples](PDF-SAMPLES.md), [font leads](FONT-LEADS.md), and [Siksacakr](SIKSACAKR.md))
- *data/bauhahn/*: what the files of the Bauhahn archive show ([its document](BAUHAHN.md))
- *data/specimens/*: readings of printed specimens ([six fonts](SIX-FONTS.md) and [font leads](FONT-LEADS.md))
- *data/rulings.tsv*: every code where the witnesses disagreed, what was chosen, and how
- *data/font-keys.tsv*: the keys of single fonts that differ from their layout, and *data/read-only.tsv*, keys that are read and never written
- *data/grouping.tsv*: which fonts follow which layout, and why
- *data/witnesses/*: the hand-made tables, readings by eye, readings of the charts, codes settled by real text, and a font read through a held font of its design (*twin.tsv*), that the codes are weighed with, but for the tables whose terms keep them out ([NOTICE.md](../NOTICE.md))
- *data/fonts.tsv*: every font held and placed, with the layout it follows, and *data/fonts-unplaced.tsv*, those that were not
- *data/names.tsv* and *data/names.js*: font names as documents, files, and web pages write them, with the layout each stands for and how that is known
- *data/figures.js*: the figures the website gives of the tables, written from them by *tools/figures.js*
- *data/fonts-charted.tsv*: the fonts known only from pictures (the old khmerfonts.info catalog's charts of them, and two Type 1 fonts drawn here), with the layout each follows
- *data/sources.tsv*: where every font pack came from, with its size and SHA-256
- *data/wanted.tsv*: the register of fonts sought on 2026-12-21 ([the guide](WANTED.md))
- *docs/open-positions.tsv*: the keys still open ([the review](OUTLINE-REVIEW.md)), and *docs/KHMER2.tsv*, the drawings of Khmer2 beside Khmer1 ([held material](HELD-REVIEW.md))
- *tools/*: the scripts that read the fonts and build the tables

Reasons and notes in these files cite paths such as *hunt/…*, and numbered batches of files received. They point to the work folder, which holds the fonts and texts studied and is not published.

No legacy font is kept here (the fonts in *webfonts/* are the website's own). Some of the legacy fonts are freeware, some are commercial, and a few are still sold. They were read, and only the tables derived from them are published.

## How far it was checked

The conversion was checked on 58.19 million letters of real text: 98.5 % of the letters fall in words the dictionaries know (a little more without a Buddhist dictionary whose Pali terms they mostly lack). Of these letters, 41.98 million are in the Limon fonts of one government library. A separate check used 183 archived titles typed in Anlongvill Khek. Layouts without real text rely on the glyph evidence and round trips.

The texts are in FK, Truth, Limon and its Chhay, CAK, Sekmeas, Pisnulok, Thoeun, Truth 11, Wat Phnom, and other renamed faces, AKSARCHREANG, Apsara, Ekreach New and the other New fonts, Baidok, Khek (on Windows and the Macintosh), Kaoh Kong, FTC, Prum Toch and the other Thom and Toch faces, ABC and its zero-space form, Khmer1, the CFC Kh- fonts, the Sekmeas fonts of 2006, the fonts of the Center for Khmer Studies, Banteaymeanchey-Normal, Krakor, the alphabet tables of Aksor Khmer, and a short passage in TSSeSann.

Four layouts have no complete font file. Courbevoie is known from pictures and a catalog table. The Center for Khmer Studies fonts, Banteaymeanchey-Normal, and AKSARCHREANG are known from PDF subsets and their texts. Every layout but SraiKhmer has passed the draft threshold. Some keys still have only one source, and others remain open (*data/layouts.json*).

The conversion tables of [khmerfonts.info](https://www.khmerfonts.info/) (GPL 2 or later) were consulted as a witness and are not copied. Of the 10,782 codes, 132 still rest on that catalog alone. Without the variants the count is 128 of 8,838. Not counted is `khek-mac`, Khek keyed as PDFs from a Macintosh give it, which repeats 190 codes. Real texts use only two of these codes, four times in all.

[HELD-REVIEW.md](HELD-REVIEW.md) and [OUTLINE-REVIEW.md](OUTLINE-REVIEW.md) are the reviews of the held material and of the open keys. [NOTICE.md](../NOTICE.md) lists the sources and their terms.

## Rebuild

*data/layouts.json*, *data/layouts.js*, and the lists of fonts are written by *tools/finalize.py* from *data/grouping.tsv*, *data/rulings.tsv*, *data/font-keys.tsv*, *data/witnesses/*, and the labels that *tools/build.py* reads from the fonts. The fonts, their labels, and the tables whose terms keep them out are not in the repository, so a rebuild needs them beside it.

```
python -I tools/finalize.py <build folder> . --catalog <tables of khmerfonts.info> --apart <tables kept out>
node tools/figures.js
```

*tools/names.py* writes the font names, and `node tools/preview.js` takes the picture of the README again.
