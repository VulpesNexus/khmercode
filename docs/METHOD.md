# Method

## The question

A legacy font is an ordinary font whose letter *k* draws ក, or ស, or ឡ, depending on the family. To convert text typed with it, one needs the layout: which Khmer sign each code draws. Existing converters carry such tables for eleven layouts, written by hand in the 2000s. Many more families of fonts exist, and nothing says which layout each one follows.

## Reading the layout from the font

A font does not say what its glyphs are, since they are named after the Latin letters they replace. But many legacy typefaces were later reissued as Unicode Khmer fonts, with the same drawings. A Unicode font does say what each glyph is: its character map names the letters, and its substitution tables name the subscripts and ligatures built from them.

So each legacy glyph is matched to a near-identical drawing in a Unicode font, and takes its label.

1. *tools/outlines.py* lists the fonts, sets aside duplicates by hash, and records which have Unicode Khmer. For those it reads the label of each glyph from the character map and from the ligature and single substitutions of GSUB.
2. *tools/raster.py* draws every glyph from its outline as a picture of 24 by 24, scaled to fit, and keeps its proportions and its height above the baseline. Drawing from the outline makes the comparison independent of scale and of how the points are placed.
3. *tools/match.py* finds, for each legacy glyph, the nearest Unicode glyph, and accepts it only when the two are nearly the same picture. Labels are then carried between legacy fonts that share drawings. Fonts whose labeled codes agree are grouped into one layout, and each code takes the label most of them give.

## What did not work

- **Resemblance across typefaces.** Comparing each glyph of one font to the glyphs of another, and calling two fonts alike when the same codes look alike, groups fonts by typeface and not by layout: a display face and a text face disagree on most glyphs even with one layout.
- **Identical outlines.** Comparing outlines point for point matched only four fonts. A reissue is rarely a copy: points move by a unit, or the scale changes.

## Known faults of the first pass

- A stroke that is a sign by itself and part of another is labeled as either: the code of ា may come out as ោ, and ី as ើ.
- ឣ and អ are one drawing, and so are subscript ដ and subscript ត.
- Fonts that are not Khmer can pass for a layout when their glyphs are plain strokes: barcode fonts were taken for ា.
- A font with no Unicode twin is not labeled at all.
