# Reading documents

Open a local file or drop it on Khmercode. The reader works on a copy of the bytes in memory. The conversion appears automatically. If a new document has no text, the previous result clears unless it contains edits. A readable document with no legacy text displays its own text unchanged. If a passage looks wrong, open the link below the result and paste that passage from the original into the new tab. You can try another layout there without losing edits.

| Input | What Khmercode saves | What to check |
| --- | --- | --- |
| PDF | The same pages, with Khmer Unicode under them | The reader follows the text layer. Columns, tables, raised marks, and fonts with incomplete character maps can confuse it. Pages without text are listed. Scans require [OCR](https://khmerscan.com/). The link opens KhmerScan without sending the file. |
| HTML, HTM, XHTML, XHT | New HTML or XHTML page | Saved source only. The reader understands common entities, paragraph and table boundaries, font tags, inline styles, and a subset of selectors in embedded stylesheets. It ignores scripts, external stylesheets, remote fonts, and other resources. |
| Word 97–2003 DOC, and DOT templates | New Word document (*.docx*) | Main text, including visible field results. Check inferred fonts and unusual encodings. Headers, footnotes, text boxes, objects, macros, and page layout are omitted. For other versions, save a DOCX copy in the original program. |
| PPTX and PPT, with templates, shows, and files with macros | A new presentation of the same type | Slides in the order of the show, then notes, then the words of the masters. Pictures, tables, and layout stay as they are. See below. |
| DOCX, with templates and files with macros, ODT, and RTF | A new document of the same type | Converted runs use Khmer OS Battambang. Deleted, moved, and hidden text is kept in the file and not shown on the page. Field codes stay unchanged. A field update can undo the conversion of its result. |
| Plain text | UTF-8 | The website recognizes UTF-8, UTF-16 with a byte order mark, and Windows-1252. Use UTF-8 for plain text on the command line. |

The button beside *Copy to clipboard* names the output format. For web pages and binary Word files, the new document contains only the edited text. The original layout, images, scripts, and links are omitted. PDFs are described below. For an exact copy of the edited characters, use *Save as text* (*-unicode.txt*, UTF-8). The command line always writes text to standard output. To transcribe the result, copy the Unicode text to Khmeroman.

## How the readers choose a layout

Khmercode checks the text as well as the face name. It sets aside runs already in Khmer Unicode and checks unfamiliar faces against a Khmer word list. A familiar Western face can be a substitute for a missing legacy font. It needs both a legacy-looking sample and a strong reading to qualify. Font names alone cannot establish the coverage of an embedded subset. A run containing both Unicode Khmer and legacy codes is kept intact.

### Corrected PDFs

*Save as PDF* keeps every page as it looks, with its fonts, pictures, and layout. What is seen becomes a drawing: it looks the same at any size, but is no longer text, and cannot be typed in. The text of the page is a hidden one in Khmer Unicode, each letter over the place it is printed in. Selecting, searching, copying, and reading aloud find Khmer. Pages with no legacy text and no edits stay as they are.

- What is seen does not change. On 1,138 pages of 404 files, MuPDF paints the same pixels before and after. So does PDF.js 6 on 284 of them, and PDF.js 5 on 51, at 600% too. PDFium, which Chrome uses, does so in all but one file, where letters thickened with an outline differ by a shade at their edges. An edit made on the page goes into the hidden text, on the line it stands for, and the printed line above it still shows the original.
- A corrected copy opens as Khmer Unicode, and its hidden text can be edited and saved again.
- A PDF editor can no longer change the visible text of a corrected page. Use the original for that.
- Some files print every letter twice, a hair apart, to make it bold, or print a word again over itself. Either is read once.
- The file is only added to. The original stays inside it byte for byte, so a corrected copy is not a way to remove text from a document. A digital signature no longer covers the whole file.
- In a tagged PDF, a screen reader that follows the tags can miss the hidden text.
- Viewers built on MuPDF or Xpdf can still find the old text of a rare page that could not be taken apart, or of a form that spells its text apart from its drawing.
- Before saving, Khmercode reads the copy back and compares the text of every corrected page. If one differs, nothing is saved. Encrypted and damaged files are refused too. The page then says so and offers *Print the text*, which prints the edited text alone through the browser.
- For a PDF with no legacy text and no edits, *Save as PDF* prints the text.

### Word, OpenDocument, and RTF

- Converted text keeps the bold, slant, and size it had, whether the text or a style set them. Those a table style alone sets can still be lost.
- In Word, charts, diagrams, and characters inserted as symbols are left as they are, with a warning where they may hold legacy text.
- In ODT, fields keep their text, such as a page number or a reference to a heading, until the program updates them. Formulas are not converted.
- In RTF, the text boxes of old versions of Word and the text shown for an embedded object are left as they are, with a warning where they may hold legacy text. Word 2013 reads no Unicode in them and would show question marks.
- A word split by the end of a link, a tracked change, or hidden text is converted in two parts, and a vowel sign can then stand apart from its letter.

### Presentations

Each run of text is converted by its own font, which PowerPoint takes from the run, the shape, the layout, the master, or the theme. Bold, colors, links, and slide numbers stay on the words they were on.

- A PPTX changes in the converted runs alone. Every part with no converted text stays byte for byte.
- A PPT is written whole, as PowerPoint's own full save does. Records without converted text stay byte for byte. What earlier edits had left in the file is dropped, deleted slides and the old text included.
- The labels of a chart in a PPTX change in the chart and in the workbook behind it. Each is read with the font that draws it: that of its axis, its legend, the whole chart, or the theme. The workbook stays as it was where the change could not be whole: two of its columns would get one name, or one cell stands for a word drawn in two fonts. The numbers of a chart in a Khmer font turn from Khmer digits to Latin ones where the whole chart had that font.
- In a PPT, a chart is an object of another program with a picture of itself, and stays as it is. So does a workbook in Excel's binary format (*.xlsb*) behind a chart, whose *Edit Data* then still shows the old labels.
- A PPT saved by PowerPoint 2007 or later shows its Khmer in *Khmer OS Battambang*. In an older one PowerPoint uses its default font for complex scripts, and cannot be given another: one set by hand in PowerPoint 2013 is gone when the file is opened again.
- WordArt, and the headers and footers of an older PPT, are left as they are, with a warning where they may hold legacy text. So are the charts of the kinds PowerPoint 2016 added, such as treemaps.
- Khmer Unicode can be wider or taller than the legacy text was. Check that each text still fits its box.
- Boxes that hold only spaces are left out of the preview.
- PowerPoint 95 has another format. LibreOffice opens it: save a copy there as PPTX.

Checked on 23 December 2026 in PowerPoint 2013, Excel 2013, and LibreOffice 26.8.3: three test presentations, one with charts, and one of seven slides from 2013, set in Limon S1. Every text, style, link, and label came back in place.

*Include a log* is ticked until you untick it, and the page remembers the choice. The log lists the warnings shown on the page, each font with its layout, and how sure that layout is. It holds none of the document's text. *Save as text* puts it after the text, below a line of hyphens. PDF, DOCX, PPTX, PPT, ODT, RTF, HTML, and XHTML files come in a ZIP file with it (*-unicode.zip*). Printed text carries it on a page of its own at the end. *Copy to clipboard* never includes it.

*Review layouts* lists converted faces first, then possible legacy faces left unchanged. It omits ordinary text and Unicode runs. Changing a layout replaces the preview, so save any edits first.

An HTML page with no declared encoding is tried as UTF-8 first and can fall back to Windows-1252. The reader warns when it uses that fallback.

In RTF, the document code page, a font's character set, and its explicit code page determine how to read bytes. Consecutive escaped and literal bytes are decoded together. Named legacy Khmer fonts keep the byte keys used in their layouts. One whose name stands for several layouts does so where the file gives it no character set or code page. Unknown encodings with non-ASCII text and invalid multibyte sequences stop the read.

When RTF supplies both ANSI and Unicode versions of a passage, the preview uses the Unicode version once. So does the saved file, where the passage holds converted text. ODT preserves explicit spaces, tabs, and line breaks, and RTF its tabs, line breaks, and non-breaking hyphens. For ODT and the new text imports, unrecognized fonts require additional dictionary evidence before automatic conversion. Check the suggestions in the font menus if some legacy text remains.

ODT requires a stored OpenDocument Text media type, a content part, and a text body. OpenDocument presentations, spreadsheets, templates, and other ZIP files are rejected even when renamed. An HTML page or RTF file named *.doc* is read by its contents.

## PDF evidence and limits

For browser-generated PDFs, Khmercode reads short Khmer spellings supplied by marked spans (*ActualText*). This keeps the components of a cluster together when the printed glyphs have incomplete character maps. Other PDF readers can extract these glyphs differently.

The PDF reader keeps the original font name, strips the subset prefix, and uses the regular layout choices when possible. Some embedded fonts require the original glyph codes. For Watch Tower MEPS, the reader combines the two halves of a face, consults the PDF encoding differences, and keeps raised marks with nearby bases. See [the observed codes](../data/pdf/watchtower.tsv). This route is specific to these PDF fonts.

[AksarJhar](../data/pdf/aksarjhar.tsv) remains provisional. Its observed subsets use either a character map or glyph IDs. The reader applies context rules for ញ and ពា, flags the document for review, and leaves missing readings visible as �. File-specific glyph IDs can change between subsets. A replacement character in ordinary PDF text never identifies a Khmer glyph by itself.

The document limit is 50 MiB. Saved web pages and the Khmercode plain text field accept files up to 10 MiB. The PDF reader also limits pages to 2,500 and extracted text to ten million code units. Complex files can reach earlier limits on font count, text runs, or expanded data. A package (DOCX, PPTX, or ODT) or the streams of a PDF may unpack to 256 MB. Use a smaller selection if a document reaches a limit. Password-protected documents need an unprotected copy. Generic XML, web archive packages, and EPUB are outside these readers.

Six reviewed files from the Center for Khmer Studies contain Thai text in [two Siksacakr faces](SIKSACAKR.md). The PDF reader handles these runs separately from Khmer. One reviewed Center for Khmer Studies PDF prints Thai in both Khom and Thai script. The [Khom readings](EVIDENCE.md#khomsiamois-and-the-parallel-thai-text) appear in square brackets in Thai script. The two versions may therefore look alike in the output. Consult the page image for the original signs.

Ten known PDFs share a defect in their embedded Limon character maps. The reader checks the complete file hash and face before correcting five specific keys. It retains the original extraction and warns about the change. See the [evidence review](HELD-REVIEW.md).

## Maintenance

The page works from disk. The PDF library loads from *vendor/pdf.js* only on the first PDF. No CDN or separate worker URL is needed. It runs in-process, so large or malformed files can still delay the page. Use a current browser or Node.js 24 for the tested PDF path.

To reproduce the local build, obtain the published *pdfjs-dist* 6.5.438 tarball and run the following from Khmercode.

```
python tools/pdf-vendor.py pdfjs-dist-6.5.438.tgz
node --test --test-concurrency=1 tests/*.test.js
```

The build checks the pinned SHA-512 digest, adapts the two modules to classic scripts, exposes source font and glyph information during text extraction, and copies the [Apache license](../vendor/PDFJS-LICENSE.txt). Review each patch against upstream when updating. The MEPS test checks the runtime table against the evidence. Khmeroman shares only the text detector.
