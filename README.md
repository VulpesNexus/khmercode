# Khmercode

Converts Khmer text typed with legacy fonts to Unicode, and works out the layouts of those fonts from the fonts themselves.

Before Unicode, Khmer was typed with fonts that drew Khmer signs on the codes of Latin letters. Copied out of an old document, such text reads `GkSrbBa©Úl`. Each family of fonts laid the signs out differently, so the same letters mean different Khmer in Limon, ABC, Khek, or FK.

*Khmercode* holds a table for 21 layouts. Fourteen were read from 276 fonts, by matching the drawing of each glyph to the same drawing in a Unicode Khmer font; seven are older hand-written tables kept as they are. It finds the layout of a text by itself.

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
- Layouts that differ on a few codes only (Limon and Truth, the forms of ABC) cannot be told apart from a short text. The one more fonts follow is proposed.
- Four layouts are drafts, read from too few fonts to trust: see `--list`.
- Latin text inside a legacy document is converted with the rest.
- The conversion was checked on eight real texts, all in Limon or ABC, and reads right on them. The other layouts were only checked on text sent through each and back.

## What is here

- *js/khmercode.js*: the converter, the reordering, and the detection
- *data/layouts.js* and *data/layouts.json*: the tables, and for each code how it was settled
- *data/fonts.tsv*: every legacy font studied, with the layout it follows
- *data/sources.tsv*: where every font pack came from, with its size and SHA-256
- *tools/*: the scripts that read the fonts and build the tables
- [The method](docs/METHOD.md), and [what was found](docs/FINDINGS.md)

No font file is kept here. The fonts are old freeware and commercial work with no stated terms; they are read, and only the tables derived from them are published.

## Test

`node --test "tests/*.test.js"`

## License

The code and the tables are under the [MIT License](LICENSE). The seven older tables come from the Khmer Converter of the KhmerOS project (LGPL 2.1 or later), through [khmerconv](https://github.com/buganini/khmerconv), and *data/model.js* is counted over the words of Google's Khmer lexicon ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
