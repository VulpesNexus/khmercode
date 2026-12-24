# Command line and programs

## Command line

Use Node.js 22.13 or later. No package installation is needed.

```
node bin/khmercode.js old.txt > new.txt
node bin/khmercode.js --detect old.txt
node bin/khmercode.js booklet.pdf > booklet.txt
node bin/khmercode.js --detect page.xhtml
node bin/khmercode.js lesson.doc > lesson.txt
node bin/khmercode.js --layout abc old.txt > new.txt
node bin/khmercode.js --font "Limon S1" old.txt > new.txt
node bin/khmercode.js --list
```

Without *--layout*, the likeliest layout is used and named on standard error, with the runner-up. A text in which no legacy Khmer can be identified is written out unchanged, with a line on standard error that says so. *--font* takes the layout from the name of the font the text was typed in, as a document or a PDF names it (*data/names.tsv*). It detects where the name stands for several layouts or for none known. *--to-legacy*, with *--layout*, goes the other way.

The command reads plain text as UTF-8. It also accepts [the documents the page opens](IMPORT.md), writes their text to standard output, and sends warnings to standard error. For documents, *--detect* reports the choices for each font. Text already in Khmer Unicode is left as it is, whatever *--layout* or *--font* says: a font's name or a layout chooses a table, it never forces a conversion.

Text made on a Macintosh must be given by its bytes, read as Windows-1252. The website does so for a text file. For the command line, save such a file as UTF-8 first. Text a PDF of the Macintosh editions of Khek gives, as Mac Roman characters, is read as it is (`khek-mac`).

### What it says on standard error

- How many words were read as ending in ៈ. The fonts draw ៈ and the colon ៖ alike, and the key of ៈ was typed for both, so the converter reads that key as ៈ at the end of a word too. After a final sign (សម្គាល់៖) it is the colon.
- What it does not mend: characters lost in copying, control characters, signs a space cut from their letter, and impossible clusters.
- Keys typed twice and read once, and a text read with Khek's Macintosh twin because it holds characters only a Macintosh gives.

A word cut by a hyphen at a line end is joined again where the layout has no key for the hyphen and the word list knows the joined word.

## In a page or a program

Load *js/khmercode.js*, *data/layouts.js*, *data/model.js*, *data/spelling.js*, and, for font names, *data/names.js*, then call `Khmercode.detect(text)` or `Khmercode.toUnicode(text, "limon")`. With *data/words.js* loaded too, `Khmercode.verdict(text)` says what can be told of a text, as the website words it: a kind (`likely`, `close`, `draft`, `short`, `mixed`, `unknown`, `unicode`, `not-khmer`, `empty`), the layout, its look-alikes, and the layouts a menu should offer first. `Khmercode.layoutOfFont("ABCDEF+LimonS1")` gives the layout of a font's name, or null where the name is unknown, stands for several, or is also the name of a Unicode font (`Khmercode.fontInfo` gives the candidate layouts and the reason); `Khmercode.toUnicode(text, layout, report)` fills *report.wordFinalVisarga* with the number of words read as ending in ៈ, some of which may be colons, and counts the rest as *lostBytes*, *controls*, *loneSigns*, *invalidClusters*, *doubledKeys*, and *macTwin*; `Khmercode.joinLineEnds(text, layout, judge)` joins words cut at line ends.

When the exact font is known, `Khmercode.toUnicode(text, "limon", null, "ThoeunA1")` uses that face’s own readings (*data/font-keys.tsv*). Document conversion supplies the name for each run. Keep combining marks in their original order when pasting CKS Moul. Normalizing Latin text first can turn two legacy keys into one.

## Layouts that a text cannot tell apart

Between families, the layout that more fonts follow is proposed. Within a family, among the readings within 1 % of the best, the one that leaves fewer characters unread comes first, then the one the caller's judge rates higher, then the layout more fonts follow. A document is converted font by font.

## The detector in Khmeroman

Run `node tools/pack.js --check` to check the small yes/no detector in the neighboring Khmeroman checkout. Use `node tools/pack.js --sync` to refresh it. Either accepts the checkout path as its last argument. Layouts, font decisions, and document readers stay in Khmercode. Khmeroman links here on request with the text in a URL fragment. Khmercode reads it into an empty input and removes the fragment where the browser allows it.
