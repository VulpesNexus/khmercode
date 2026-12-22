const test = require("node:test"), assert = require("node:assert/strict");
const { open, available } = require("./browser.js");
const { KH, legacy } = require("./fixtures.js"), { pdf } = require("./import-fixtures.js");
const { fixture, font } = require("./doc-fixture.js");

test("local imports can be edited, saved in the appropriate format, and survive a failed read", { skip: !available, timeout: 120000 }, async () => {
  const b = await open();
  try {
    assert.equal(await b.run("document.getElementById('fileInput').accept"),
      ".pdf,.html,.htm,.xhtml,.xht,.doc,.docx,.odt,.rtf,.txt");
    const drop = async (name, bytes, expected) => {
      await b.run("(()=>{const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(" +
        JSON.stringify([...bytes]) + ")]," + JSON.stringify(name) + ")); window.dispatchEvent(new DragEvent('drop',{dataTransfer:dt, cancelable:true}));})()");
      for (let i = 0; i < 150; i++) {
        if (await b.run(expected)) return;
        await new Promise(r => setTimeout(r, 60));
      }
      assert.fail(await b.run("[dropLead.textContent,documentMessage.textContent,importText.value].join(' ')"));
    };
    assert.equal(await b.run("typeof pdfjsLib"), "undefined");
    await drop("lesson.pdf", pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" }),
      "dropLead.textContent === 'lesson.pdf' && !importText.readOnly && !importText.hidden");
    assert.equal(await b.run("importText.value"), KH.language);
    assert.deepEqual(await b.run("[saveBtn.textContent, dropMeta.textContent, docSummary.hidden, docLine.textContent]"), ["Save as PDF", "PDF (1 page).", true, ""]);
    assert.equal(await b.run("Math.abs(dropLead.offsetTop - dropMeta.offsetTop) < 5 && dropFormats.offsetTop > dropMeta.offsetTop"), true);
    await drop("scan.pdf", pdf(""), "documentMessage.textContent.includes('OCR')");
    assert.deepEqual(await b.run("[dropMeta.hidden, outputRow.hidden, saveBtn.hidden, importText.value, output.textContent, docLine.textContent, docFonts.childElementCount, retryPassage.hidden]"),
      [true, true, true, "", "", "", 0, true]);
    assert.equal(await b.run("dropLead.textContent.includes('lesson.pdf')"), false);
    await drop("pages.pdf", pdf(["", "body", ""]), "dropLead.textContent === 'pages.pdf' && !!docLine.querySelector('a')");
    assert.equal(await b.run("docLine.querySelector('a').href"), "https://khmerscan.com/");
    assert.match(await b.run("docLine.textContent"), /pages 1 and 3\. Scans need OCR/);
    await drop("lesson.pdf", pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" }),
      "dropLead.textContent === 'lesson.pdf' && importText.value !== 'body' && !saveBtn.disabled");
    await b.run("window.print = () => {window.printed = printText.textContent}; saveBtn.click(); window.dispatchEvent(new Event('afterprint'))");
    assert.deepEqual(await b.run("[printed,!!document.querySelector('#printText')]"), [KH.language, false]);
    await b.run("URL.createObjectURL = blob => {window.savedBlob = blob; return 'blob:test'};" +
      "HTMLAnchorElement.prototype.click = function () {window.savedName=this.download}");
    await drop("lesson.xhtml", Buffer.from('<html xmlns="http://www.w3.org/1999/xhtml"><body><img src="https://invalid.example/x"/><p>' +
      KH.temple + '</p><script>window.externalScriptRan=true</script></body></html>'), "importText.value === " + JSON.stringify(KH.temple));
    assert.equal(await b.run("!!window.externalScriptRan"), false);
    assert.deepEqual(await b.run("saveBtn.click(); savedBlob.text().then(s => {const x = new DOMParser().parseFromString(s,'application/xhtml+xml'); return [savedName, x.querySelector('pre').textContent, !!x.querySelector('script,img')]})"),
      ["lesson-unicode.xhtml", KH.temple, false]);
    const word = fixture([{ text: legacy("school", "limon"), wide: true, props: font(1) }, { text: "\rHello world.\r" }]);
    await drop("old.doc", word.b, "importText.value.includes('Hello world.') && !saveBtn.disabled");
    assert.ok((await b.run("importText.value")).includes(KH.school));
    assert.deepEqual(await b.run("[copyBtn.textContent, saveBtn.textContent, saveTextBtn.textContent, saveTextBtn.hidden, importText.offsetWidth === outputRow.clientWidth, dropFormats.offsetTop > dropLead.offsetTop]"),
      ["Copy to clipboard", "Save as DOCX", "Save as text", false, true, true]);
    await b.run("importText.value = 'Edited ខ្មែរ\\nLine two\\t& <test>'; importText.dispatchEvent(new Event('input'));");
    await drop("scan.pdf", pdf(""), "documentMessage.textContent.includes('OCR')");
    assert.match(await b.run("documentMessage.textContent"), /Your edits to the previous document are still open/);
    assert.equal(await b.run("documentMessage.querySelector('a').href"), "https://khmerscan.com/");
    await b.run("window.confirm=()=>false;closeDocument.click();legacyInput.value='x';legacyInput.dispatchEvent(new Event('input'))");
    assert.equal(await b.run("legacyInput.value"), "");
    assert.equal(await b.run("importText.hidden"), false);
    assert.equal(await b.run("importText.value"), "Edited ខ្មែរ\nLine two\t& <test>");
    await b.run("saveBtn.click()");
    for (let i=0; i<50 && !await b.run("savedName==='old-unicode.docx'"); i++) await new Promise(r=>setTimeout(r,60));
    assert.equal(await b.run("savedName"), "old-unicode.docx");
    assert.equal(await b.run("savedBlob.arrayBuffer().then(b=>KhmercodeDocuments.open(Khmercode,new Uint8Array(b),savedName)).then(d=>d.convert())"), "Edited ខ្មែរ\nLine two\t& <test>");
    await b.run("saveTextBtn.click()");
    assert.deepEqual(await b.run("savedBlob.text().then(s=>[savedName,s])"), ["old-unicode.txt", "Edited ខ្មែរ\nLine two\t& <test>"]);
    assert.equal(await b.run("closeDocument.click(); !docFonts.children.length && !importText.value && !docLine.textContent"), true);
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});
