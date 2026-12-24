# Third-party material

The [MIT License](LICENSE) covers the project's own code, tables, and documents. The following parts have other sources and terms.

| Part | Source | Terms |
| --- | --- | --- |
| *vendor/pdf.js* | Mozilla PDF.js 6.5.438, modified by *tools/pdf-vendor.py* | [Apache License 2.0](vendor/PDFJS-LICENSE.txt) |
| *data/witnesses/khmeros.tsv*, and the codes in *data/layouts.json* and *data/layouts.js* that rest on it alone (graded `single:khmeros`) | [Khmer Converter](https://sourceforge.net/p/khmer/code/) of the KhmerOS project, *fontdata.xml*, revision 119, converted to a table | [LGPL 2.1](docs/licenses/LGPL-2.1.txt) or later |
| *data/witnesses/pan.tsv*, and the codes in *data/layouts.json* and *data/layouts.js* that rest on it alone (graded `single:pan`) | The Khmer encoding converter of [PAN Localization Cambodia](https://web.archive.org/web/20130107035549/http://www.panl10n.net/cambodia-phase-ii/), release of 2008 for Linux, its dictionaries converted to a table | [GPL 3](docs/licenses/GPL-3.0.txt) |
| *data/words.js* | [SIL Khmer line-breaking dictionary](https://github.com/silnrsi/khmerlbdict), its words only | [MIT](docs/licenses/khmerlbdict-MIT.txt) |
| *data/model.js* | [Google language resources, Khmer lexicon](https://github.com/google/language-resources/tree/master/km/data), as counts of which sign follows which | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| *data/spelling.js* | Which of ដ and ត a subscript is, by the consonant above it and by word, drawn from [Google language resources, Khmer lexicon](https://github.com/google/language-resources/tree/master/km/data), and from the Chuon Nath dictionary as the Buddhist Institute's *Khmer Dictionary v2.0* holds it (both as [Khmeroman](https://github.com/VulpesNexus/khmeroman/blob/main/docs/DATA.md) carries them) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for what comes from Google, [LGPL 2.1](docs/licenses/LGPL-2.1.txt) for what comes from the dictionary |
| *webfonts/* | Arimo, Cambo, Tinos, and Noto Serif Khmer | SIL Open Font License 1.1, in the files beside them |
| The wordmark and the icon | Drawn from AngloAngkor, a commercial font by Monotype, under a desktop license | Not covered by the MIT License. They are the project's own marks: copies and forks should replace them. |

## Tables of other converters

- **PAN Localization Cambodia.** The project's page for its second phase offered the converter these tables come from, "Khmer Encoding Conversion (Java Application)", with a link to the GPL 3 ([capture of 2013-01-07](https://web.archive.org/web/20130107035549/http://www.panl10n.net/cambodia-phase-ii/)). The files name no license themselves. The project's older Windows converters had [stricter terms](https://web.archive.org/web/20130327152235/http://www.panl10n.net/Progress/License.htm), which allow no reuse without written permission. No table here was taken from them, but their list of fonts (*FontType.dat*, 2006) was consulted: 152 of the names in *data/names.tsv* cite it, and three rest on it alone (FK1s, FK2s, and Khek Riel).
- **Paeak Khmer '98.** The program says: "No Right Reserved", and "This program is not protected by the copyright law, so please distribute this program." *data/witnesses/ommony-imp.tsv* is its table from Ekreach New to Aksor Khmer.
- **Teuk Trey** (Open Forum of Cambodia, 2000 to 2003). Its license reserves all rights. It allows the package to be shared free of charge, but not changed. Its tables are not kept here.
- **UniType Global Writer.** Its license is for the buyer's own use, and allows no copies for others. Its map of the UT Khmer fonts is not kept here.

The Teuk Trey and UniType tables were consulted as witnesses, and stay outside the repository. *data/rulings.tsv* quotes a reading of theirs where it was weighed. No code rests on UniType's map alone, but 30 of the 10,782 rest on Teuk Trey alone, graded `single:teuktrey` in *data/layouts.json*. Such a reading says which sign a font has on a key. The license does not say whether its authors claim rights in single readings, and nobody has been asked. A maker who wants a reading or a table removed can write to the address in the [README](README.md).

## The khmerfonts.info catalog

The conversion tables of [khmerfonts.info](https://www.khmerfonts.info/) (GPL 2 or later) were consulted key by key, as one witness among others. They are not copied here. *data/rulings.tsv* quotes a reading of theirs where it was weighed, and 132 of the 10,782 codes rest on them alone. Those are graded `single:catalog` in *data/layouts.json*.
