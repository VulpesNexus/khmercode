# Method

## The question

A legacy font is an ordinary font whose letter *k* draws ក, or ស, or ឡ, depending on the family. To convert text typed with it, one needs the layout: which Khmer sign each character draws. The Khmer Converter of the KhmerOS project carries such tables for eleven layouts, written by hand in the 2000s. Many more families of fonts exist, and nothing says which layout each one follows.

## Reading the layout from the font

A font does not say what its glyphs are, since they are named after the Latin letters they replace. But many legacy typefaces were later reissued as Unicode Khmer fonts, with the same drawings. A Unicode font does say what each glyph is: its character map names the letters, and its substitution tables name the subscripts and ligatures built from them.

So each legacy glyph is matched to a near-identical drawing in a Unicode font, and takes its label.

1. *tools/outlines.py* lists the fonts, sets aside duplicates by hash, and records which have Unicode Khmer. For those it reads the label of each glyph from the character map and from the ligature and single substitutions of GSUB.
2. *tools/raster.py* draws every glyph from its outline as a picture of 24 by 24, scaled to fit, and keeps its proportions and its height above the baseline. Drawing from the outline makes the comparison independent of scale and of how the points are placed.
3. *tools/build.py* labels the glyphs and sorts the fonts. A **tight** label is a legacy glyph that is nearly the same picture as a glyph of a Unicode font, or as a legacy glyph labeled that way. A **loose** label is a vote among the most similar labeled glyphs of any typeface. Fonts with enough tight labels found the layouts. A font without a twin is placed in the layout its loose labels fit, and fonts that fit none are gathered into new layouts when they agree with each other. A build of a larger corpus relabels every font a little, since the basis its pictures are compared in is drawn from a sample of the whole corpus, and numbers its groups anew; so fonts found later take their labels from a build of the enlarged corpus, and the fonts held before keep theirs.
4. *tools/witnesses.py* turns the hand-made tables and the readings by eye into small tables in *data/witnesses/*, once.
5. *tools/finalize.py* places the fonts as *data/grouping.tsv* says, tests each font against its layout's table, weighs every code with every witness, applies *data/rulings.tsv*, and writes the tables, *data/fonts.tsv*, and *data/fonts-unplaced.tsv*; fonts that draw no Khmer at all, named in *data/grouping.tsv*, are left out of both. *tools/proof.py* draws the unsettled codes for the eye.
6. *tools/model.py* counts how often each sign follows each other sign in Khmer words, which is what tells the layouts apart when a text is converted with each of them.
7. *tools/realtext.js* converts real texts and counts the letters that fall in words the dictionaries of Khmeroman know.

## Which character is which

A legacy text is made of the characters that the bytes 21 to FF become when Windows reads them in code page 1252: byte 80 is €, not U+0080. A font says what it draws for a character in up to three tables, and they do not mean the same thing: a Unicode table is read as it is, while a symbol table holds bytes and a Macintosh table bytes of Mac Roman. The first version read all three alike, which put the wrong sign on part of the upper range; agreement of FK with its older table went from 84 % to 98 % once this was right.

## Latin among the Khmer

Legacy fonts keep Latin digits and punctuation, moved to other keys: in Limon, *!* draws 1. Labeled from Khmer drawings only, a Latin 7 becomes the Khmer sign it resembles most. So digits and punctuation of ordinary Latin fonts are labels too. They are the weakest labels: a Latin reading yields to the older table wherever there is one.

## Settling a code

Each code is weighed by families of witnesses: the drawings, the readings by eye of the sheets, the KhmerOS converter, the PAN Localization tables, the Teuk Trey tables, the per-font tables of khmerfonts.info, and makers' tables. Tables copied from one another count once: the PAN tables of ABC, Limon, and FK give what the KhmerOS ones give, slips included, and count with them. The khmerfonts.info tables are read from where they are and only their agreement is recorded here.

Readings are compared once normalized: ឣ is អ and ឤ អា, ោ and ើ are their right parts where a font draws only those, the subscripts ដ and ត are one drawing, ឲ្យ and ឱ្យ one word, the inherent ឵ and the deprecated ៓ are ា and ំ, and invisible spaces and the converter's mark U+17EA are left out. The drawings count where most of a layout's fonts agree (80 % of the weight); a Latin reading of them, and an unsure reading by eye, can agree with a table but never stand against it.

A code is *agreed* when two families or more give one sign and none another, *single* when one family alone gives it, *ruled* when they disagree and a decision is recorded in *data/rulings.tsv*, and *open* when it cannot be settled: it is then left out of the table. Decisions are taken by the drawing, looked at large beside the candidate signs; by real text, converting it with each candidate and counting the words the dictionaries know; by a clear majority of families against one; by the depth of the glyph below the baseline, between a letter and its subscript; and, where the drawing is a Latin sign that looks like a Khmer one, by the tables that name it.

A font belongs to a layout when its labels agree with the table on 85 % of the codes both give, and no letter differs but for the pairs one stroke apart the labels confuse. Fonts converted from the Macintosh show their glyphs at the characters their Mac bytes are in Mac Roman, and are read by those bytes.

## From the order of writing to the order of Unicode

A legacy text keeps signs as they are written on the line. A vowel written left of its consonant (េ, ែ, ៃ) and the subscript រ come before it, and a vowel in two parts is typed as its parts: ោ is េ before the consonant and ា after. The converter puts each of these after its consonant, joins the parts, and orders the signs of a cluster as Unicode does: subscripts, with រ last, then the shifter, the vowel, and the other signs.

Three spellings are settled by rule, because one drawing stands for two things: ញ above a subscript is typed as ព and ា, a vowel of the syllable sometimes between them and the subscript; the subscript under ណ is ដ, and ត elsewhere; and ុ under a vowel written above the line is the shifter the consonant takes.

## What did not work

- **Resemblance across typefaces.** Calling two fonts alike when the same codes look alike groups fonts by typeface and not by layout: a display face and a text face disagree on most glyphs even with one layout.
- **Identical outlines.** Comparing outlines point for point matched only four fonts. A reissue is rarely a copy: points move by a unit, or the scale changes.
- **Soundness of the spelling alone** does not find the layout of a text: a wrong layout often yields signs that could be Khmer. How usual each sign is after the one before it does.
