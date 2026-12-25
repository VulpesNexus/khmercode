# Changelog

The website is *index.html* and what it loads. A version number moves when the page changes for its readers; changes to the tables alone move it only when the page says something new of them.

## 0.4.3 — 2026-12-25

- A link to the page shows a picture of it, with its name and what it does, in the programs that draw such previews. Links to Khmeroman did already.

## 0.4.2 — 2026-12-24

- Word and RTF: converted text keeps the bold, the slant, and the size it had, also where a style sets them. It could come out smaller and regular.
- Word: a warning says when a chart, a diagram, or a character inserted as a symbol may hold legacy text. It is left as it is.
- RTF: a warning says when an old text box, or the text shown for an object, may hold legacy text. It is left as it is, because Word shows no Khmer Unicode there.
- RTF: a text written both in ANSI and in Unicode is saved once, with its tabs, notes, paragraphs, and formatting.
- RTF: a legacy font whose name stands for several layouts is read by its keys where the file gives it no character set. Such a file could be refused as damaged.
- RTF: no part of a word passes over the end of a link or of a tracked insertion.
- OpenDocument: the text of a field, such as a page number, and formulas stay as they are.
- Word and OpenDocument: a word cut between hidden and shown text is converted in two parts, so that no sign changes sides.

## 0.4.1 — 2026-12-24

- OpenDocument: a header or footer keeps its own fonts where the body has a style of the same name. An English footer could come back as Khmer nonsense, and a legacy one could stay unconverted.
- OpenDocument: the author and date of a comment, and the title and description of a picture, stay as they are. In a paragraph set in a legacy font, they were converted with the text.
- OpenDocument: converted text keeps its size where a style gives the size in percent, where a frame style has the name of a paragraph style, and where a file is converted a second time.
- Word: a text box no longer changes the font of the text it is anchored in. That text could stay unconverted, or be converted when it was English.
- Word files with parts in UTF-16 or CDATA open with their text. They looked empty. A form of the format that the page cannot read is refused with a message.
- Word files whose parts are numbered (*styles2.xml*, *footnotes2.xml*) are read with their styles, theme, footnotes, endnotes, and comments. The text could stay unconverted, and the notes and comments always did, without a word.
- Word: where a style holds a tracked change, its text is read with the font the style has now, not with the one it had before.
- Word: a file whose *styles.xml* has an empty element for the default character properties is read with the fonts of its own styles. The font of its last style could be taken for the whole document.
- Word: *off* is read as a value that switches off hidden text, complex script, and right-to-left in a run. Such a run was left out of the preview, or read with its font for complex script.
- RTF: tabs, line breaks, and non-breaking hyphens show in the preview and in the copied text. The words on their two sides stood together. The saved RTF had them already.
- RTF: a file in which a line ends between the two bytes of a Chinese, Japanese, or Korean character opens. It was refused as damaged.
- RTF: the subject, keywords, and other properties of a document no longer stand before its text, where they are written both in ANSI and in Unicode, and stay as they are in the saved file.
- RTF: the instruction of a field that is written both in ANSI and in Unicode stays as it is. It was shown as text and converted in the saved file.
- A DOC or PPT file with the word *EncryptionInfo* or *EncryptedPackage* in its text opens. It was refused as protected by a password.
- Deleted and hidden text of OpenDocument, hidden text of RTF, and text hidden by a style in Word stay in the saved file and out of the preview, as the other deleted and hidden text does.
- The command line uses the word list to name the layout of plain text, as the page does, and is right more often on short texts.
- The command line stops where *--layout* or *--font* has no value after it. It converted the text with a layout of its own choice.
- Documents that name a font by its family name, such as KNLetter, UPPMOUL, or Sovan1, are converted by the layout of that font: 43 more names.
- The command line writes out a plain text unchanged, and says so, where no legacy Khmer can be identified in it. English came out as Khmer nonsense.
- The browser also keeps the page from loading pictures, sounds, and frames from other addresses.

## 0.4 — 2026-12-23

- Open PowerPoint presentations (PPTX and PPT) and save them converted, with their slides, pictures, tables, notes, and links as they were. The labels of charts change too, in PPTX.
- A Word document with macros, or a template, keeps the ending of its name when it is saved. It came back as *.docx*.
- The list of formats names them by their endings.

## 0.3.1 — 2026-12-23

- The terms of every converter whose tables were consulted are now stated in *NOTICE.md*. The tables of Teuk Trey and UniType left the repository, because their licenses do not allow a changed copy. No reading changed.
- *Sources & Credits* stands in two columns, in line with the text above it, and credits PAN Localization Cambodia by name.
- The line under a link leaves a gap around the tails of letters at every size.
- The empty result frame has the same space above and below its words.

## 0.3 — 2026-12-23

The first version on the web, at [vulpesnexus.github.io/khmercode](https://vulpesnexus.github.io/khmercode/).

- Open PDFs, HTML pages, XHTML pages, and Word 97–2003 documents. Edit the extracted text and save a UTF-8 copy. The command line reads documents too.
- The project address stands in the footer too, with ☆ for the at sign, as on *Khmeroman*.
- Save a corrected PDF: its pages look the same, as a drawing that cannot be typed in, and Khmer Unicode under it is what is selected, searched, and copied. Edits go into the hidden text. The copy is read back and compared before it is saved.
- Read PDFs better where a browser or Node lacks a recent function: fonts drawn on 2,048 units lost the spaces between words, and sometimes the end of a line. Letters printed twice to look bold are read once.
- The name of an open file is followed by its format on the same line. The space around the separators, between frames, and above the footer is the same, as on *Khmeroman*.
- Save a conversion log with each document: its warnings, fonts, and layouts. Saved text carries the log after a separator, and other formats come with it in a ZIP file. Untick *Include a log* to save the document alone.
- Read RTF bytes using the document and font code pages. Check the media type and body before treating an OpenDocument package as text.
- A document that needs no conversion says why: its Khmer is Unicode already, it holds no legacy Khmer, or its font is uncertain and needs a layout chosen by hand.
- Legacy text is set as on *Khmeroman*, in the same face and size.
- Files made to hang or crash a reader are refused: XML that never ends, packages and PDFs that unpack to too much, and RTF nested without end. A word split over many runs no longer holds the page, and is recognized.
- Word and RTF documents show what the program shows: deleted, moved, and hidden text stays in the saved file and out of the preview, and a text box appears once.
- Ask before edits to an opened text file are dropped, and before the page is left with edits. Say so when a save is dropped because its document was closed.
- The browser itself now keeps the page from sending anything (a content security policy). A browser too old for the page is told so.
- Third-party material and its terms are listed in *NOTICE.md*.
- Open text and documents in the same frame. Keep a copy icon for pasted text and labeled actions for documents. Clear stale output after a failed import and protect unsaved edits.
- Read the two Thai Siksacakr faces in six verified PDFs and distinguish Thai in Khom script from Khmer.
- The text frame and its hint line up with *Khmeroman* even when centering leaves an odd pixel to spare. Links to a neighboring copy on disk open the page directly.
- In dark mode the line between candidate layouts and the rest is lighter in browsers that let the page style the menu.
- Recovered missing Windows and Macintosh keys, corrected four ABC Macintosh readings, and distinguished the Kaoh Kong ornament from a Khmer mark.
- Accept text offered by *Khmeroman* and share the small detector. File conversion and layout selection stay in *Khmercode*.
- Add a draft SraiKhmer layout and separate the two ABC-FANCY-11 builds. Check 459 single-source readings and correct five extraction errors in ten identified PDFs.
- Read 676 keys by the name of the font, in documents that name it. The UT and Mrt cuts, Kom Pong Toum, Baktoukwin, and the Macintosh faces gain most.
- Read à as ្ក in Limon, and È as ឯ in Limon S1, after texts that type them. Corrected ( and * in the UT and Mrt fonts, f and z in Baktoukwin and Peterawin, and ÿ in ABC.
- Count keys a layout cannot read against it when naming the layout of a text. Short passages gain most.
- Added Anlongvill Khek (upper half) and New Vanthear. The initial review placed 978 legacy font files. A second reading of JAYAVARMANHead took it out of draft.
- Recovered combining keys in CKS Moul, checked alternate character maps, and separated the extra keys of UT Normal A and ThoeunA1 by font name. The Khmeroman export can now be checked against a neighboring copy.

## 0.2 — 2026-12-21

- Documents in Word (*.docx*), OpenDocument (*.odt*), and RTF are read and written back in their format: each font gets its own layout, from its name or its text, with a menu to change it, and *Save* writes the converted document under a name ending in *-unicode*. Each run keeps its own text and takes the new font itself; styles, the legacy fonts' entries, tables, notes, headers, and pictures stay as they were, tracked changes stay tracked, and no text crosses a link, a field, a note, a comment, a text box, a cell, or a header. Every document written back was opened in Word 2013 and compared with the original. A plain text document is saved under such a name too.
- ZIP64 packages, and data descriptors of every size, are read; parts left alone are copied byte for byte. An encrypted Word document, a Word document under another extension, and a folder each get their own error.
- While a text or a document is converted, *Copy* and *Save* are disabled and the panel says the page is busy; only the first 200,000 characters of a longer result are laid out, so that ten million characters no longer hold the page.
- A text whose legacy part starts late, after pages of other text, is recognized from about 200 characters on: the page looks through the whole text, judges the legacy passage alone, and asks before reading all of a very long one.
- "Very likely" is said of a text of 150 characters or more; one sentence "appears to be" the layout, with the candidates in the menu.
- Latin passages that read clearly as ordinary writing are left in Latin letters in pasted text, underlined and counted, and can be converted too.
- The converter's own counts are shown under the Khmer where they are not nothing: characters lost in copying, control characters, signs with no letter before them, clusters kept as typed, keys typed twice. Any character the layout gives no Khmer for, an apostrophe among them, is underlined and counted; Khmer Unicode among the legacy text stays as it is.
- The look-alike sentence points to the menu; the "several fonts" sentence invites opening the document itself.
- The empty text box gives its hint in Khmer and English, with an example that is recognized when typed.
- The document card's title stands as the panel's, with no rule under it; frames inside cards take Khmeroman's smaller corner; the text box's grip stands 12 px from the card's corner, as on Khmeroman's page; the dashed frame and the hint are darker, for contrast; links take the text's color in both themes.
- *About*: its blocks are paired so that the two columns run even; *How Detection Works* says what the page does and what it can miss; *Offline & Private* comes last before the sources, as on Khmeroman's page; sites named in prose are links; the projects section is *Sister Project*; *Layouts* heads its third column *Evidence*.

## 0.1 — 2026-12-21

- The first version of the website, a sister of Khmeroman's page, built from its fonts, colors, and components. It works from a copy on disk as on a server, and nothing leaves it.
- Paste or type legacy text, or open a plain text file (UTF-8, UTF-16, or Windows-1252); the Khmer appears in Unicode as you type, with *Copy*, and *Save* for a document.
- A sentence says how sure the layout is: very likely, with look-alikes worth trying, a draft, too short or too ambiguous, several fonts, no known layout, Unicode already, or no legacy text (`Khmercode.verdict()`).
- The menu of layouts offers those that fit the text first, set apart by a line, and keeps a layout chosen by hand.
- Characters a layout has no sign for stay in the Khmer, underlined with dots, and are counted.
- *Layouts* lists every layout, with its number of fonts and what it rests on; *About* opens with a short history of Khmer fonts and Unicode, and gives the figures of the tables.
- The word list of SIL's Khmer line-breaking dictionary rates each reading (*data/words.js*), so that the page tells the layout of a text as well without dictionaries of its own.