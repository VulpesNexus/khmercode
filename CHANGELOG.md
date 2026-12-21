# Changelog

The website is *index.html* and what it loads. A version number moves when the page changes for its readers; changes to the tables alone move it only when the page says something new of them.

## 0.1 — 2026-12-21

- The first version of the website, a sister of Khmeroman's page, built from its fonts, colors, and components. It works from a copy on disk as on a server, and nothing leaves it.
- Paste or type legacy text, or open a plain text file (UTF-8, UTF-16, or Windows-1252); the Khmer appears in Unicode as you type, with *Copy*, and *Save* for a document.
- A sentence says how sure the layout is: very likely, with look-alikes worth trying, a draft, too short or too ambiguous, several fonts, no known layout, Unicode already, or no legacy text (`Khmercode.verdict()`).
- The menu of layouts offers those that fit the text first, set apart by a line, and keeps a layout chosen by hand.
- Characters a layout has no sign for stay in the Khmer, underlined with dots, and are counted.
- *Layouts* lists every layout, with its number of fonts and what it rests on; *About* opens with a short history of Khmer fonts and Unicode, and gives the figures of the tables.
- The word list of SIL's Khmer line-breaking dictionary rates each reading (*data/words.js*), so that the page tells the layout of a text as well without dictionaries of its own.
