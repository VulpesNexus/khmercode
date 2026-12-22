/* Rebuild from extracted Unicode only. Never copy scripts, relationships, or
   external resources from an imported document into its replacement. */
(function (root) {
  "use strict";
  const escape = text => text.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "\ufffd")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  function web(text, xml) {
    const header = xml ? '<?xml version="1.0" encoding="UTF-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" lang="km" xml:lang="km">'
      : '<!doctype html>\n<html lang="km">';
    return header + '<head><meta charset="utf-8" /><title>Khmer Unicode</title>' +
      '<style>body{font:1.1rem/1.8 "Khmer OS Battambang","Noto Serif Khmer",serif;margin:2em}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}</style>' +
      '</head><body><pre>' + escape(text).replace(/^\n/, "&#10;") + '</pre></body></html>';
  }

  async function word(text) {
    const zip = root.KhmercodeZip;
    const ns = "http://schemas.openxmlformats.org/";
    const content = escape(text).replace(/\r\n?|\n|\t/g, c =>
      '</w:t>' + (c === "\t" ? '<w:tab/>' : '<w:br/>') + '<w:t xml:space="preserve">');
    return zip.make([
      ["[Content_Types].xml", '<Types xmlns="' + ns + 'package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ["_rels/.rels", '<Relationships xmlns="' + ns + 'package/2006/relationships">' +
        '<Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ["word/document.xml", '<w:document xmlns:w="' + ns + 'wordprocessingml/2006/main"><w:body><w:p><w:r>' +
        '<w:rPr><w:rFonts w:cs="Khmer OS Battambang"/><w:lang w:bidi="km-KH"/></w:rPr>' +
        '<w:t xml:space="preserve">' + content + '</w:t></w:r></w:p></w:body></w:document>']
    ]);
  }

  // Browser printing keeps complex-script shaping and selectable text. Print
  // a static snapshot, independent of the preview's height or scroll position.
  function printPDF(text) {
    const sheet = document.createElement("div");
    sheet.id = "printText";
    sheet.lang = "km";
    sheet.textContent = text;
    document.getElementById(sheet.id)?.remove();
    document.body.append(sheet);
    const remove = () => sheet.remove();
    window.addEventListener("afterprint", remove, { once: true });
    try { window.print(); }
    catch (e) { remove(); throw e; }
  }
  root.KhmercodeExport = { web, word, printPDF };
})(globalThis);
