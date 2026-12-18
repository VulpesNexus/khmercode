# Khmercode

Tables and tools for Khmer text typed with legacy fonts.

Before Unicode, Khmer was typed with fonts that drew Khmer signs on the codes of Latin letters. Copied out of an old document, such text reads `GkSrbBa©Úl`. Each family of fonts laid the signs out differently, so the same letters mean different Khmer in Limon, ABC, Khek, or FK.

*Khmercode* works out those layouts from the fonts themselves, by matching the drawing of each glyph to the same drawing in a Unicode Khmer font. It is a work in progress: the layouts below are a first pass, and nothing here converts text yet.

## What is here

- *data/layouts.json*: the layouts found so far, each with the fonts that use it and the Khmer sign of each code
- *data/sources.tsv*: where every font pack studied came from, with its size and SHA-256
- *tools/*: the scripts that read the fonts and build the layouts
- [The method](docs/METHOD.md), and [what was found](docs/FINDINGS.md)

No font file is kept here. The fonts are old freeware and commercial work with no stated terms; they are read, and only the tables derived from them are published.

## Use

The tools need Python 3.11 or later with fontTools, NumPy, SciPy, and Pillow. With the font packs unpacked into a folder:

```
python -I tools/outlines.py work/outlines.json <folder>...
python -I tools/raster.py work/raster.npz work/outlines.json <folder>...
python -I tools/match.py work/raster.npz work/outlines.json data/layouts.json
```

## License

The code and the tables are under the [MIT License](LICENSE).
