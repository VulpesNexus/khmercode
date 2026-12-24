const { test } = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { open, available } = require("./browser.js");
const fixtures = require("./fixtures.js");
const skip = !available && "no Edge or Chrome found";
const text = id => `document.getElementById("${id}").textContent`;
const wait = ms => new Promise(r => setTimeout(r, ms));
// Khmer composed for these tests and typed into legacy layouts by the page's own converter: no harvested text.
const KHMER = {
  river: "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង ហើយផ្ដល់ត្រីដល់អ្នកភូមិ។",
  fields: "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង ហើយផ្ដល់ត្រីដល់អ្នកភូមិ។ កសិករភាគច្រើនដាំស្រូវនៅរដូវវស្សា ហើយលក់អង្ករនៅផ្សារក្នុងក្រុង។",
  language: "ភាសាខ្មែរជាភាសាផ្លូវការនៃព្រះរាជាណាចក្រកម្ពុជា ហើយមនុស្សជិតម្ភៃលាននាក់និយាយភាសានេះ។",
  school: "កុមារទៅសាលារៀនរៀងរាល់ថ្ងៃ ហើយរៀនអាននិងសរសេរអក្សរខ្មែរជាមួយគ្រូរបស់ពួកគេ។ ពួកគេចូលចិត្តអានសៀវភៅរឿងព្រេង។",
  country: "ប្រទេសកម្ពុជាមានខេត្តនិងរាជធានីចំនួនម្ភៃប្រាំ។ ភ្នំពេញជារាជធានីនៃប្រទេសកម្ពុជា ហើយមានប្រជាជនច្រើនជាងគេ។ ទន្លេមេគង្គហូរកាត់ប្រទេសពីខាងជើងទៅខាងត្បូង។ កសិករភាគច្រើនដាំស្រូវនៅរដូវវស្សា ហើយនេសាទត្រីនៅបឹងទន្លេសាប។ កុមារទៅសាលារៀនរៀងរាល់ថ្ងៃ ហើយរៀនអាននិងសរសេរភាសាខ្មែរ។ អង្គរវត្តគឺជាប្រាសាទដ៏ធំនៅខេត្តសៀមរាប។ ភ្ញៀវទេសចរមកពីគ្រប់ទិសទីដើម្បីទស្សនាប្រាសាទនេះ។",
  family: "នៅពេលព្រឹក ម្ដាយរបស់ខ្ញុំទៅផ្សារដើម្បីទិញបន្លែ ត្រី និងសាច់។ ឪពុករបស់ខ្ញុំធ្វើការនៅក្រសួងសុខាភិបាល។ បងស្រីរបស់ខ្ញុំជាគ្រូបង្រៀននៅសាលាបឋមសិក្សា ហើយប្អូនប្រុសរបស់ខ្ញុំកំពុងរៀននៅសាកលវិទ្យាល័យ។ ពេលល្ងាច យើងទាំងអស់គ្នាញ៉ាំបាយជាមួយគ្នា ហើយនិយាយគ្នាលេងអំពីការងារនិងការសិក្សា។ ថ្ងៃអាទិត្យ យើងតែងតែទៅលេងជីដូនជីតានៅភូមិ។"
};
const typed = (khmer, layout) => `Khmercode.toLegacy(${JSON.stringify(khmer)}, ${JSON.stringify(layout)})`;
// Puts a text in the frame as typing does, and waits for the page to follow.
const put = expr => `(async () => { const i = document.getElementById("legacyInput"); i.value = ${expr}; i.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 400));
  for (let k = 0; k < 100 && document.getElementById("outputPanel").hasAttribute("aria-busy"); k++) await new Promise(r => setTimeout(r, 50)); })()`;
const verdict = `document.getElementById("verdict").hidden ? "" : document.getElementById("verdict").textContent`;
const outputText = `document.getElementById("output").textContent`;
// Drops files on the page, as a file manager does: [[name, bytes as an array or a string, type]].
const drop = files => `(async () => { const dt = new DataTransfer();
  for (const [name, data, type] of ${JSON.stringify(files)}) dt.items.add(new File([typeof data === "string" ? data : new Uint8Array(data)], name, { type: type || "" }));
  document.getElementById("dropZone").dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 600)); })()`;

test("the page, opened from disk: verdicts, menu, output, copy, themes", { skip, timeout: 180000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    assert.deepEqual(b.errors, []);
    assert.equal(await b.run(`document.querySelectorAll("details[open]").length`), 0);
    // Empty: no verdict, no menu, and three examples.
    assert.equal(await b.run(verdict), "");
    assert.equal(await b.run(`document.getElementById("layoutBar").hidden`), true);
    assert.deepEqual(await b.run(`[...document.querySelectorAll(".example-row button")].map(x => x.textContent)`), ["Limon", "Khek", "FK"]);

    // Each kind of verdict, worded.
    // A text long enough is very likely; one sentence only appears to be.
    await b.run(put(typed(KHMER.country, "fk")));
    assert.equal(await b.run(verdict), "The text was very likely typed in FK or one of its derivatives.");
    await b.run(put(typed(KHMER.river, "fk")));
    assert.equal(await b.run(verdict), "The text appears to have been typed in FK or one of its derivatives. If the result looks only partly right, try other candidates in the menu below.");
    assert.equal(await b.run(outputText), KHMER.river);
    await b.run(put(typed(KHMER.language, "limon")));
    assert.match(await b.run(verdict), /^The text appears to have been typed in Limon or one of its derivatives\. If the result looks only partly right, (try .+ in the menu below|try one of the \d+ other candidate layouts in the menu below)\.$/);
    // Exercise the draft warning using Limon with the case of every letter key swapped.
    await b.run(`(() => { const K = Khmercode, swap = k => [...k].map(c => /[a-z]/.test(c) ? c.toUpperCase() : /[A-Z]/.test(c) ? c.toLowerCase() : c).join("");
      K.addLayout({ id: "test-draft", name: "Test Draft", family: "test-draft", draft: true, fonts: ["Test Draft"], table: Object.fromEntries(Object.entries(K.layouts.get("limon").table).map(([k, s]) => [swap(k), s])) }); })()`);
    await b.run(put(`Khmercode.toLegacy(${JSON.stringify(KHMER.fields)}, "test-draft")`));
    assert.equal(await b.run(verdict), "The text may have been typed in Test Draft, but its table is too weak to be sure.");
    await b.run(`Khmercode.layouts.delete("test-draft")`);
    await b.run(put(`"GkSrbBa©Úl ¬lIm:Un¦"`));
    assert.equal(await b.run(verdict), "This text is too short to tell which layout it uses. Add more text from the same source, typed with one legacy font.");
    assert.equal(await b.run(outputText), "អក្សរបញ្ចូល (លីម៉ូន)");
    await b.run(put(typed("ភាសាខ្មែរជាភាសាផ្លូវការនៃព្រះរាជាណាចក្រកម្ពុជា។", "limon")));
    assert.equal(await b.run(verdict), "Several layouts fit this text about equally well. Add more text from the same source, typed with one legacy font.");
    await b.run(put(`${typed(KHMER.country, "limon")} + "\\n\\n" + ${typed(KHMER.family, "fk")}`));
    assert.match(await b.run(verdict), /^Parts of this text read as Limon and others as FK: it was likely typed with several fonts\./);
    // The two layouts named are the first two of the menu.
    assert.deepEqual(await b.run(`[...document.getElementById("layoutPick").options].slice(0, 2).map(o => o.value)`), ["limon", "fk"]);
    await b.run(put(`${typed(KHMER.fields, "limon")}.replace(/[a-zA-Z]/g, c => { const b = c < "a" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 7) % 26 + b); })`));
    assert.match(await b.run(verdict), /^This looks like Khmer typed with a legacy font, but no layout known here reads it\. If you know the font, please open an issue/);
    assert.equal(await b.run(`document.querySelector("#verdict a").href`), "https://github.com/VulpesNexus/khmercode/issues");
    // Nothing is chosen for a text no layout reads; a layout can still be chosen by hand.
    assert.deepEqual(await b.run(`[document.getElementById("layoutPick").value, document.getElementById("outputRow").hidden]`), ["", true]);
    await b.run(put(JSON.stringify(KHMER.river)));
    assert.equal(await b.run(verdict), "This text is already in Khmer Unicode: there is nothing to convert.");
    assert.equal(await b.run(text("outputEmpty")), "Nothing to convert.");
    await b.run(put(`"Hello there, this is ordinary English text with nothing odd in it at all."`));
    assert.equal(await b.run(verdict), "No legacy Khmer could be identified in this text.");
    const misread = "Ð£Ñ‚Ð¾Ñ€Ð°Ðº, 2000, ÐžÐºÑ‚Ð¾Ð±Ð°Ñ€";
    await b.run(put(JSON.stringify(misread)));
    assert.equal(await b.run(verdict), "This text may have been opened with the wrong encoding. Read as UTF-8, it looks like “Уторак, 2000, Октобар”.");
    assert.deepEqual(await b.run(`["legacyInput", "layoutPick"].map(id => document.getElementById(id).value)`), [misread, ""]);
    assert.match(await b.run(text("outputEmpty")), /reopening the original file as UTF-8/);
    assert.equal(await b.run("document.getElementById('outputRow').hidden"), true);

    // The menu: the candidates first, a line, then every other layout by name; each layout once.
    await b.run(put(typed(KHMER.language, "limon")));
    const menu = await b.run(`[...document.querySelectorAll("#layoutPick > :not(button)")].map(c => c.tagName === "HR" ? "—" : c.value)`);
    const line = menu.indexOf("—"), all = await b.run(`Khmercode.layouts.size`);
    assert.ok(line > 0 && menu[0] === "limon");
    assert.equal(menu.length - 1, all);
    assert.equal(new Set(menu).size, menu.length);
    const names = await b.run(`Object.fromEntries([...document.getElementById("layoutPick").options].map(o => [o.value, o.textContent]))`);
    assert.equal(names["abc-mac-abc"], "ABC for the Macintosh (ABC's own fonts)");
    assert.equal(names["abc-zwsp-head01"], "ABC Zero Space (ABC-HEAD-01A)");
    assert.equal(names["abc-head08"], "ABC, ABC-TEXT-22, and ABC-HEAD-08");
    assert.equal(names.truth, "Truth (Wat Phnom T1 to T5, Truth-1, and Truth-5)");
    const rest = await b.run(`[...document.querySelectorAll("#layoutPick > :not(button)")].slice(${line + 1}).map(o => o.textContent)`);
    assert.deepEqual(rest, [...rest].sort((x, y) => x.localeCompare(y, "en")));
    // A layout chosen by hand stays while the text goes on, and goes when the text is replaced whole.
    await b.run(`(p => { p.value = "abc"; p.dispatchEvent(new Event("change")); })(document.getElementById("layoutPick"))`);
    await wait(300);
    await b.run(put(`document.getElementById("legacyInput").value + " ehIy"`));
    assert.equal(await b.run(`document.getElementById("layoutPick").value`), "abc");
    assert.equal(await b.run(outputText), await b.run(`Khmercode.toUnicode(document.getElementById("legacyInput").value, "abc")`));
    await b.run(`document.getElementById("clearBtn").click()`); await wait(300);
    // The Limon example is a real line, Article 5 of the Constitution as it was typed.
    await b.run(`document.querySelectorAll(".example-row button")[0].click()`); await wait(500);
    assert.deepEqual([await b.run(`document.getElementById("layoutPick").value`), await b.run(outputText)], ["limon", "ភាសា និង អក្សរដែលប្រើជាផ្លូវការ គឺភាសា និងអក្សរខ្មែរ ។"]);
    await b.run(`document.getElementById("clearBtn").click()`); await wait(300);
    await b.run(`document.querySelectorAll(".example-row button")[2].click()`); await wait(500);
    assert.equal(await b.run(`document.getElementById("layoutPick").value`), "fk");

    // What a layout has no sign for stays, underlined, and is counted with the grammar of its number.
    await b.run(put(`${typed(KHMER.river, "fk")} + " ☺"`));
    assert.equal(await b.run(text("leftNote")), "1 character was left as it was, underlined with dots: the layout has no Khmer sign for it.");
    assert.deepEqual(await b.run(`[...document.querySelectorAll("#output .is-left")].map(s => s.textContent)`), ["☺"]);
    await b.run(put(`${typed(KHMER.river, "fk")} + " ☺☻"`));
    assert.equal(await b.run(text("leftNote")), "2 characters were left as they were, underlined with dots: the layout has no Khmer sign for them.");
    // Addresses are left as they are, and not counted.
    await b.run(put(`${typed(KHMER.river, "fk")} + " www.example.org"`));
    assert.match(await b.run(outputText), /www\.example\.org$/);
    assert.equal(await b.run(`document.getElementById("leftNote").hidden`), true);

    // Copy: what is copied is the Khmer of the output. The clipboard of the machine is left alone.
    await b.run(`window.copied = []; Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { copied.push(t); } }, configurable: true })`);
    await b.run(put(typed(KHMER.river, "fk")));
    assert.deepEqual(await b.run("[!!copyBtn.querySelector('svg'), copyBtn.getAttribute('aria-label'), copyBtn.offsetLeft > output.offsetLeft]"), [true, "Copy to clipboard", true]);
    await b.run(`document.getElementById("copyBtn").click()`); await wait(200);
    assert.deepEqual(await b.run(`copied`), [KHMER.river]);
    assert.equal(await b.run(text("status")), "Khmer text copied.");
    assert.equal(await b.run(`document.getElementById("saveBtn").hidden`), true);   // Save is for documents

    // The verdict is spoken once the typing stops, not at each key.
    await b.run(`document.getElementById("clearBtn").click()`); await wait(1200);
    await b.run(`window.spoken = []; new MutationObserver(() => spoken.push(document.getElementById("verdictLive").textContent)).observe(document.getElementById("verdictLive"), { childList: true, characterData: true, subtree: true })`);
    await b.run(`(async () => { const i = document.getElementById("legacyInput"), t = ${typed(KHMER.river, "fk")}; for (let k = 1; k <= t.length; k += 3) { i.value = t.slice(0, k); i.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 60)); } i.value = t; i.dispatchEvent(new Event("input")); })()`);
    await wait(1600);
    assert.deepEqual(await b.run(`spoken`), ["The text appears to have been typed in FK or one of its derivatives. If the result looks only partly right, try other candidates in the menu below."]);

    // Themes: the button switches, says the other, and is remembered.
    assert.equal(await b.run(`document.documentElement.dataset.theme`), "light");
    await b.run(`document.getElementById("themeToggle").click()`);
    assert.deepEqual(await b.run(`[document.documentElement.dataset.theme, ${text("themeLabel")}, localStorage.getItem("khmercode.theme"), getComputedStyle(document.body).backgroundColor]`), ["dark", "Light", '"dark"', "rgb(20, 19, 21)"]);
    await b.run(`document.getElementById("themeToggle").click()`);
    assert.equal(await b.run(`getComputedStyle(document.body).backgroundColor`), "rgb(248, 246, 247)");

    // The network: nothing is requested but the page's own files.
    assert.equal(await b.run(text("network")), "Offline");
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("documents: a dropped text file, its encodings, and each error", { skip, timeout: 180000 }, async () => {
  const b = await open({ width: 860, height: 900 });
  try {
    const cp1252 = [...Buffer.from(await b.run(typed(KHMER.language, "limon")), "latin1")];
    // Windows-1252 bytes, as an old program saved legacy text.
    assert.ok(cp1252.some(x => x >= 0x80));
    await b.run(drop([["lesson.txt", cp1252, "text/plain"]]));
    assert.equal(await b.run(`document.getElementById("legacyInput").value`), await b.run(typed(KHMER.language, "limon")));
    assert.equal(await b.run(outputText), KHMER.language);
    assert.equal(await b.run(text("dropLead")), "lesson.txt");
    assert.equal(await b.run("copyBtn.textContent"), "Copy to clipboard");
    assert.match(await b.run(text("dropMeta")), /^\d+ characters \(read as Windows-1252\)\.$/);
    assert.equal(await b.run(text("dropFormats")), "Drop or click to open another document.Tap to open another document.");
    assert.deepEqual(await b.run(`[document.getElementById("saveBtn").hidden, document.getElementById("closeDocument").hidden]`), [false, false]);
    assert.deepEqual(await b.run("[saveBtn.textContent, saveTextBtn.hidden]"), ["Save as text", true]);
    // Save writes the Khmer under the document's name.
    await b.run(`window.saved = []; HTMLAnchorElement.prototype.click = function () { saved.push(this.download); }`);
    await b.run(`document.getElementById("saveBtn").click()`);
    assert.deepEqual(await b.run(`saved`), ["lesson-unicode.txt"]);
    assert.deepEqual(await b.run("[logLine.hidden, logBox.checked, logLine.textContent.trim()]"), [false, true, "Include a log"]);
    await b.run("window.confirm = () => true");
    assert.deepEqual(await b.run("legacyInput.value+=' '; legacyInput.dispatchEvent(new Event('input')); [saveBtn.disabled,copyBtn.disabled]"), [true,true]);
    // UTF-8 and UTF-16, and the count of one character.
    await b.run(drop([["one.txt", "x"]]));
    assert.equal(await b.run(text("dropMeta")), "1 character (read as UTF-8).");
    await b.run(drop([["wide.txt", [0xFF, 0xFE, ...[...Buffer.from("GkSrbBa©Úl ¬lIm:Un¦", "utf16le")]]]]));
    assert.match(await b.run(text("dropMeta")), /\(read as UTF-16\)\./);
    assert.equal(await b.run(outputText), "អក្សរបញ្ចូល (លីម៉ូន)");
    // Closing the document empties the text.
    await b.run(`document.getElementById("closeDocument").click()`); await wait(300);
    assert.deepEqual(await b.run(`[document.getElementById("legacyInput").value, ${text("dropLead")}, document.getElementById("saveBtn").hidden]`), ["", "You can also drop a document or click to browse:Open a document:", true]);

    // Each error, in words of its own; the text in the frame is left as it was.
    await b.run(put(`"kept"`));
    const message = text("documentMessage");
    await b.run(drop([["empty.txt", []]]));
    assert.equal(await b.run(message), "empty.txt is empty.");
    await b.run(drop([["blank.txt", " \r\n \n"]]));
    assert.equal(await b.run(message), "blank.txt holds only spaces and line breaks.");
    await b.run(drop([["report.pdf", "%PDF-1.4\n%âãÏÓ\n1 0 obj"]]));
    assert.equal(await b.run(message), "report.pdf could not be read: the file is damaged, or is not what its name says.");
    await b.run(drop([["letter.docx", [0x50, 0x4B, 0x03, 0x04, 20, 0, 6, 0]]]));
    assert.equal(await b.run(message), "letter.docx could not be read: the file is damaged, or is not what its name says.");
    await b.run(drop([["old.doc", [0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1, 0, 0, 0, 0]]]));
    assert.equal(await b.run(message), "old.doc could not be read: the file is damaged, or is not what its name says.");
    const locked = [0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1, ...new Array(600).fill(0), ...Buffer.from("EncryptedPackage", "utf16le")];
    await b.run(drop([["secret.docx", locked]]));
    assert.equal(await b.run(message), "secret.docx is protected by a password. Remove the password in the program that made it, save it, and open the copy here.");
    await b.run(drop([["photo.txt", [0x89, 0x50, 0x4E, 0x47, 13, 10, 26, 10, 0, 0, 0, 13]]]));
    assert.equal(await b.run(message), "photo.txt is an image. Open a PDF, HTML, XHTML, DOC, DOCX, PPT, PPTX, ODT, RTF, or plain text file.");
    await b.run(drop([["data.txt", [0x41, 0x00, 0x00, 0x13, 0x42, 0x07, 0x01, 0x00, 0x7F, 0x44, 0x00, 0x00, 0x00, 0x45, 0x02, 0x03, 0x00, 0x10]]]));
    assert.equal(await b.run(message), "data.txt does not look like a text file. Open a plain text (.txt) file.");
    await b.run(`(async () => { const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(12 * 1024 * 1024)], "huge.txt")); document.getElementById("dropZone").dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 400)); })()`);
    assert.equal(await b.run(message), "huge.txt is too large (12 MB). The page reads text files of up to 10 MB.");
    await b.run(`(async () => { const f = new File(["x"], "gone.txt"); f.arrayBuffer = () => Promise.reject(new DOMException("gone", "NotReadableError")); const dt = new DataTransfer(); dt.items.add(f);
      const e = new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }); Object.defineProperty(e, "dataTransfer", { value: { types: ["Files"], files: [f] } }); document.getElementById("dropZone").dispatchEvent(e); await new Promise(r => setTimeout(r, 400)); })()`);
    assert.equal(await b.run(message), "gone.txt could not be read. It may have been moved or deleted, or another program may be holding it.");
    await b.run(drop([["a.txt", "one"], ["b.txt", "two"]]));
    assert.equal(await b.run(message), "Drop one document at a time.");
    assert.equal(await b.run(`document.getElementById("legacyInput").value`), "kept");
    // A good document clears the error.
    await b.run(drop([["good.txt", "GkSrbBa©Úl ¬lIm:Un¦"]]));
    assert.equal(await b.run(message), "");
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("the shared input uses a single divider in both themes", { skip, timeout: 120000 }, async () => {
  for (const dark of [false, true]) { const b = await open({ width: 1280, height: 900, dark });
    try {
      const c = await b.run(`(() => { const bg = e => getComputedStyle(e).backgroundColor, z = document.querySelector(".drop-zone"), r = document.querySelector(".results-box"); return [bg(z), bg(r), bg(z.closest(".card")), bg(r.closest(".results-panel"))]; })()`);
      assert.equal(c[0], "rgba(0, 0, 0, 0)"); assert.equal(c[2], c[1]); assert.notEqual(c[2], c[3]);
      assert.equal(await b.run("getComputedStyle(dropZone).borderTopWidth"), "1px");
    } finally { await b.close(); }
  }
});

test("the dark layout menu has a light divider and keeps keyboard selection", { skip, timeout: 120000 }, async t => {
  const b = await open({ width: 1280, height: 900, dark: true });
  try {
    if (!await b.run(`CSS.supports("appearance", "base-select") && CSS.supports("selector(select::picker(select))") && "HTMLSelectedContentElement" in window`)) {
      return t.skip("system picker only");
    }
    await b.run(put(typed(KHMER.language, "limon")));
    const [x, y, second] = await b.run(`(a => {
      a.scrollIntoView({ block: "center", behavior: "instant" });
      const r = a.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, a.options[1].value];
    })(document.getElementById("layoutPick"))`);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await b.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    }
    const line = await b.run(`(a => {
      const hr = a.querySelector("hr"), r = hr.getBoundingClientRect();
      return [a.matches(":open"), r.width > 100, r.height, getComputedStyle(hr).borderTopColor];
    })(document.getElementById("layoutPick"))`);
    assert.deepEqual(line, [true, true, 1, "rgb(143, 140, 149)"]);
    assert.equal(await b.run("getComputedStyle(layoutPick.selectedOptions[0]).outlineWidth"), "0px");
    for (const [key, code] of [["ArrowDown", 40], ["Enter", 13]]) {
      for (const type of ["keyDown", "keyUp"]) await b.send("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: code });
    }
    await wait(300);
    assert.deepEqual(await b.run(`(a => [a.value, a.matches(":open")])(document.getElementById("layoutPick"))`), [second, false]);
    assert.ok(await b.run(`(a => {
      a.value = "kaohkong";
      return a.scrollWidth <= a.clientWidth && a.querySelector("selectedcontent").textContent === a.selectedOptions[0].textContent;
    })(document.getElementById("layoutPick"))`));
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("a browser that draws no line in a menu gets labeled groups", { skip, timeout: 120000 }, async () => {
  // As a browser whose parser drops <hr> inside <select> does.
  const before = `(() => { const d = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML"); Object.defineProperty(Element.prototype, "innerHTML", { set(v) { d.set.call(this, String(v).replace(/<hr>/g, "")); }, get() { return d.get.call(this); }, configurable: true }); })()`;
  const b = await open({ width: 1280, height: 900, before });
  try {
    await b.run(put(typed(KHMER.language, "limon")));
    const groups = await b.run(`[...document.getElementById("layoutPick").children].map(c => c.tagName === "OPTGROUP" ? c.label + ":" + c.children.length : c.value)`);
    assert.equal(groups[0], "limon");
    assert.match(groups[1], /^Other candidates:\d+$/);
    assert.match(groups[2], /^Unlikely layouts:\d+$/);
    assert.equal(groups.length, 3);
    assert.equal(await b.run(`document.querySelectorAll("#layoutPick hr").length`), 0);
    assert.equal(await b.run(`document.querySelectorAll("#layoutPick option").length`), await b.run(`Khmercode.layouts.size`));
  } finally { await b.close(); }
});

test("the header measures as Khmeroman's, and the typing areas align, from 320 to 1280 px", { skip, timeout: 240000 }, async () => {
  const measure = `JSON.stringify((() => { const r = s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.top, q.bottom].map(v => Math.round(v * 100) / 100); };
    const c = document.querySelector(".input-card").getBoundingClientRect(), t = document.querySelector(".input-card .input-resize").getBoundingClientRect();
    // The empty text card's height, and its grip's distance from the card's right and bottom edges.
    return { header: r(".site-header"), h1: r(".wordmark"), art: r(".wordmark svg"), tagline: r(".tagline"), toggle: r(".theme-toggle"), rule: r(".ledger-rule"),
      card: [Math.round(document.querySelector(".input-wrap").getBoundingClientRect().height * 100) / 100, Math.round((c.right - t.right) * 100) / 100, Math.round((c.bottom - t.bottom) * 100) / 100],
      // The hint of the empty box, the same on both pages since 2026-12-22: its faces, size, line height, color, and place.
      hint: (() => { const h = document.getElementById("inputHint"), k = h.querySelector('[lang="km"]'), q = h.getBoundingClientRect(), g = getComputedStyle(h), gk = getComputedStyle(k);
        return [g.fontFamily, g.fontSize, g.lineHeight, g.color, gk.fontFamily, gk.fontSize, Math.round((q.left - c.left) * 100) / 100, Math.round((q.top - c.top) * 100) / 100].join(" | "); })(),
      // The sample buttons of the empty result.
      samples: (() => { const g = getComputedStyle(document.querySelector(".examples .btn, .example-row .btn"));
        return [g.borderTopColor, g.borderTopWidth, g.backgroundColor, g.borderRadius, g.padding, g.fontWeight, g.fontSize, g.lineHeight, g.boxShadow].join(" | "); })() }; })())`;
  // Khmeroman's measures; read again from its page where a copy sits beside this one.
  const KHMEROMAN = {
    320: "{\"header\":[0,92],\"h1\":[14,47],\"art\":[14,48],\"tagline\":[56,78],\"toggle\":[27,65],\"rule\":[92,94],\"card\":[117.25,12,12],\"hint\":\"Arimo, \\\"Noto Serif Khmer\\\", -apple-system, BlinkMacSystemFont, sans-serif | 15px | 22.5px | rgb(106, 106, 106) | \\\"Noto Serif Khmer\\\", serif | 15px | 16 | 70\",\"samples\":\"rgb(213, 213, 213) | 1px | rgb(255, 255, 255) | 7px | 5px 11px | 400 | 16px | 25.6px | none\"}",
    390: "{\"header\":[0,92],\"h1\":[14,47],\"art\":[14,48],\"tagline\":[56,78],\"toggle\":[27,65],\"rule\":[92,94],\"card\":[117.25,12,12],\"hint\":\"Arimo, \\\"Noto Serif Khmer\\\", -apple-system, BlinkMacSystemFont, sans-serif | 16px | 25.6px | rgb(106, 106, 106) | \\\"Noto Serif Khmer\\\", serif | 16px | 16 | 70\",\"samples\":\"rgb(213, 213, 213) | 1px | rgb(255, 255, 255) | 7px | 5px 11px | 400 | 16px | 25.6px | none\"}",
    1280: "{\"header\":[0,73],\"h1\":[18,51],\"art\":[18,52],\"tagline\":[35,57],\"toggle\":[18.5,56.5],\"rule\":[73,75],\"card\":[133,12,12],\"hint\":\"Arimo, \\\"Noto Serif Khmer\\\", -apple-system, BlinkMacSystemFont, sans-serif | 19px | 31.35px | rgb(106, 106, 106) | \\\"Noto Serif Khmer\\\", serif | 19px | 21 | 74\",\"samples\":\"rgb(213, 213, 213) | 1px | rgb(255, 255, 255) | 7px | 5px 11px | 400 | 16px | 25.6px | none\"}"
  };
  const sister = path.join(__dirname, "..", "..", "Khmeroman", "index.html");
  for (const width of [1281, 1280, 860, 390, 320]) {
    const mobile = width < 500, b = await open({ width, height: 900, mobile });
    try {
      await wait(500);
      const mine = await b.run(measure);
      // The empty frame is as tall as Khmeroman's: whole pixels, with the gap between frames above its capitals and under its buttons.
      if (width > 720) assert.equal(Math.round(await b.run(`document.querySelector(".results-panel .results-box").getBoundingClientRect().height`) * 100) / 100, 115, "the empty frame at " + width + " px");
      const cardLeft = `document.querySelector(".input-card").getBoundingClientRect().left`;
      const x = await b.run(cardLeft);
      // A border paints on whole pixels. Its label and both lines of the hint must start there too.
      assert.ok(await b.run(`(() => {
        const left = s => document.querySelector(s).getBoundingClientRect().left;
        const x = left(".input-card .card-label");
        return Number.isInteger(x) && x === left(".input-hint") && x === left(".legacy-input") &&
          x === left(".input-card .card-header") && x === left(".input-hint span");
      })()`), width + " px text alignment");
      let theirs = KHMEROMAN[width >= 860 ? 1280 : width > 360 ? 390 : 320];
      if (fs.existsSync(sister)) {
        const k = await open({ width, height: 900, mobile, file: sister });
        try {
          await wait(500);
          theirs = await k.run(measure);
          assert.equal(await k.run(cardLeft), x, width + " px frame alignment");
        } finally { await k.close(); }
      }
      // Equal within half a pixel: a layout may round a measure a hair otherwise.
      const [m, t] = [JSON.parse(mine), JSON.parse(theirs)];
      for (const k of Object.keys(t)) {
        if (typeof t[k] === "string") assert.equal(m[k], t[k], `${width} px ${k}`);
        else t[k].forEach((v, i) => assert.ok(Math.abs(m[k][i] - v) < 0.5, `${width} px ${k}: ${m[k][i]} against ${v}`));
      }
      assert.equal(await b.run(`document.querySelector(".wordmark [title]")`), null);
      // One input frame with a compact, always available file strip.
      assert.ok(await b.run("textCard.contains(dropCard) && dropCard.offsetHeight < textCard.offsetHeight / 2"), width + " px");
      // Nothing is wider than the page, whatever is shown.
      await b.run(put(`${typed(KHMER.country, "limon")} + "\\n\\n" + ${typed(KHMER.family, "fk")} + " " + "x".repeat(300)`));
      await b.run(`document.getElementById("aboutDetails").open = true; document.getElementById("layoutsDetails").open = true`);
      assert.ok(await b.run(`document.documentElement.scrollWidth <= innerWidth`), width + " px");
    } finally { await b.close(); }
  }
});

test("the wordmark shows the keys, held by a click, and at once when motion is reduced", { skip, timeout: 120000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    const shown = `document.querySelectorAll("#wordmark .kc-whole .kc-l.is-code").length`;
    assert.equal(await b.run(`document.querySelectorAll("#wordmark .kc-size .kc-l").length`), 9);
    assert.equal(await b.run(shown), 0);
    await b.run(`document.getElementById("wordmark").click()`);
    for (let i = 0; i < 40 && (await b.run(shown)) !== 9; i++) await wait(100);
    assert.deepEqual(await b.run(`[document.getElementById("wordmark").getAttribute("aria-pressed"), ${shown}]`), ["true", 9]);
    await b.run(`document.getElementById("wordmark").click()`);
    for (let i = 0; i < 40 && (await b.run(shown)) !== 0; i++) await wait(100);
    assert.equal(await b.run(shown), 0);
    await b.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "light" }] });
    await b.send("Page.reload"); await wait(1500);
    await b.run(`document.getElementById("wordmark").click()`);
    assert.deepEqual(await b.run(`[${shown}, document.querySelector("#wordmark .kc-art").className]`), [9, "kc-art"]);
  } finally { await b.close(); }
});

test("keyboard: the focus moves in the order of the page and is drawn", { skip, timeout: 120000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    await b.run(put(typed(KHMER.river, "fk")));
    await b.run(`document.activeElement.blur(); document.body.focus()`);
    const order = [];
    for (let i = 0; i < 9; i++) {
      await b.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      await b.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      order.push(await b.run(`(e => e.id || e.tagName.toLowerCase())(document.activeElement)`));
    }
    assert.deepEqual(order, ["wordmark", "themeToggle", "clearBtn", "legacyInput", "dropZone", "layoutPick", "copyBtn", "summary", "summary"]);
    // The ring is drawn where the Tab key put the focus.
    assert.deepEqual(await b.run(`[document.activeElement.matches(":focus-visible"), getComputedStyle(document.activeElement).outlineStyle]`), [true, "solid"]);
  } finally { await b.close(); }
});

test("About, the layouts, and the footer", { skip, timeout: 120000 }, async () => {
  const b = await open({ width: 390, height: 844, mobile: true });
  try {
    assert.equal(await b.run(`(a => a.textContent + " " + a.href)(document.querySelector(".folded-note a"))`), "let us know https://github.com/VulpesNexus/khmercode/issues/new");
    await b.run(`document.getElementById("aboutDetails").open = true`);
    assert.deepEqual(await b.run(`[...document.querySelectorAll("#aboutDetails .how-block h3")].map(h => h.textContent)`),
      ["Khmer Fonts and Unicode", "Legacy Fonts", "Accuracy", "How Detection Works", "Limits", "Wanted Fonts", "Offline & Private", "Sources & Credits", "Sister Project"]);
    // The credits: in the two columns of the blocks above, each name on one line.
    await b.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    assert.deepEqual(await b.run(`(() => { const rows = new Map(); for (const l of document.querySelectorAll("#credits li")) { const y = Math.round(l.getBoundingClientRect().top); rows.set(y, (rows.get(y) || 0) + 1); } return [...rows.values()]; })()`), [2, 2, 2, 2]);
    assert.equal(await b.run(`new Set([...document.querySelectorAll("#credits li:nth-child(even)"), document.querySelector("#credits").closest(".how-block").previousElementSibling].map(e => Math.round(e.getBoundingClientRect().left))).size`), 1);
    assert.ok(await b.run(`[...document.querySelectorAll("#credits li > a")].every(a => new Set([...a.getClientRects()].map(r => Math.round(r.top))).size === 1)`));
    // A line under a link crosses the tails of the letters, so that the browser leaves a gap around them at every size.
    assert.deepEqual(await b.run(`[...document.querySelectorAll("a")].filter(a => getComputedStyle(a).textDecorationLine === "underline" && !(parseFloat(getComputedStyle(a).textUnderlineOffset) <= 0.14 * parseFloat(getComputedStyle(a).fontSize))).map(a => a.textContent)`), []);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    // The history opens About, across the page.
    assert.equal(await b.run(`document.querySelector("#aboutDetails .how-block").classList.contains("how-lead") && !!document.querySelector("#aboutDetails .how-block .timeline")`), true);
    // What About says a legacy font stores is what the page reads back as the Khmer beside it.
    assert.deepEqual(await b.run(`(c => [Khmercode.toUnicode(c[0], "limon"), Khmercode.toUnicode(c[1], "khek"), Khmercode.toUnicode(c[2], "fk")])([...document.querySelectorAll("#aboutDetails .how-block code")].map(x => x.textContent))`), ["កម្ពុជា", "កម្ពុជា", "កម្ពុជា"]);
    // The sister site, relative for copies side by side, and at its public address.
    assert.equal(await b.run(`document.getElementById("sisterLink").getAttribute("href")`), "../khmeroman/index.html");
    assert.equal(await b.run(`document.querySelectorAll('a[href="../khmeroman/index.html"]').length`), 2);
    assert.ok(await b.run(`!![...document.querySelectorAll("#aboutDetails a")].find(a => a.href === "https://vulpesnexus.github.io/khmeroman/")`));
    // The layouts: one row each, every draft and variant said to be one.
    assert.equal(await b.run(`document.querySelectorAll("#layoutList tr").length`), await b.run(`Khmercode.layouts.size`));
    assert.equal(await b.run(`[...document.querySelectorAll("#layoutList tr td:last-child")].filter(t => t.textContent.startsWith("A draft")).length`), await b.run(`[...Khmercode.layouts.values()].filter(l => l.draft).length`));
    assert.equal(await b.run(`[...document.querySelectorAll("#layoutList tr td:last-child")].filter(t => t.textContent.includes("a variant of")).length`), await b.run(`[...Khmercode.layouts.values()].filter(l => l.parent).length`));
    // The footer gives the version of the changelog's last entry.
    const changelog = fs.readFileSync(path.join(__dirname, "..", "CHANGELOG.md"), "utf8");
    assert.equal(await b.run(text("version")), changelog.match(/^## (\d+\.\d+(?:\.\d+)?)/m)[1]);
    assert.ok(await b.run(`!!document.querySelector("noscript")`));
  } finally { await b.close(); }
});

test("a text of a million characters does not hold the page", { skip, timeout: 180000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    await b.run(`window.blocks = []; new PerformanceObserver(l => { for (const e of l.getEntries()) blocks.push(Math.round(e.duration)); }).observe({ type: "longtask" })`);
    const result = JSON.parse(await b.run(`(async () => {
      let t = ""; const line = ${typed(KHMER.language, "limon")} + "\\n"; while (t.length < 1e6) t += line; t = t.slice(0, 1e6);
      const i = document.getElementById("legacyInput"), t0 = performance.now();
      i.value = t; i.dispatchEvent(new Event("input"));
      await new Promise(r => setTimeout(r, 50));
      while (!window.khmercodeLastConversion || khmercodeLastConversion.characters !== 1e6) await new Promise(r => setTimeout(r, 20));
      return JSON.stringify({ total: Math.round(performance.now() - t0), conversion: khmercodeLastConversion.ms, parts: khmercodeLastConversion.parts, verdict: document.getElementById("verdict").textContent, chars: document.getElementById("output").textContent.length });
    })()`));
    const longest = Math.max(0, ...await b.run(`blocks`));
    console.log(`1 MB: ${result.total} ms from the text to the Khmer, ${result.conversion} ms converting in ${result.parts} parts; longest task ${longest} ms`);
    assert.match(result.verdict, /Limon/);
    // The first 200,000 characters are laid out; the whole conversion is what Copy gives.
    assert.equal(result.chars, 200000);
    assert.ok(await b.run(`document.getElementById("leftNote").textContent.startsWith("The first 200,000 characters are shown")`));
    // No part of the work holds the page for as long as half a second (it was 2.4 s for ten million characters).
    assert.ok(longest < 500, `longest task ${longest} ms`);
  } finally { await b.close(); }
});

test("documents in Word, OpenDocument, and RTF: each font with its layout, the Khmer, and the file written back", { skip, timeout: 180000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    for (const [name, make] of [["lesson.docx", fixtures.docx], ["lesson.odt", fixtures.odt], ["lesson.rtf", fixtures.rtf]]) {
      const bytes = [...await make()];
      await b.run(drop([[name, bytes]]));
      await wait(400);
      assert.equal(await b.run(text("documentMessage")), "", name);
      assert.equal(await b.run(`document.getElementById("docSummary").hidden`), true, name);
      const rows = await b.run(`[...document.querySelectorAll("#docFonts tr")].map(r => [r.cells[0].textContent, r.querySelector("select").value, r.cells[3].textContent])`);
      const byFont = Object.fromEntries(rows.map(r => [r[0], r.slice(1)]));
      assert.deepEqual(byFont["Limon S1"], ["limon", "Named by the font."], name);
      assert.equal(byFont["Times New Roman"], undefined, name);
      assert.deepEqual(await b.run("[docReview.hidden, docReview.open, saveBtn.textContent]"), [false, false, "Save as " + name.split(".")[1].toUpperCase()]);
      assert.match(await b.run("saveBtn.title"), /formatting.*Khmer OS Battambang/);
      const preview = await b.run(outputText);
      for (const k of ["language", "market"]) assert.ok(preview.includes(fixtures.KH[k]), name + " " + k);
      assert.ok(preview.includes(fixtures.LATIN), name);
      // A font's layout changed by hand: Khek left as it is.
      await b.run(`(m => { m.value = ""; m.dispatchEvent(new Event("change")); })([...document.querySelectorAll("#docFonts tr")].find(r => r.cells[0].textContent === "Khek Battambang").querySelector("select"))`);
      assert.ok(!(await b.run(outputText)).includes(fixtures.KH.market), name);
      assert.ok(await b.run(`[...document.querySelectorAll("#docFonts tr")].find(r => r.cells[0].textContent === "Khek Battambang").cells[3].textContent === "Left as it is (by hand)."`));
      // Save writes the document under a name ending in -unicode.
      await b.run(`window.saved = []; HTMLAnchorElement.prototype.click = function () { saved.push(this.download); }`);
      await b.run(`document.getElementById("saveBtn").click()`); await wait(400);
      // One file a click: a browser may refuse a second one, and then every later save. The log shares a ZIP with the document.
      assert.deepEqual(await b.run(`saved`), ["lesson-unicode.zip"]);
      assert.ok((await b.run("logLine.title")).endsWith(` The ${name.split(".")[1].toUpperCase()} and its log come in one ZIP file.`));
      await b.run("saved.length = 0; logBox.click(); saveBtn.click()"); await wait(400);
      assert.deepEqual(await b.run(`saved`), [name.replace(".", "-unicode.")]);
      await b.run("logBox.click()");
    }
    // Closing a structured document restores the full writing area.
    assert.equal(await b.run("legacyInput.offsetHeight"), 0);
    await b.run("closeDocument.click()");
    assert.ok(await b.run("legacyInput.offsetHeight") > 0);
    await b.run(put(`"GkSrbBa©Úl ¬lIm:Un¦"`));
    assert.deepEqual(await b.run(`[document.getElementById("docSummary").hidden, document.getElementById("closeDocument").hidden, logLine.hidden]`), [true, true, true]);
    // A document without legacy text still has a saveable preview, without font noise.
    const plain = `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr><w:t>Only English here, nothing more to see.</w:t></w:r></w:p></w:body></w:document>`;
    const bytes = [...await require("../js/zip.js").make([["word/document.xml", plain]])];
    await b.run(drop([["english.docx", bytes]]));
    assert.equal(await b.run(text("docLine")), "No legacy Khmer could be identified in this document.");
    // Khmer that is Unicode already, and a font that may be legacy, each say so.
    const unicode = plain.replace("Only English here, nothing more to see.", KHMER.river).replaceAll('"Arial"', '"Khmer OS"');
    await b.run(drop([["unicode.docx", [...await require("../js/zip.js").make([["word/document.xml", unicode]])]]]));
    assert.deepEqual(await b.run("[docLine.textContent, docReview.hidden, retryPassage.hidden, logLine.hidden]"),
      ["The Khmer in this document is already Unicode: there is nothing to convert.", true, true, false]);
    await b.run(drop([["mystery.pdf", [...require("./import-fixtures.js").pdf(fixtures.legacy("temple", "limon"), { font: "ABCDEF+Mystery" })]]])); await wait(500);
    assert.deepEqual(await b.run("[docLine.textContent, docLine.querySelector('i').textContent, docReview.hidden, retryPassage.hidden, logLine.hidden]"),
      ["This document may hold legacy Khmer, but its layout is uncertain, so nothing was converted. To convert it, choose a layout under Review layouts below.", "Review layouts", false, false, false]);
    await b.run(drop([["english.docx", bytes]]));
    assert.deepEqual(await b.run("[docReview.hidden, saveBtn.disabled, output.textContent]"), [true, false, "Only English here, nothing more to see."]);
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("presentations: the slides counted, the Khmer, and the file saved in its own format", { skip, timeout: 120000 }, async () => {
  const slides = require("./slides-fixture.js"), b = await open({ width: 1280, height: 900 });
  try {
    // The formats stand on one line beside the invitation.
    assert.equal(await b.run(text("dropFormats")), "PDF, HTML, XHTML, DOC, DOCX, PPT, PPTX, ODT, RTF, or plain text.");
    assert.ok(await b.run("dropFormats.getClientRects().length === 1 && dropFormats.offsetHeight < 30"));
    await b.run(`window.saved = []; HTMLAnchorElement.prototype.click = function () { saved.push(this.download); }`);
    for (const [name, make, meta, label] of [["show.pptx", slides.pptx, "A PowerPoint presentation (2 slides).", "Save as PPTX"], ["show.pps", slides.ppt, "PowerPoint 97–2003 (2 slides).", "Save as PPS"]]) {
      await b.run(drop([[name, [...await make()]]]));
      await wait(500);
      assert.deepEqual(await b.run("[documentMessage.textContent, dropLead.textContent, dropMeta.textContent, saveBtn.textContent, docSummary.hidden]"), ["", name, meta, label, true]);
      const preview = await b.run(outputText);
      for (const k of ["language", "market", "note", "temple"]) assert.ok(preview.includes(slides.KH[k]), name + " " + k);
      assert.ok(preview.includes(slides.LATIN), name);
      await b.run(`logBox.checked = false; saveBtn.click()`);
      for (let i = 0; i < 40 && !await b.run(`saved.includes(${JSON.stringify(name.replace(".", "-unicode."))})`); i++) await wait(100);
      assert.ok(await b.run(`saved.includes(${JSON.stringify(name.replace(".", "-unicode."))})`), name);
    }
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("the hint of the empty box, legacy text that starts late, and Latin passages", { skip, timeout: 180000 }, async () => {
  const b = await open({ width: 320, height: 800, mobile: true });
  try {
    // The hint: shown while the box is empty, hidden from assistive technology, never in the way of a click.
    const hint = `(h => [getComputedStyle(h).display !== "none", h.getAttribute("aria-hidden"), getComputedStyle(h).pointerEvents])(document.getElementById("inputHint"))`;
    assert.deepEqual(await b.run(hint), [true, "true", "none"]);
    assert.equal(await b.run(`document.getElementById("inputHint").textContent`), "បញ្ចូលអត្ថបទដែលវាយដោយពុម្ពអក្សរចាស់នៅទីនេះ។Enter text typed with a legacy font here, such as xJuMcUlcitþeronPasaExµr.");
    // The Khmer and the English stand on two lines, with no slash between them.
    assert.equal(await b.run(`document.querySelectorAll("#inputHint br").length`), 1);
    // It stays inside the frame at 320 px, and the box is under it to take a click.
    assert.ok(await b.run(`(h => h.getBoundingClientRect().bottom <= document.getElementById("legacyInput").getBoundingClientRect().bottom + 1 && document.elementFromPoint(h.getBoundingClientRect().left + 5, h.getBoundingClientRect().top + 5) === document.getElementById("legacyInput"))(document.getElementById("inputHint"))`));
    // Its own example is recognized, and reads as the Khmer it was typed from.
    await b.run(put(`document.getElementById("hintExample").textContent`));
    assert.equal(await b.run(verdict), "The text appears to have been typed in Limon or one of its derivatives. If the result looks only partly right, try other candidates in the menu below.");
    assert.equal(await b.run(outputText), "ខ្ញុំចូលចិត្តរៀនភាសាខ្មែរ");
    assert.equal(await b.run(`getComputedStyle(document.getElementById("inputHint")).display`), "none");
    // Legacy text that starts after a long English part.
    await b.run(put(`"This report was prepared for the provincial office and describes the work of the year.\\n".repeat(300) + (${typed(KHMER.fields, "limon")} + "\\n").repeat(20)`));
    assert.match(await b.run(verdict), /^The legacy text starts after the first [\d,]+ characters\. The text /);
    // A Latin passage among legacy text is left as it is, counted, and converted on request.
    await b.run(put(`${typed(KHMER.country, "limon")} + "\\nHuman Rights Watch\\n" + ${typed(KHMER.family, "limon")}`));
    assert.deepEqual(await b.run(`[...document.querySelectorAll("#output .is-latin")].map(s => s.textContent)`), ["Human Rights Watch"]);
    assert.match(await b.run(text("leftNote")), /^1 passage was left in Latin letters, underlined with dots: it reads as ordinary Latin writing and not as Khmer\. Convert it too$/);
    await b.run(`document.getElementById("convertLatin").click()`); await wait(400);
    assert.equal(await b.run(`document.querySelectorAll("#output .is-latin").length`), 0);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("nothing is copied or saved while a conversion is in hand; files are named for what they are; the cards measure as Khmeroman's", { skip, timeout: 180000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    // During the conversion of a long text, Copy and Save are disabled; after it, Copy gives this text's Khmer.
    const state = await b.run(`(async () => { const i = document.getElementById("legacyInput"); let t = ""; while (t.length < 600000) t += ${typed(KHMER.country, "limon")} + "\\n";
      i.value = t; i.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 200));
      let seen = false; for (let k = 0; k < 200; k++) { if (document.getElementById("outputPanel").hasAttribute("aria-busy")) { seen = seen || document.getElementById("copyBtn").disabled; } else if (seen) break; await new Promise(r => setTimeout(r, 10)); }
      return [seen, document.getElementById("copyBtn").disabled]; })()`);
    assert.deepEqual(state, [true, false]);
    // Only the start of so long a result is laid out (ten million characters held the page for 2.4 s); Copy gives it all.
    assert.ok(await b.run(`document.getElementById("output").textContent.length`) <= 200000);
    assert.match(await b.run(text("leftNote")), /^The first 200,000 characters are shown\. You can copy all [\d,]+\./);
    // A Word document renamed .txt is read as one; a folder is said to be a folder.
    await b.run(drop([["renamed.txt", [...await fixtures.docx()]]]));
    assert.equal(await b.run(`document.getElementById("saveBtn").textContent`), "Save as DOCX");
    await b.run(`(async () => { const e = new DragEvent("drop", { bubbles: true, cancelable: true }); Object.defineProperty(e, "dataTransfer", { value: { types: ["Files"], files: [new File([], "Letters")], items: [{ webkitGetAsEntry: () => ({ isDirectory: true }), getAsFile: () => new File([], "Letters") }] } }); document.getElementById("dropZone").dispatchEvent(e); await new Promise(r => setTimeout(r, 300)); })()`);
    assert.equal(await b.run(text("documentMessage")), "Letters is a folder: open the documents in it one at a time. The current document is still open.");
    await b.run(drop([["a.txt", "one"], ["b.txt", "two"]]));
    assert.equal(await b.run(text("documentMessage")), "Drop one document at a time. The current document is still open.");
    assert.equal(await b.run(text("dropLead")), "renamed.txt");
    // The document takes the place of the writing area, even with a file error.
    assert.equal(await b.run("documentTitle.hidden || legacyInput.offsetHeight>0"), false);
    assert.deepEqual(await b.run("(()=>{const c=textCard.getBoundingClientRect(),r=textCard.querySelector('.input-resize').getBoundingClientRect();return [c.right-r.right,c.bottom-r.bottom]})()"), [12,12]);
    // Every link of About takes the color of the text around it, never the browser's blue or purple, in the dark theme too.
    await b.run(`document.getElementById("themeToggle").click(); document.getElementById("aboutDetails").open = true`);
    assert.ok(await b.run(`[...document.querySelectorAll("#aboutDetails a")].every(a => [getComputedStyle(document.body).color, getComputedStyle(a.parentElement).color].includes(getComputedStyle(a).color))`));
    assert.ok(await b.run(`[...document.querySelectorAll("a")].every(a => !/^rgb\\((0, 0, 238|85, 26, 139|0, 102, 204)\\)$/.test(getComputedStyle(a).color))`));
    assert.ok(await b.run("[...document.querySelectorAll('.timeline .when')].every(el => /^[0-9]{4}(–[0-9]{4})?$/.test(el.textContent))"));
    assert.ok(await b.run("document.querySelector('.timeline').innerText.includes('Vimenakatt Plain')"));
    assert.deepEqual(await b.run("[...document.querySelectorAll('.how-block code')].map(c => getComputedStyle(c).fontStyle)"), ["italic", "italic", "italic"]);
    // The figures of About come from data/figures.js, with the word after a count in its number.
    const F = require("../data/figures.js");
    assert.deepEqual(await b.run(`[document.querySelector('[data-figure="drafts"]').textContent, document.querySelector('[data-plural="drafts"]').textContent, document.querySelector('[data-figure="codes"]').textContent]`),
      [String(F.drafts), F.drafts === 1 ? "draft" : "drafts", F.codes.toLocaleString("en-US")]);
    // The blocks of About stand in pairs of about one height, so that the two columns run even (within 60 px at 1280 px).
    const heights = await b.run(`[...document.querySelectorAll("#aboutDetails .how-block:not(.how-lead)")].slice(0, 6).map(x => x.lastElementChild.getBoundingClientRect().bottom - x.getBoundingClientRect().top)`);
    for (let k = 0; k < 6; k += 2) assert.ok(Math.abs(heights[k] - heights[k + 1]) < 60, JSON.stringify(heights));
  } finally { await b.close(); }
});

test("at extreme zoom (300, 200, 140, and 100 px wide) nothing sticks out of reach", { skip, timeout: 300000 }, async () => {
  // Every element but screen-reader text ends inside the viewport, or, inside a table that cannot shrink further, where
  // the page scrolls sideways to it. Both folded sections are open and a document's fonts are shown.
  const docBytes = [...await fixtures.docx()];
  for (const width of [300, 200, 140, 100]) {
    // A desktop window zoomed in: no mobile viewport, which would widen the layout to fit the page.
    const b = await open({ width, height: 800 });
    try {
      await wait(500);
      assert.ok(await b.run(`document.getElementById("legacyInput").getBoundingClientRect().bottom >= document.getElementById("inputHint").getBoundingClientRect().bottom`), width + " px hint");
      await b.run(drop([["letter.docx", docBytes]]));
      await wait(800);
      await b.run(`docReview.open = true; document.getElementById("aboutDetails").open = true; document.getElementById("layoutsDetails").open = true`);
      await wait(300);
      const out = JSON.parse(await b.run(`JSON.stringify((() => {
        const reach = document.scrollingElement.scrollWidth, edge = document.documentElement.clientWidth, sticking = [];
        for (const e of document.body.querySelectorAll("*")) {
          if (e.closest(".sr-only")) continue;
          const r = e.getBoundingClientRect();
          if (!r.width || !r.height || r.right <= edge + 0.5) continue;
          const reachable = !!e.closest("table") && getComputedStyle(document.documentElement).overflowX !== "hidden" && reach >= r.right + scrollX - 0.5;
          if (!reachable) sticking.push((e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + [...e.classList].join(".")) + " " + Math.round(r.right));
        }
        return { sticking: sticking.slice(0, 12), overflow: getComputedStyle(document.body).overflowX };
      })())`));
      assert.deepEqual(out.sticking, [], `${width} px`);
    } finally { await b.close(); }
  }
});

test("a text link opens the ordinary converter once and clears the fragment", { skip, timeout: 60000 }, async () => {
  const b = await open();
  try {
    const url = await b.run("location.href");
    async function visit(hash) {
      await b.send("Page.navigate", { url: "about:blank" });
      for (let i = 0; i < 80 && !await b.run("location.href==='about:blank'").catch(() => false); i++) await wait(40);
      await b.send("Page.navigate", { url: url + hash });
      for (let i = 0; i < 150 && !await b.run("document.readyState==='complete' && !!document.querySelector('#layoutList tr')").catch(() => false); i++) await wait(40);
    }
    const raw = "GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar";
    await visit("#text=" + encodeURIComponent(raw));
    assert.deepEqual(await b.run('[legacyInput.value, location.hash, layoutPick.value, output.textContent]'), [raw, "", "limon", "អក្សរបញ្ចូល (លីម៉ូន) ខ្ញុំចង់ទៅផ្សារ"]);
    const special = "  + # ? % & =\nខ្មែរ\n<img id=bad src=x>  ";
    await visit("#text=" + encodeURIComponent(special));
    assert.deepEqual(await b.run('[legacyInput.value, location.hash, !!document.getElementById("bad")]'), [special, "", false]);
    await visit("#text=%E0%A4");
    assert.deepEqual(await b.run('[legacyInput.value, location.hash]'), ["", ""]);
    assert.match(await b.run("document.getElementById('documentMessage').textContent"), /Paste the original/);
    await b.type("sample");
    assert.equal(await b.run("document.getElementById('documentMessage').textContent"), "");
    await visit("#text=" + "a".repeat(65537));
    assert.equal(await b.run("legacyInput.value"), "");
    assert.match(await b.run("document.getElementById('documentMessage').textContent"), /Paste the original/);
    await visit("#other=stays");
    assert.deepEqual(await b.run('[legacyInput.value, location.hash]'), ["", "#other=stays"]);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("the log keeps the warnings of the page, and is of what is saved", { skip, timeout: 120000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    await b.run("window.blobs = []; URL.createObjectURL = x => { blobs.push(x); return 'blob:x'; }; HTMLAnchorElement.prototype.click = function () {}");
    const log = async () => { await b.run("blobs.length = 0; saveBtn.click()"); await wait(300); return (await b.run("blobs[0].text()")).split("-".repeat(72))[1] || ""; };
    const utf8 = s => [...Buffer.from(s, "utf8")];
    // Text of two fonts: the verdict warns, and so does the log.
    const two = await b.run(`${typed(KHMER.country, "limon")} + "\\n" + ${typed(KHMER.family, "fk")}`);
    await b.run(drop([["two.txt", utf8(two)]])); await wait(600);
    assert.match(await b.run(verdict), /^Parts of this text read as/);
    assert.match(await log(), /Warnings\n- Parts of this text read as [^\n]+ and others as [^\n]+: it was likely typed with several fonts\.\n[^]*Several layouts in this text: unsure\./);
    // Cyrillic opened with the wrong encoding, converted by hand: the warning is kept, without the words of the text.
    await b.run(drop([["wrong.txt", utf8(Buffer.from("Привет, как у вас дела сегодня? Это простой русский текст.", "utf8").toString("latin1"))]])); await wait(400);
    if (await b.run("verdict.textContent.includes('wrong encoding')")) {
      await b.run("layoutPick.value = 'limon'; layoutPick.dispatchEvent(new Event('change'))"); await wait(400);
      const wrong = await log();
      assert.match(wrong, /- This text may have been opened with the wrong encoding\.\n/);
      assert.ok(!/[\u0400-\u04ff]/.test(wrong));
    }
    // A key typed and taken back is no edit.
    await b.run(drop([["one.txt", utf8(await b.run(typed(KHMER.country, "limon")))]])); await wait(400);
    await b.run("legacyInput.value += 'x'; legacyInput.dispatchEvent(new Event('input')); legacyInput.value = legacyInput.value.slice(0, -1); legacyInput.dispatchEvent(new Event('input'))"); await wait(500);
    assert.ok(!(await log()).includes("was edited"));
    await b.run("legacyInput.value += ' x'; legacyInput.dispatchEvent(new Event('input'))"); await wait(500);
    assert.ok((await log()).includes("- The text was edited on the page before it was saved."));
    // Two files dropped during a conversion are refused, and the text in hand cannot be saved before it is ready.
    await b.run(`(() => { const i = legacyInput; i.value = Array(400).fill(${typed(KHMER.country, "limon")}).join("\\n"); i.dispatchEvent(new Event("input")); })()`);
    assert.equal(await b.run(`(() => { const dt = new DataTransfer(); for (const n of ["a.txt", "b.txt"]) dt.items.add(new File(["x"], n)); dropZone.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true })); return saveBtn.disabled; })()`), true);
    // The layouts of a document hold still while it is made.
    await b.run("window.confirm = () => true");
    await b.run(drop([["lesson.docx", [...await fixtures.docx()]]])); await wait(500);
    assert.deepEqual(await b.run("(async () => { saveBtn.click(); const s = [...docFonts.querySelectorAll('select')], during = s.every(m => m.disabled); await new Promise(r => setTimeout(r, 600)); return [s.length > 0, during, s.some(m => m.disabled), saveBtn.disabled]; })()"), [true, true, false, false]);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("one gap around every separator; a file's format follows its name; the log's box shares the notes' line", { skip, timeout: 120000 }, async () => {
  const sibling = path.join(__dirname, "../../Khmeroman/index.html");
  // By the boxes: the top separator to the first frame, frame to frame, the last frame to the separators below, the height
  // of a title (the gap on both sides of its letters), and the last separator to the footer.
  const gaps = `(() => { const r = e => e.getBoundingClientRect(), px = (e, k) => parseFloat(getComputedStyle(e)[k]);
    const f = [...document.querySelectorAll(".workspace > *")].filter(e => e.offsetParent && e.offsetHeight > 5), s = document.querySelector(".folded-section"), t = s.querySelector("summary");
    return [r(f[0]).top - r(document.querySelector(".ledger-rule")).bottom, ...f.slice(1).map((e, i) => r(e).top - r(f[i]).bottom), r(document.querySelector(".folded-stack")).top - r(f.at(-1)).bottom, t.offsetHeight, px(document.querySelector(".app-shell"), "paddingBottom")].map(Math.round); })()`;
  // The checkbox of each site, ticked and not, at two widths and in both themes.
  const looks = `(async () => { const l = document.querySelector(".sys-check"), i = l.querySelector("input"), box = l.querySelector(".check-box"), out = [], was = i.checked;
    const take = (e, ks) => ks.map(k => getComputedStyle(e)[k]).join(" ");
    for (const on of [true, false]) { i.checked = on; await new Promise(r => setTimeout(r, 250));
      out.push([take(l, ["fontFamily", "fontSize", "lineHeight", "color", "columnGap"]), take(box, ["width", "height", "borderTopWidth", "borderTopColor", "borderTopLeftRadius", "backgroundColor"]), take(box.firstElementChild, ["width", "height", "color", "opacity"])]); }
    i.checked = was; return out; })()`;
  const everyLook = async b => { const out = [];
    for (const theme of ["light", "dark"]) for (const width of [980, 390]) {
      await b.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
      await b.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false }); await wait(200);
      out.push(await b.run(looks));
    }
    return out; };
  // The first frame with legacy text in it: its height, that of what stands under the text, and how the text is set.
  const typedIn = `(async () => { const i = document.querySelector("textarea.khmer-input"), g = getComputedStyle(i), h = e => e.getBoundingClientRect().height, foot = document.querySelector("#legacyNote, #dropCard");
    i.value = "GkSrbBa\u00a9\u00dal \u00aclIm:Un\u00a6 \u00b4cg;eTApSar"; i.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 900));
    const out = [h(document.querySelector(".input-card")), document.querySelector(".input-card").getBoundingClientRect().bottom - foot.getBoundingClientRect().bottom, g.fontFamily, g.fontSize, g.lineHeight, g.color];
    i.value = ""; i.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 400)); return out; })()`;
  let mine, frame;
  const b = await open({ width: 980, height: 900 });
  try {
    await wait(700);
    mine = await everyLook(b);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 980, height: 900, deviceScaleFactor: 1, mobile: false }); await wait(200);
    frame = await b.run(typedIn);
    assert.deepEqual(await b.run(gaps), [22, 22, 22, 59, 17]);
    const long = "0c92c25e-dc28-478d-8438-dcac1bb112b0_".repeat(4) + "en.pdf", bytes = [...require("./import-fixtures.js").pdf(fixtures.legacy("language", "limon"), { font: "ABCDEF+LimonS1" })];
    await b.run(drop([[long, bytes]])); await wait(500);
    const place = "(() => { const l = [...dropLead.getClientRects()], m = dropMeta.getBoundingClientRect(), c = r => (r.top + r.bottom) / 2, last = l.reduce((a, b) => c(b) > c(a) ? b : a); return [new Set(l.map(r => Math.round(r.top / 8))).size > 1, Math.abs(c(last) - c(m)) < 6 && m.left > last.right]; })()";
    assert.deepEqual(await b.run(place), [true, true]);
    const line = "(() => { const c = e => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; }; return [Math.abs(c(retryPassage) - c(logLine)) < 6, logLine.getBoundingClientRect().top >= retryPassage.getBoundingClientRect().bottom - 1]; })()";
    assert.deepEqual(await b.run(line), [true, false]);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 900, deviceScaleFactor: 1, mobile: false }); await wait(200);
    assert.deepEqual(await b.run(line), [false, true]);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
  if (!fs.existsSync(sibling)) return;
  const r = await open({ width: 980, height: 900, file: sibling });
  try { await wait(700); assert.deepEqual((await r.run(gaps)).filter((_, i, a) => i < 2 || i > a.length - 4), [22, 22, 22, 59, 17]); assert.deepEqual(mine, await everyLook(r));
    await r.send("Emulation.setDeviceMetricsOverride", { width: 980, height: 900, deviceScaleFactor: 1, mobile: false }); await wait(200);
    assert.deepEqual(frame, await r.run(typedIn)); } finally { await r.close(); }
});

test("edits to an opened file are never dropped unasked, and the browser itself keeps the page from sending anything", { skip, timeout: 120000 }, async () => {
  const b = await open({ width: 980, height: 900 });
  try {
    await wait(600);
    await b.run("window.asked = []; window.confirm = q => { asked.push(q); return false; }");
    const file = [["note.txt", [...Buffer.from(fixtures.legacy("language", "limon"), "utf8")]]], leave = "!dispatchEvent(new Event('beforeunload', { cancelable: true }))";
    await b.run(drop(file));
    assert.deepEqual(await b.run(`[dropLead.textContent, ${leave}]`), ["note.txt", false]);
    await b.run('legacyInput.value += " kg"; legacyInput.dispatchEvent(new Event("input"))'); await wait(900);
    await b.run("closeDocument.click()"); await b.run(drop(file));
    assert.deepEqual(await b.run(`[asked, legacyInput.value.endsWith(" kg"), dropLead.textContent, ${leave}]`), [Array(2).fill("Discard your edits to this text?"), true, "note.txt", true]);
    // Once saved, they are not asked about again.
    await b.run("HTMLAnchorElement.prototype.click = function () {}; saveBtn.click()");
    assert.equal(await b.run(leave), false);
    await b.run("closeDocument.click()"); assert.deepEqual(await b.run("[asked.length, legacyInput.value]"), [2, ""]);
    for (const send of ["fetch('https://example.com/?x')", "fetch('data:text/plain,x')"]) assert.equal(await b.run(`${send}.then(() => "sent", e => e.name)`), "TypeError", send);
    // A beacon, and a picture or a frame of another address, are refused too: the browser names the rule that each one breaks.
    const refused = make => b.run(`new Promise(r => { document.addEventListener("securitypolicyviolation", e => r(e.effectiveDirective), { once: true }); setTimeout(() => r("nothing"), 2000); ${make}; })`);
    assert.equal(await refused("navigator.sendBeacon('https://example.com/', 'x')"), "connect-src");
    assert.deepEqual(b.requests.filter(u => !/^(file|data|blob):/.test(u)), []);
    // The driver lists a refused picture as a request, so these two come after the check of the list.
    assert.equal(await refused("new Image().src = 'https://example.com/a.png?x'"), "img-src");
    assert.equal(await refused("document.body.append(Object.assign(document.createElement('iframe'), { src: 'https://example.com/?x' }))"), "frame-src");
  } finally { await b.close(); }
});
