const test = require("node:test"), assert = require("node:assert/strict");
const { open, available } = require("./browser.js");
const { KH, legacy } = require("./fixtures.js"), { pdf } = require("./import-fixtures.js");
const { fixture, font } = require("./doc-fixture.js");

test("local imports can be edited, saved in the appropriate format, and survive a failed read", { skip: !available, timeout: 120000 }, async () => {
  const b = await open();
  try {
    assert.equal(await b.run("document.getElementById('fileInput').accept"),
      ".pdf,.html,.htm,.xhtml,.xht,.doc,.dot,.docx,.docm,.dotx,.dotm,.ppt,.pps,.pot,.pptx,.pptm,.ppsx,.ppsm,.potx,.potm,.odt,.rtf,.txt");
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
    await b.run("window.saves = 0; window.savedName = null; URL.createObjectURL = blob => {window.savedBlob = blob; return 'blob:test'};" +
      "HTMLAnchorElement.prototype.click = function () {window.savedName=this.download; saves++}");
    // A PDF with nothing to correct: its text can be printed, with its log on a page after it. Nothing is saved beside
    // it, since the dialog can be canceled and the page is not told.
    const printing = "window.print = () => {const l = printText.querySelector('.print-log'); window.printedLog = l ? l.textContent : ''; if (l) l.remove(); window.printed = printText.textContent}; saveBtn.click(); window.dispatchEvent(new Event('afterprint'))";
    await b.run(printing);
    assert.deepEqual(await b.run("[printed.trim(), !!document.querySelector('#printText'), saves, printedLog.split('\\n').slice(0, 3), logLine.textContent.trim()]"), ["body", false, 0, ["Khmercode conversion log", "", "File: pages.pdf"], "Include a log"]);
    await drop("lesson.pdf", pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" }),
      "dropLead.textContent === 'lesson.pdf' && importText.value !== 'body' && !saveBtn.disabled");
    // One with legacy text is saved as its own pages, with Khmer Unicode under them, beside its log.
    const saved = async name => { for (let i = 0; i < 80 && !await b.run("savedName === " + JSON.stringify(name) + " && !saveBtn.disabled"); i++) await new Promise(r => setTimeout(r, 60)); return b.run("[saves, savedName]"); };
    const readPDF = "a => KhmercodeDocuments.open(Khmercode, a, 'a.pdf').then(d => [d.convert(), d.fonts.length, d.pieces[0].font])";
    assert.deepEqual(await b.run("[logLine.textContent.trim(), logLine.title.split('. ')[2]]"), ["Include a log", "The PDF and its log come in one ZIP file."]);
    await b.run("saves = 0; printed = ''; saveBtn.click()");
    assert.deepEqual(await saved("lesson-unicode.zip"), [1, "lesson-unicode.zip"]);
    const inZip = await b.run("savedBlob.arrayBuffer().then(async a => {const [d, l] = KhmercodeZip.read(new Uint8Array(a)).entries; return [d.name, l.name, await (" + readPDF + ")(await d.data()), new TextDecoder().decode(await l.data())]})");
    assert.deepEqual(inZip.slice(0, 3), ["lesson-unicode.pdf", "lesson-unicode-log.txt", [KH.language, 0, "KhmerLayer"]]);
    // A stream with stray bytes after its end: some browsers drop what they had unpacked, and the page reads it itself.
    assert.deepEqual(await b.run(`(async () => { const plain = new Uint8Array(400000).map((_, i) => (i * i >> 3) % 251), r = new Response(new Blob([plain]).stream().pipeThrough(new CompressionStream("deflate"))), packed = new Uint8Array(await r.arrayBuffer()), out = [];
      for (const extra of [0, 1, 3]) { const d = new Uint8Array(packed.length + extra); d.set(packed); const u = await KhmercodePDFWrite.inflate(d); out.push(u.length === plain.length && u.every((x, i) => x === plain[i])); } return out; })()`), [true, true, true]);
    // An edit is saved in the layer.
    await b.run("logBox.click(); importText.value = 'កែ edited'; importText.dispatchEvent(new Event('input')); saves = 0; saveBtn.click()");
    assert.deepEqual(await saved("lesson-unicode.pdf"), [1, "lesson-unicode.pdf"]);
    assert.deepEqual(await b.run("savedBlob.arrayBuffer().then(a => (" + readPDF + ")(new Uint8Array(a)))"), ["កែ edited", 0, "KhmerLayer"]);
    assert.deepEqual(await b.run("[printed, importText.readOnly, saveBtn.textContent, saveBtn.disabled]"), ["", false, "Save as PDF", false]);
    // Where the pages cannot be corrected, nothing is saved, the page says so, and the text can be printed.
    await b.run("window.realCorrect = KhmercodePDFWrite.correct; KhmercodePDFWrite.correct = async () => { throw new KhmercodePDFWrite.WriteError('encrypted'); }; logBox.click(); saves = 0; saveBtn.click()");
    for (let i = 0; i < 50 && !await b.run("!!document.getElementById('printTextBtn')"); i++) await new Promise(r => setTimeout(r, 60));
    assert.match(await b.run("leftNote.textContent"), /^This PDF is encrypted, so its pages cannot be corrected here\. You can save the text, or print it as a PDF of its own\. Print the text$/);
    assert.deepEqual(await b.run("[saves, saveBtn.disabled, importText.value]"), [0, false, "កែ edited"]);
    await b.run(printing.replace("saveBtn", "printTextBtn") + "; KhmercodePDFWrite.correct = realCorrect");
    assert.deepEqual(await b.run("[printed, saves, printedLog.includes('- The text was edited on the page before it was saved.')]"), ["កែ edited", 0, true]);
    await b.run("window.confirm = () => true");
    await drop("lesson.pdf", pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" }), "importText.value === " + JSON.stringify(KH.language) + " && !saveBtn.disabled");
    await b.run("KhmercodePDFWrite.correct = async () => { throw new KhmercodePDFWrite.WriteError('damaged'); }; saveBtn.click()");
    for (let i = 0; i < 50 && !await b.run("!!document.getElementById('printTextBtn')"); i++) await new Promise(r => setTimeout(r, 60));
    await b.run(printing.replace("saveBtn", "printTextBtn") + "; KhmercodePDFWrite.correct = realCorrect");
    assert.match(await b.run("printedLog"), /^File: lesson\.pdf\nDate: [\d-]{10} [\d:]{5}\nVersion: [\d.]+\n\nWarnings\nNone\.\n\nFonts\n- LimonS1 \(\d+ characters\)\. Layout: Limon\. Named by the font\.\n$/m);
    // Turned off, it stays off for the next document and the next visit.
    await b.run("logBox.click()");
    assert.deepEqual(await b.run("[logBox.checked, localStorage.getItem('khmercode.log')]"), [false, "false"]);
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
    // With the log: one ZIP holds the document and what the page said of it.
    await b.run("logBox.click(); saves = 0; saveBtn.click()");
    for (let i=0; i<50 && !await b.run("savedName==='old-unicode.zip'"); i++) await new Promise(r=>setTimeout(r,60));
    assert.deepEqual(await b.run("[saves, savedName]"), [1, "old-unicode.zip"]);
    const [names, inside, log] = await b.run("savedBlob.arrayBuffer().then(async a => {const z = KhmercodeZip.read(new Uint8Array(a)), [d, l] = z.entries; return [z.entries.map(e => e.name), (await KhmercodeDocuments.open(Khmercode, await d.data(), d.name)).convert(), new TextDecoder().decode(await l.data())]})");
    assert.deepEqual(names, ["old-unicode.docx", "old-unicode-log.txt"]);
    assert.equal(inside, "Edited ខ្មែរ\nLine two\t& <test>");
    assert.match(log, /\nSaved as: old-unicode\.docx\n[^]*\nWarnings\n- The text was edited on the page before it was saved\.\n[^]*- Main text only\./);
    assert.ok(!log.includes("Edited"), "the log holds no text of the document");
    await b.run("logBox.click(); saveBtn.click()");
    for (let i=0; i<50 && !await b.run("savedName==='old-unicode.docx'"); i++) await new Promise(r=>setTimeout(r,60));
    assert.equal(await b.run("savedName"), "old-unicode.docx");
    assert.equal(await b.run("savedBlob.arrayBuffer().then(b=>KhmercodeDocuments.open(Khmercode,new Uint8Array(b),savedName)).then(d=>d.convert())"), "Edited ខ្មែរ\nLine two\t& <test>");
    await b.run("saveTextBtn.click()");
    assert.deepEqual(await b.run("savedBlob.text().then(s=>[savedName,s])"), ["old-unicode.txt", "Edited ខ្មែរ\nLine two\t& <test>"]);
    await b.run("logBox.click(); saveTextBtn.click()");
    const both = await b.run("savedBlob.text()");
    assert.ok(both.startsWith("Edited ខ្មែរ\nLine two\t& <test>\n\n" + "-".repeat(72) + "\n\nKhmercode conversion log\n"));
    assert.equal(await b.run("importText.value"), "Edited ខ្មែរ\nLine two\t& <test>");
    assert.equal(await b.run("closeDocument.click(); !docFonts.children.length && !importText.value && !docLine.textContent"), true);
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("a slow save leaves no trace on the page when another document is opened, or this one closed", { skip: !available, timeout: 60000 }, async () => {
  const b = await open(), wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const bytes = JSON.stringify([...pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" })]);
    await b.run("window.names = []; URL.createObjectURL = () => 'blob:x'; HTMLAnchorElement.prototype.click = function () { names.push(this.download); };" +
      "const real = KhmercodePDFWrite.correct; KhmercodePDFWrite.correct = async (...a) => { await new Promise(r => setTimeout(r, 900)); return real(...a); }");
    const drop = files => b.run(`(() => { const dt = new DataTransfer(); for (const n of ${JSON.stringify(files)}) dt.items.add(new File([new Uint8Array(${bytes})], n)); dropZone.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true })); })()`);
    const ready = async name => { for (let i = 0; i < 80 && !await b.run(`dropLead.textContent === "${name}" && !saveBtn.disabled && !logLine.hidden`); i++) await wait(50); };
    const state = "[saveBtn.textContent, saveBtn.hasAttribute('aria-busy'), saveBtn.disabled, importText.readOnly]";
    // Two files dropped during a save are refused, and do not release the button: one click, one file.
    await drop(["a.pdf"]); await ready("a.pdf");
    await b.run("saveBtn.click()"); await wait(100); await drop(["x.pdf", "y.pdf"]);
    assert.deepEqual(await b.run("[saveBtn.disabled, saveTextBtn.disabled]"), [true, true]);
    await b.run("saveBtn.click()"); await wait(600);
    assert.deepEqual(await b.run(state), ["Preparing…", true, true, true]);
    await wait(1200);
    assert.deepEqual(await b.run("[names, ...(" + state + ")]"), [["a-unicode.zip"], "Save as PDF", false, false, false]);
    // Another document opened during a save: the first is given up, and the second is as if opened alone.
    await b.run("names.length = 0; saveBtn.click()"); await drop(["b.pdf"]); await ready("b.pdf"); await wait(1500);
    assert.deepEqual(await b.run("[names, ...(" + state + ")]"), [[], "Save as PDF", false, false, false]);
    // Closed during a save.
    await b.run("saveBtn.click()"); await wait(700); await b.run("closeDocument.click()"); await wait(900);
    assert.deepEqual(await b.run("[names.length, saveBtn.hidden, saveBtn.hasAttribute('aria-busy')]"), [0, true, false]);
    await drop(["c.pdf"]); await ready("c.pdf");
    await b.run("saveBtn.click()"); await wait(1600);
    assert.deepEqual(await b.run("[names, ...(" + state + ")]"), [["c-unicode.zip"], "Save as PDF", false, false, false]);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});
