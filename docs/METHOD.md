# Method

## The question

A legacy font is an ordinary font whose letter *k* draws ក, or ស, or ឡ, depending on the family. To convert text typed with it, one needs the layout: which Khmer sign each character draws. The Khmer Converter of the KhmerOS project carries such tables for eleven layouts, written by hand in the 2000s. Many more families of fonts exist, and nothing says which layout each one follows.

## Reading the layout from the font

A font does not say what its glyphs are, since they are named after the Latin letters they replace. But many legacy typefaces were later reissued as Unicode Khmer fonts, with the same drawings. A Unicode font does say what each glyph is: its character map names the letters, and its substitution tables name the subscripts and ligatures built from them.

So each legacy glyph is matched to a near-identical drawing in a Unicode font, and takes its label.

1. *tools/outlines.py* lists the fonts, sets aside duplicates by hash, and records which have Unicode Khmer. For those it reads the label of each glyph from the character map and from the ligature and single substitutions of GSUB.
2. *tools/raster.py* draws every glyph from its outline as a picture of 24 by 24, scaled to fit, and keeps its proportions and its height above the baseline. Drawing from the outline makes the comparison independent of scale and of how the points are placed.
3. *tools/build.py* labels the glyphs and sorts the fonts. A **tight** label is a legacy glyph that is nearly the same picture as a glyph of a Unicode font, or as a legacy glyph labeled that way. A **loose** label is a vote among the most similar labeled glyphs of any typeface. Fonts with enough tight labels found the layouts. A font without a twin is placed in the layout its loose labels fit, and fonts that fit none are gathered into new layouts when they agree with each other.
4. *tools/finalize.py* writes the tables, weighing each code against the older table of the same layout where there is one. *tools/proof.py* draws the unsettled codes for the eye.
5. *tools/model.py* counts how often each sign follows each other sign in Khmer words, which is what tells the layouts apart when a text is converted with each of them.

## Which character is which

A legacy text is made of the characters that the bytes 21 to FF become when Windows reads them in code page 1252: byte 80 is €, not U+0080. A font says what it draws for a character in up to three tables, and they do not mean the same thing: a Unicode table is read as it is, while a symbol table holds bytes and a Macintosh table bytes of Mac Roman. The first version read all three alike, which put the wrong sign on part of the upper range; agreement of FK with its older table went from 84 % to 98 % once this was right.

## Latin among the Khmer

Legacy fonts keep Latin digits and punctuation, moved to other keys: in Limon, *!* draws 1. Labeled from Khmer drawings only, a Latin 7 becomes the Khmer sign it resembles most. So digits and punctuation of ordinary Latin fonts are labels too. They are the weakest labels: a Latin reading yields to the older table wherever there is one.

## Settling a code

For each code of a layout, in this order: the fonts and the older table agree; a reading that drawings cannot tell from a Latin sign (៉ and ”, ៈ and :) goes by the older table; a Khmer sign that most fonts of the layout draw wins over the older table and is marked; a weak reading yields to the older table; without an older table, only a reading most fonts share is kept. *data/layouts.json* records the count of each case, and the codes marked.

## From the order of writing to the order of Unicode

A legacy text keeps signs as they are written on the line. A vowel written left of its consonant (េ, ែ, ៃ) and the subscript រ come before it, and a vowel in two parts is typed as its parts: ោ is េ before the consonant and ា after. The converter puts each of these after its consonant, joins the parts, and orders the signs of a cluster as Unicode does: subscripts, with រ last, then the shifter, the vowel, and the other signs.

Three spellings are settled by rule, because one drawing stands for two things: ញ above a subscript is typed as ព and ា; the subscript under ណ is ដ, and ត elsewhere; and ុ under a vowel written above the line is the shifter the consonant takes.

## What did not work

- **Resemblance across typefaces.** Calling two fonts alike when the same codes look alike groups fonts by typeface and not by layout: a display face and a text face disagree on most glyphs even with one layout.
- **Identical outlines.** Comparing outlines point for point matched only four fonts. A reissue is rarely a copy: points move by a unit, or the scale changes.
- **Soundness of the spelling alone** does not find the layout of a text: a wrong layout often yields signs that could be Khmer. How usual each sign is after the one before it does.
