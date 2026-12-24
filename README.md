# Khmercode

*the Khmer transcoder* · ខ្មែរកូដ

**[Open Khmercode](https://vulpesnexus.github.io/khmercode/)**

![Khmercode converting a line typed in Limon](docs/preview.png)

A web page that converts Khmer text typed with legacy fonts to Unicode. Before Unicode, Khmer was typed with fonts that drew Khmer signs on the codes of Latin letters. Copied out of an old document, such text reads `GkSrbBa©Úl`, and the same letters mean different Khmer in Limon, ABC, Khek, or FK. *Khmercode* finds out which layout a text was typed in. It knows 61 of them, read from 984 fonts, and converts whole documents font by font. It runs entirely in the browser and works offline.

## Use

Go to [vulpesnexus.github.io/khmercode](https://vulpesnexus.github.io/khmercode/). For use without a connection, [download it](https://github.com/VulpesNexus/khmercode/archive/refs/heads/main.zip) and open *index.html*. There is nothing to install or build.

Paste or type legacy text. The Khmer appears in Unicode, ready to copy, under a sentence that says which layout was used and how sure that is. If a passage looks wrong, the menu offers the layouts that fit first, then all the others. Pasted text carries no font names, so paste a text typed with several fonts one part at a time.

For a document, drop the file anywhere on the page. Word (*.docx*), PowerPoint, OpenDocument, and RTF files keep their formatting, and a PDF keeps its pages as they look, with Khmer Unicode under them to search and copy. Saved web pages and Word 97–2003 files give their text alone. [Reading documents](docs/IMPORT.md) tells what each format keeps.

Converted text is set in *Khmer OS Battambang*. Install that font, or the program shows another one. *Review layouts* changes the layout of a font. A log of warnings, fonts, and layouts comes with the saved file, unless you untick it.

To transcribe the result, paste it into [Khmeroman](https://vulpesnexus.github.io/khmeroman/). For the two pages to find each other offline, keep them in neighboring folders named *khmercode* and *khmeroman*, each with its own *index.html*.

The conversion also runs [from the command line and in other programs](docs/PROGRAM.md).

To share a layout, keyboard chart, or correction, write to `pu.barang.kmeng.steav☆gmail.com` (☆ → @). The [wanted fonts guide](docs/WANTED.md) explains which samples help.

## Limits

- The conversion was checked on 58.19 million letters of real text: 98.5 % of the letters fall in words the dictionaries know. Some keys rest on one source, and others are still open ([data notes](docs/DATA.md)).
- A pasted text is taken for one layout. Layouts that differ on a few keys only, such as Limon and Truth, cannot be told apart from a short text.
- In pasted text, Latin passages that read as ordinary writing are kept. In a document, Latin typed in a legacy font is converted with the rest.
- Scans need OCR first.
- The visible text of a corrected PDF is a drawing. A PDF editor can no longer change it.
- Word field codes stay unchanged, so updating a field in Word may bring back its original text.

## Test

`node --test --test-concurrency=1 "tests/*.test.js"` needs Node.js 22.13 or later. The page tests use Edge or Chrome, without a window, and are skipped if neither is found. The tests that read fonts need Python 3 with fontTools: set `PYTHON` if the interpreter has another name, or `KHMERCODE_NO_PYTHON` to skip them.

## More

- [Reading documents](docs/IMPORT.md): formats, what is saved, and limits
- [Command line and programs](docs/PROGRAM.md)
- [Data](docs/DATA.md): what each file holds, how far it was checked, and how to rebuild it
- [Method](docs/METHOD.md) and [findings](docs/FINDINGS.md)
- [Fonts still wanted](docs/WANTED.md)
- [Design](DESIGN.md)
- [Changelog](CHANGELOG.md)

## License

The project's own code and tables are under the [MIT License](LICENSE). These parts keep their own, with their sources in [NOTICE.md](NOTICE.md):

- *vendor/pdf.js*: [Apache License 2.0](vendor/PDFJS-LICENSE.txt)
- The codes that rest on the KhmerOS converter alone: [LGPL 2.1](docs/licenses/LGPL-2.1.txt) or later
- The codes that rest on the PAN Localization converter alone: [GPL 3](docs/licenses/GPL-3.0.txt)
- *data/words.js*: [MIT](docs/licenses/khmerlbdict-MIT.txt), from [khmerlbdict](https://github.com/silnrsi/khmerlbdict)
- *data/model.js*: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), counted over Google's Khmer lexicon
- *data/spelling.js*: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and [LGPL 2.1](docs/licenses/LGPL-2.1.txt), from Google's Khmer lexicon and the Chuon Nath dictionary
- *webfonts/*: SIL Open Font License 1.1
- The wordmark and the icon are not covered by the MIT License. They are built from AngloAngkor, a commercial font, under its license, and remain the project's own marks: copies and forks of the page should replace them.
