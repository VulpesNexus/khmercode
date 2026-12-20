# Khmercode

Converts Khmer text typed with legacy fonts to Unicode, and works out the layouts of those fonts from the fonts themselves.

Before Unicode, Khmer was typed with fonts that drew Khmer signs on the codes of Latin letters. Copied out of an old document, such text reads `GkSrbBa©Úl`. Each family of fonts laid the signs out differently, so the same letters mean different Khmer in Limon, ABC, Khek, or FK.

*Khmercode* holds a table for 56 layouts, eight of them variants of another for fonts that draw a few signs of their own, read from 966 fonts by matching the drawing of each glyph to the same drawing in a Unicode Khmer font, or to a held font of the same design, from 10 more known only from pictures of their glyphs, and from fonts embedded in PDFs, and weighed code by code against the hand-made tables of other converters, readings by eye, and real text. Every code carries a grade. It finds the layout of a text by itself.

## Use

It needs Node.js 22 or later, and nothing else.

```
node bin/khmercode.js old.txt > new.txt
node bin/khmercode.js --detect old.txt
node bin/khmercode.js --layout abc old.txt > new.txt
node bin/khmercode.js --list
```

Without *--layout*, the likeliest layout is used and named on standard error, with the runner-up. *--to-legacy* goes the other way. Text is read as UTF-8; save a legacy document as plain text first.

In a page or a program, load *js/khmercode.js*, *data/layouts.js*, *data/model.js*, and *data/spelling.js*, then call `Khmercode.detect(text)` or `Khmercode.toUnicode(text, "limon")`.

## Limits

- A text is taken for one layout. A document that mixes fonts has to be converted in parts.
- Layouts that differ on a few codes only (Limon and Truth, the forms of ABC, a layout and its variants) cannot be told apart from a short text. Between families, the one more fonts follow is proposed; within a family, the reading that scores higher, and on a tie the layout a variant extends.
- Three layouts are drafts, resting on one kind of evidence: `--list` says on which, and which layouts are variants. Three others are no drafts but are known without a font file: Courbevoie rests on pictures of one font, Khmer Courier Jyf, and its table; the layout of the Center for Khmer Studies fonts on the fonts six books of 2008 to 2010 embed, their text, and the chart and table of one of them; that of Banteaymeanchey-Normal (`banteaymeanchey`) on the fonts one PDF of 2014 embeds and its text. Some codes of each layout are left open (*data/layouts.json*).
- Latin text inside a legacy document is converted with the rest.
- Text made on a Macintosh must be given by its bytes, read as Windows-1252. Text a PDF of the Macintosh editions of Khek gives, as Mac Roman characters, is read as it is (`khek-mac`).
- The conversion was checked on 10.04 million letters of real text in FK, Truth, Limon and its Chhay, Sekmeas, Pisnulok, Thoeun, Truth 11, Wat Phnom, and Bidokk1 faces, Ekreach New, Khek (on Windows and the Macintosh), Kaoh Kong, FTC, the fonts of the Center for Khmer Studies, Banteaymeanchey-Normal, and Krakor, known from a PDF: 97.3 % of the letters fall in words the dictionaries know (97.6 % without a Buddhist dictionary whose Pali terms they mostly lack). The other layouts were only checked on text sent through each and back.

## What is here

- *js/khmercode.js*: the converter, the reordering, and the detection
- *data/layouts.js* and *data/layouts.json*: the tables, and for each code its grade
- *data/pdf/watchtower.tsv*: the encoding of the Watch Tower Society's Khmer fonts, read from its PDFs (*docs/WATCHTOWER.md*); a table for a PDF reader, not a keyboard layout
- *docs/WANTED.md*: the fonts identified but not found, with every known name, and what would help
- *data/rulings.tsv*: every code where the witnesses disagreed, what was chosen, and how
- *data/grouping.tsv*: which fonts follow which layout, and why
- *data/witnesses/*: the hand-made tables, readings by eye, readings of the charts, codes settled by real text, and a font read through a held font of its design (*twin.tsv*), that the codes are weighed with
- *data/fonts.tsv*: every font held and placed, with the layout it follows, and *data/fonts-unplaced.tsv*, those that were not
- *data/fonts-charted.tsv*: the fonts known only from pictures (the old khmerfonts.info catalog's charts of them, and two Type 1 fonts drawn here), with the layout each follows
- *data/sources.tsv*: where every font pack came from, with its size and SHA-256
- *tools/*: the scripts that read the fonts and build the tables
- [The method](docs/METHOD.md), and [what was found](docs/FINDINGS.md)

No font file is kept here. The fonts are old freeware and commercial work with no stated terms; they are read, and only the tables derived from them are published.

## Test

`node --test "tests/*.test.js"`

## License

The code and the tables are under the [MIT License](LICENSE). Codes that rest on the Khmer Converter of the KhmerOS project alone come from its tables (LGPL 2.1 or later), as do the converted tables in *data/witnesses/khmeros.tsv*; *data/witnesses/pan.tsv* and *teuktrey.tsv* are the tables of PAN Localization Cambodia and of the Teuk Trey converter, kept as evidence. The tables of khmerfonts.info (GPL 2 or later) were consulted as a witness and are not included; 1,576 of the 9,886 codes (1,365 of 8,373 without the variants, which repeat most codes of the layouts they extend; and 8 of the 184 that `khek-mac` repeats) rest on their reading alone, each graded *single: catalog* in *data/layouts.json*, and are still to be confirmed against the drawings. The pictures the catalog drew from its fonts are not included either; *data/witnesses/charts.tsv* holds this project's own readings of them. *data/model.js* is counted over the words of Google's Khmer lexicon ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
