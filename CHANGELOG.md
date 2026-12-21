# Changelog

The website is *index.html* and what it loads. A version number moves when the page changes for its readers; changes to the tables alone move it only when the page says something new of them.

## 0.2 — 2026-12-21

- Documents in Word (*.docx*), OpenDocument (*.odt*), and RTF are read and written back in their format: each font gets its own layout, from its name or its text, with a menu to change it, and *Save* writes the converted document under a name ending in *-unicode*, with its styles, tables, notes, headers, and pictures as they were. A plain text document is saved under such a name too.
- A text whose legacy part starts late, after pages of other text, is recognized: the page looks through the whole text, and asks before reading all of a very long one.
- Latin passages that read clearly as ordinary writing are left in Latin letters in pasted text, underlined and counted, and can be converted too.
- The converter's own counts are shown under the Khmer where they are not nothing: characters lost in copying, control characters, signs with no letter before them, clusters kept as typed, keys typed twice.
- The look-alike sentence points to the menu; the "several fonts" sentence invites opening the document itself.
- The empty text box gives its hint in Khmer and English, with an example that is recognized when typed.
- *About*: *How Detection Works* says what the page does; *Offline & Private* comes last before the sources, as on Khmeroman's page; sites named in prose are links; the projects section is *Sister Project*; *Layouts* heads its third column *Evidence*.

## 0.1 — 2026-12-21

- The first version of the website, a sister of Khmeroman's page, built from its fonts, colors, and components. It works from a copy on disk as on a server, and nothing leaves it.
- Paste or type legacy text, or open a plain text file (UTF-8, UTF-16, or Windows-1252); the Khmer appears in Unicode as you type, with *Copy*, and *Save* for a document.
- A sentence says how sure the layout is: very likely, with look-alikes worth trying, a draft, too short or too ambiguous, several fonts, no known layout, Unicode already, or no legacy text (`Khmercode.verdict()`).
- The menu of layouts offers those that fit the text first, set apart by a line, and keeps a layout chosen by hand.
- Characters a layout has no sign for stay in the Khmer, underlined with dots, and are counted.
- *Layouts* lists every layout, with its number of fonts and what it rests on; *About* opens with a short history of Khmer fonts and Unicode, and gives the figures of the tables.
- The word list of SIL's Khmer line-breaking dictionary rates each reading (*data/words.js*), so that the page tells the layout of a text as well without dictionaries of its own.
