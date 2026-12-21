(function () {
  "use strict";
  const K = window.Khmercode;
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n ? n[k] = v : n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const icon = (size, width, shapes) => {
    const t = document.createElement("template");
    t.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
    return t.content.firstChild;
  };
  // Khmeroman's icons.
  const ICONS = {
    done: () => icon(16, 2.25, '<polyline points="20 6 9 17 4 12"/>'),
    copy: () => icon(16, 1.75, '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    save: () => icon(16, 1.75, '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'),
    shield: () => icon(15, 1.75, '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>'),
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
  };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("khmercode." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("khmercode." + k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  const count = (n, one, many) => n.toLocaleString("en") + " " + (n === 1 ? one : many);
  const input = $("legacyInput"), pick = $("layoutPick"), output = $("output");
  const NAME = id => K.layouts.get(id).name;

  // ---- Theme, as in Khmeroman ----
  const root = document.documentElement;
  function showTheme(t) {
    root.setAttribute("data-theme", t);
    $("themeLabel").textContent = t === "dark" ? "Light" : "Dark";
    $("themeIcon").innerHTML = t === "dark" ? ICONS.sun : ICONS.moon;
  }
  showTheme(root.getAttribute("data-theme"));
  $("themeToggle").addEventListener("click", () => {
    const t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    store.set("theme", t);
    showTheme(t);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { if (!store.get("theme", null)) showTheme(e.matches ? "dark" : "light"); });

  // ---- Network: nothing ever leaves the page, so the label always says Offline; its tooltip says why ----
  function showNetwork() {
    $("network").replaceChildren(ICONS.shield(), "Offline");
    $("network").title = navigator.onLine === false ? "No network connection: nothing can leave this page" : "Nothing you type or open leaves this page";
  }
  showNetwork();
  for (const e of ["online", "offline"]) addEventListener(e, showNetwork);

  // ---- The menu of layouts ----
  // The layouts that could match come first, set apart from the rest by a line. A browser that draws no line in a menu
  // (it drops the <hr>) gets the likeliest alone, then two labeled groups.
  const SEPARATOR = (() => {
    const d = document.createElement("div");
    d.innerHTML = "<select><option>a</option><hr><option>b</option></select>";
    return !!d.querySelector("select hr");
  })();
  const ALL = [...K.layouts.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));
  let offered = null;
  function fillMenu(candidates, value) {
    const top = candidates.filter(id => K.layouts.has(id)), key = top.join(" ") + (value ? "" : " -");
    if (key !== offered) {
      offered = key;
      const option = id => el("option", { value: id, textContent: NAME(id) });
      const rest = ALL.filter(L => !top.includes(L.id)).map(L => option(L.id));
      const kids = value ? [] : [el("option", { value: "", textContent: "Choose a layout", disabled: true })];
      if (!top.length) kids.push(...rest);
      else if (SEPARATOR) kids.push(...top.map(option), document.createElement("hr"), ...rest);
      else {
        kids.push(option(top[0]));
        if (top.length > 1) kids.push(el("optgroup", { label: "Other candidates" }, ...top.slice(1).map(option)));
        kids.push(el("optgroup", { label: "Unlikely layouts" }, ...rest));
      }
      pick.replaceChildren(...kids);
    }
    pick.value = value || "";
  }

  // ---- The verdict, in words ----
  const ISSUES = "https://github.com/VulpesNexus/khmercode/issues";
  function sentence(v) {
    const b = id => el("i", { textContent: NAME(id) });
    switch (v.kind) {
      case "likely": return ["The font is very likely ", b(v.layout), " or one of its derivatives."];
      case "close": return ["The font appears to be ", b(v.layout), " or one of its derivatives. If the result looks only partly right, try ",
        ...(v.rivals.length === 1 ? [b(v.rivals[0]), ", whose layout is closely related."] : [b(v.rivals[0]), " and ", b(v.rivals[1]), ", whose layouts are closely related."])];
      case "draft": return ["The font may be ", b(v.layout), ", but its table is too weak to be sure."];
      case "short": return [v.reason === "short" ? "This text is too short to tell which layout it uses." : "Several layouts fit this text about equally well.",
        " Add more text from the same source, typed with one legacy font."];
      case "mixed": return ["Parts of this text read as ", b(v.layouts[0]), " and others as ", b(v.layouts[1]),
        ": it was likely typed with several fonts. Convert it one part at a time, choosing the layout of each."];
      case "unicode": return ["This text is already in Khmer Unicode: there is nothing to convert."];
      case "unknown": return ["This looks like Khmer typed with a legacy font, but no layout known here reads it. If you know the font, please ",
        el("a", { href: ISSUES, target: "_blank", rel: "noopener", textContent: "open an issue" }), " with a sample of the text and the font’s name."];
      case "not-khmer": return ["This does not look like Khmer typed with a legacy font. Such text shows as Latin letters mixed with signs, such as ",
        el("i", { textContent: "GkSrbBa©Úl" }), "."];
      default: return [];
    }
  }
  const plain = nodes => nodes.map(n => typeof n === "string" ? n : n.textContent).join("");

  // ---- Conversion, in parts, so that a long text never holds the page ----
  // Addresses are not legacy text, and are left as they are.
  const ADDRESS = /((?:\b(?:https?:\/\/|www\.)\S+)|(?:[^\s@]+@[^\s@]+\.[^\s@]+))/g;
  const PART = 40000, MARKS = 3000;
  // Parts of about PART characters, cut at the end of a line where there is one, otherwise at a space.
  function parts(text) {
    const out = [];
    for (let i = 0; i < text.length;) {
      let j = Math.min(text.length, i + PART);
      if (j < text.length) {
        const line = text.lastIndexOf("\n", j), space = text.lastIndexOf(" ", j);
        j = line > i ? line + 1 : space > i ? space + 1 : j;
      }
      out.push(text.slice(i, j));
      i = j;
    }
    return out;
  }
  // What the layout has no sign for stays as it was: a letter, or a sign outside ASCII, that no key of its table gives.
  const made = new Map();
  function producedBy(id) {
    if (!made.has(id)) made.set(id, new Set(Object.values(K.layouts.get(id).table).join("")));
    return made.get(id);
  }
  const leftOver = (c, signs) => /[A-Za-z]|[^\x00-\x7F]/.test(c) && !/[\s\u1780-\u17FF\u19E0-\u19FF\u200B-\u200D\u2060\uFEFF]/.test(c) && !signs.has(c);
  let job = 0, converted = "";
  async function convert(text, id) {
    const mine = ++job, signs = producedBy(id), frag = document.createDocumentFragment();
    const t0 = performance.now(), ps = parts(text), long = text.length > 200000;
    let out = "", left = 0, marks = 0;
    $("outputPanel").setAttribute("aria-busy", "true");
    if (long) { $("leftNote").hidden = false; $("leftNote").textContent = "Converting…"; }
    for (let k = 0; k < ps.length; k++) {
      if (k) { await new Promise(r => setTimeout(r)); if (mine !== job) return; }
      const pieces = ps[k].split(ADDRESS);
      for (let i = 0; i < pieces.length; i++) {
        const piece = i % 2 ? pieces[i] : K.toUnicode(pieces[i], id);
        out += piece;
        if (i % 2) { frag.append(piece); continue; }
        let from = 0;
        for (let c = 0; c < piece.length; c++) {
          if (!leftOver(piece[c], signs)) continue;
          left++;
          if (marks >= MARKS) continue;
          if (c > from) frag.append(piece.slice(from, c));
          frag.append(el("span", { className: "is-left", textContent: piece[c] }));
          marks++; from = c + 1;
        }
        if (from < piece.length) frag.append(piece.slice(from));
      }
    }
    if (mine !== job) return;
    converted = out;
    output.replaceChildren(frag);
    output.scrollTop = 0;
    $("leftNote").hidden = !left;
    $("leftNote").textContent = left ? `${count(left, "character", "characters")} ${left === 1 ? "was" : "were"} left as ${left === 1 ? "it was" : "they were"}, underlined with dots: the layout has no Khmer sign for ${left === 1 ? "it" : "them"}.` : "";
    $("outputPanel").removeAttribute("aria-busy");
    window.khmercodeLastConversion = { characters: text.length, ms: Math.round(performance.now() - t0), parts: ps.length, left };
  }

  // ---- Examples: one line each, typed with the converter in three layouts ----
  const EXAMPLES = [
    ["limon", "Limon", "ភាសាខ្មែរជាភាសាផ្លូវការនៃព្រះរាជាណាចក្រកម្ពុជា ហើយមនុស្សជាងដប់ប្រាំលាននាក់និយាយភាសានេះ។"],
    ["khek", "Khek", "ពេលព្រឹកម្ដាយរបស់ខ្ញុំទៅផ្សារដើម្បីទិញបន្លែ ត្រី និងសាច់សម្រាប់អាហារថ្ងៃត្រង់។"],
    ["fk", "FK", "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង ហើយផ្ដល់ត្រីដល់អ្នកភូមិ។"]
  ];
  function showEmpty(kind) {
    const box = $("outputEmpty");
    if (kind === "empty") {
      // Khmeroman's empty state: a sentence, then the examples on a row of their own.
      box.replaceChildren(el("p", { textContent: "Paste legacy text above or open a document to convert it, or try text typed in one of these:" }),
        el("div", { className: "example-row" },
          ...EXAMPLES.map(([id, name, khmer]) => {
            const b = el("button", { type: "button", className: "btn btn-sm", textContent: name });
            b.addEventListener("click", () => { closeDocument(false); input.value = K.toLegacy(khmer, id); replaced = true; update(); input.focus(); });
            return b;
          })));
    } else box.replaceChildren(el("p", { textContent: kind === "unicode" ? "Nothing to convert." : "Nothing converted. Choose a layout to convert the text anyway." }));
  }

  // ---- The page follows the text ----
  // A layout chosen by hand is kept while the menu offers it, which it does as long as the text is the same text: it is
  // dropped when the text is cleared, or replaced whole by a paste, a drop, an example, or a document.
  let chosen = "", replaced = false, verdict = null, timer = 0, spoken = "", speakTimer = 0;
  const CONVERTS = new Set(["likely", "close", "draft", "short", "mixed"]);
  input.addEventListener("beforeinput", e => {
    if (/^insertFrom|^insertReplacement/.test(e.inputType) && input.selectionStart === 0 && input.selectionEnd === input.value.length) replaced = true;
  });
  input.addEventListener("input", () => {
    $("clearBtn").hidden = !input.value;
    clearTimeout(timer);
    // A long text waits a little longer for the typing to stop.
    timer = setTimeout(update, input.value.length > 50000 ? 400 : 150);
  });
  function update() {
    clearTimeout(timer);
    const text = input.value;
    $("clearBtn").hidden = !text;
    if (replaced || !text.trim()) chosen = "";
    replaced = false;
    verdict = K.verdict(text);
    render();
  }
  function render() {
    const v = verdict, words = sentence(v);
    $("verdict").hidden = !words.length;
    $("verdict").replaceChildren(...words);
    $("layoutBar").hidden = v.kind === "empty";
    const value = chosen || (CONVERTS.has(v.kind) ? v.layout : "");
    fillMenu(v.candidates, value);
    $("outputRow").hidden = !value;
    $("outputEmpty").hidden = !!value;
    if (value) convert(input.value, value);
    else { job++; converted = ""; output.replaceChildren(); $("leftNote").hidden = true; showEmpty(v.kind); }
    // Spoken once the typing stops, and only when what is said changes.
    clearTimeout(speakTimer);
    const say = plain(words);
    speakTimer = setTimeout(() => { if (say !== spoken) $("verdictLive").textContent = spoken = say; }, 900);
  }
  pick.addEventListener("change", () => { chosen = pick.value; render(); });
  $("clearBtn").addEventListener("click", () => { closeDocument(false); input.value = ""; update(); input.focus(); });

  // ---- Copy and save ----
  async function copyText(button) {
    let ok = true;
    try { await navigator.clipboard.writeText(converted); }
    catch {
      const t = el("textarea", { value: converted });
      document.body.append(t); t.select();
      ok = document.execCommand("copy");
      t.remove();
    }
    button.replaceChildren(ok ? ICONS.done() : ICONS.copy());
    button.classList.toggle("copied", ok);
    button.title = ok ? "Copied" : "The browser refused to copy";
    $("status").textContent = ok ? "Khmer text copied." : "The browser refused to copy. Select the text and copy it by hand.";
    setTimeout(() => { button.classList.remove("copied"); button.replaceChildren(ICONS.copy()); button.title = "Copy"; }, 1400);
  }
  $("copyBtn").append(ICONS.copy());
  $("copyBtn").addEventListener("click", () => copyText($("copyBtn")));
  $("saveBtn").append(ICONS.save());
  $("saveBtn").addEventListener("click", () => {
    if (!doc) return;
    const name = doc.name.replace(/\.[^.]*$/, "") + " (Unicode).txt";
    // With a byte order mark, so that older Windows programs read it as UTF-8.
    const a = el("a", { href: URL.createObjectURL(new Blob(["\uFEFF" + converted], { type: "text/plain;charset=utf-8" })), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $("status").textContent = `Saved as ${name}.`;
  });

  // ---- Documents ----
  const LIMIT = 10 * 1024 * 1024;
  const zone = $("dropZone"), files = $("fileInput");
  let doc = null;
  const message = text => { $("documentMessage").textContent = text; };
  const size = n => n >= 1024 * 1024 ? (n / 1024 / 1024).toLocaleString("en", { maximumFractionDigits: 1 }) + " MB" : Math.ceil(n / 1024).toLocaleString("en") + " KB";
  // Formats that are not plain text, by their first bytes, or by their name where the bytes say nothing.
  const starts = (b, ...xs) => xs.every((x, i) => b[i] === x);
  function format(b, name) {
    const ext = (name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || "";
    const BY_NAME = { docx: "a Word document", doc: "a Word document", odt: "an OpenDocument text", rtf: "a Rich Text document", pdf: "a PDF", xlsx: "a spreadsheet", xls: "a spreadsheet", ods: "a spreadsheet", pptx: "a presentation", epub: "an e-book", htm: "a web page", html: "a web page" };
    if (starts(b, 0x25, 0x50, 0x44, 0x46)) return "a PDF";
    if (starts(b, 0x50, 0x4B, 0x03, 0x04)) return BY_NAME[ext] || "a ZIP archive";
    if (starts(b, 0xD0, 0xCF, 0x11, 0xE0)) return BY_NAME[ext] || "an Office document";
    if (starts(b, 0x7B, 0x5C, 0x72, 0x74, 0x66)) return "a Rich Text document";
    if (starts(b, 0x89, 0x50, 0x4E, 0x47) || starts(b, 0xFF, 0xD8, 0xFF) || starts(b, 0x47, 0x49, 0x46, 0x38) || starts(b, 0x52, 0x49, 0x46, 0x46) && starts(b.subarray(8), 0x57, 0x45, 0x42, 0x50)) return "an image";
    return BY_NAME[ext] || null;
  }
  // UTF-8 or UTF-16 by their marks; UTF-8 where the bytes are UTF-8; otherwise Windows-1252, the code page legacy Khmer
  // text was saved in on Windows, and given by its bytes when it was made on a Macintosh. Null when it is no text.
  function decode(b) {
    let text, encoding;
    if (starts(b, 0xEF, 0xBB, 0xBF)) [text, encoding] = [new TextDecoder("utf-8").decode(b.subarray(3)), "UTF-8"];
    else if (starts(b, 0xFF, 0xFE)) [text, encoding] = [new TextDecoder("utf-16le").decode(b.subarray(2)), "UTF-16"];
    else if (starts(b, 0xFE, 0xFF)) [text, encoding] = [new TextDecoder("utf-16be").decode(b.subarray(2)), "UTF-16"];
    else {
      let even = 0, odd = 0;
      for (let i = 0; i < b.length; i++) if (!b[i]) i % 2 ? odd++ : even++;
      // UTF-16 without its mark: a zero in every other byte, as Latin letters are.
      if (odd > b.length * 0.3 && even < b.length * 0.02) [text, encoding] = [new TextDecoder("utf-16le").decode(b), "UTF-16"];
      else if (even > b.length * 0.3 && odd < b.length * 0.02) [text, encoding] = [new TextDecoder("utf-16be").decode(b), "UTF-16"];
      else if (even + odd) return null;
      else {
        try { [text, encoding] = [new TextDecoder("utf-8", { fatal: true }).decode(b), "UTF-8"]; }
        catch { [text, encoding] = [new TextDecoder("windows-1252").decode(b), "Windows-1252"]; }
      }
    }
    // Text has few control characters besides tabs and line ends.
    const controls = (text.match(/[\x00-\x08\x0B\x0E-\x1F\x7F]/g) || []).length;
    return controls > Math.max(2, text.length * 0.005) ? null : { text, encoding };
  }
  function showDocument() {
    if (doc) $("dropLead").textContent = doc.name;
    else $("dropLead").replaceChildren(el("span", { className: "drop-point", textContent: "Drop a document here, or click to choose one" }), el("span", { className: "drop-tap", textContent: "Tap to choose a document" }));
    if (doc) $("dropFormats").replaceChildren(`${count(doc.characters, "character", "characters")}, read as ${doc.encoding}. `,
      el("span", { className: "drop-point", textContent: "Drop or click to open another." }), el("span", { className: "drop-tap", textContent: "Tap to open another." }));
    else $("dropFormats").replaceChildren("Plain text (.txt), in ", el("span", { className: "solid", textContent: "UTF-8" }), " or a Windows ", el("span", { className: "solid", textContent: "code page" }));
    $("closeDocument").hidden = $("saveBtn").hidden = !doc;
  }
  function closeDocument(clear = true) {
    if (!doc) return;
    doc = null; showDocument(); message("");
    if (clear) { input.value = ""; update(); }
  }
  async function open(list) {
    message("");
    if (!list || !list.length) return;
    if (list.length > 1) return message("Drop one document at a time.");
    const file = list[0], name = file.name || "The file";
    if (file.size > LIMIT) return message(`${name} is too large (${size(file.size)}). The page reads documents of up to 10 MB.`);
    let bytes;
    try { bytes = new Uint8Array(await file.arrayBuffer()); }
    catch { return message(`${name} could not be read. It may have been moved or deleted, or another program may be holding it.`); }
    if (!bytes.length) return message(`${name} is empty.`);
    const kind = format(bytes, name);
    if (kind) return message(`${name} is ${kind}, which this page does not read. Save its text as plain text (.txt), then open that file.`);
    const read = decode(bytes);
    if (!read) return message(`${name} does not look like a text file. Open a plain text (.txt) file.`);
    if (!read.text.trim()) return message(`${name} holds only spaces and line breaks.`);
    doc = { name, encoding: read.encoding, characters: read.text.length };
    input.value = read.text; replaced = true;
    showDocument();
    update();
    $("status").textContent = `${name} opened.`;
  }
  zone.addEventListener("click", () => files.click());
  files.addEventListener("change", () => { open(files.files); files.value = ""; });
  $("closeDocument").addEventListener("click", () => { closeDocument(); zone.focus(); });
  // A file dropped anywhere on the page is opened as a document, never by the browser in place of the page.
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragover", e => { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
  addEventListener("drop", e => { if (hasFiles(e)) { e.preventDefault(); zone.classList.remove("is-over"); open(e.dataTransfer.files); } });
  // The frame lights up as soon as a file is brought over the page, to show where it goes.
  addEventListener("dragenter", e => { if (hasFiles(e)) zone.classList.add("is-over"); });
  addEventListener("dragleave", e => { if (!e.relatedTarget) zone.classList.remove("is-over"); });

  // ---- Layouts ----
  // What a layout rests on, from what its list of fonts says. A draft rests on one kind of evidence; which one is
  // kept here, and tests/site.test.js checks it against data/layouts.json.
  const DRAFTS = { angkorian: "the catalog’s tables", jayavarman: "the drawings of its font", mornmon: "the catalog’s tables" };
  function restsOn(L) {
    const fonts = L.fonts, all = mark => fonts.length && fonts.every(f => f.endsWith(`(${mark})`)), some = mark => fonts.some(f => f.endsWith(`(${mark})`));
    if (L.draft) return `A draft: ${DRAFTS[L.id] || "one kind of evidence"}`;
    let what = all("pictures only") ? (fonts.length === 1 ? "Pictures of its font" : "Pictures of its fonts")
      : all("known from a PDF") ? "Fonts embedded in PDFs"
      : some("pictures only") || some("known from a PDF") ? "Its fonts, some known only from PDFs or pictures"
      : fonts.length === 1 ? "The drawings of its font" : "The drawings of its fonts";
    if (REKEYED[L.id]) return `The table of ${NAME(REKEYED[L.id])}, keyed by the characters such a PDF gives`;
    if (L.parent) what += `; a variant of ${NAME(L.parent)}`;
    else if (L.family !== L.id && K.layouts.has(L.family)) what += `; in the family of ${NAME(L.family)}`;
    return what;
  }
  // A layout that is another's table keyed otherwise, not a layout of fonts of its own.
  const REKEYED = { "khek-mac": "khek" };
  $("layoutList").append(...ALL.map(L => el("tr", {}, el("td", { textContent: L.name }), el("td", { className: "num", textContent: L.fonts.length.toLocaleString("en") }), el("td", { textContent: restsOn(L) }))));

  showDocument();
  update();
})();
