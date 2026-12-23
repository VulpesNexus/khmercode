# Third-party material

The [MIT License](LICENSE) covers the project's own code, tables, and documents. The following parts have other sources and terms.

| Part | Source | Terms |
| --- | --- | --- |
| *vendor/pdf.js* | Mozilla PDF.js 6.5.438, modified by *tools/pdf-vendor.py* | [Apache License 2.0](vendor/PDFJS-LICENSE.txt) |
| *data/witnesses/khmeros.tsv*, and the codes in *data/layouts.json* and *data/layouts.js* that rest on it alone (graded `single:khmeros`) | [Khmer Converter](https://sourceforge.net/p/khmer/code/) of the KhmerOS project, *fontdata.xml*, revision 119, converted to a table | [LGPL 2.1](docs/licenses/LGPL-2.1.txt) or later |
| *data/words.js* | [SIL Khmer line-breaking dictionary](https://github.com/silnrsi/khmerlbdict), its words only | [MIT](docs/licenses/khmerlbdict-MIT.txt) |
| *data/model.js* | [Google language resources, Khmer lexicon](https://github.com/google/language-resources/tree/master/km/data), as counts of which sign follows which | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| *webfonts/* | Arimo, Cambo, Tinos, and Noto Serif Khmer | SIL Open Font License 1.1, in the files beside them |
| The wordmark and the icon | Drawn from AngloAngkor, a commercial font by Monotype, under a desktop license | Not covered by the MIT License. They are the project's own marks: copies and forks should replace them. |

## Tables kept as evidence

*data/witnesses/pan.tsv* and *data/witnesses/teuktrey.tsv* hold what two public converters read on each key: the dictionaries of PAN Localization Cambodia, and Teuk Trey, which the Open Forum of Cambodia offered for download from 2001 to 2003. *data/witnesses/makers.tsv* holds UniType's map of its own fonts. No terms were found for the PAN, Teuk Trey, and UniType tables. They are here so that each reading can be checked. A maker who wants one removed can write to the address in the [README](README.md).

## The khmerfonts.info catalog

The conversion tables of [khmerfonts.info](https://www.khmerfonts.info/) (GPL 2 or later) were consulted key by key, as one witness among others. They are not copied here. *data/rulings.tsv* quotes a reading of theirs where it was weighed, and 132 of the 10,782 codes rest on them alone. Those are graded `single:catalog` in *data/layouts.json*.
