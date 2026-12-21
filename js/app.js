(function () {
  "use strict";
  const K = window.Khmercode, Docs = window.KhmercodeDocuments, Latin = window.KhmercodeLatin;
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
  // "first" is an option standing before the layouts: "Choose a layout" (not to be chosen), or "Leave as it is".
  function options(candidates, first) {
    const top = candidates.filter(id => K.layouts.has(id));
    const option = id => el("option", { value: id, textContent: NAME(id) });
    const rest = ALL.filter(L => !top.includes(L.id)).map(L => option(L.id));
    const kids = first ? [first] : [];
    if (!top.length) kids.push(...rest);
    else if (SEPARATOR) kids.push(...top.map(option), document.createElement("hr"), ...rest);
    else {
      kids.push(option(top[0]));
      if (top.length > 1) kids.push(el("optgroup", { label: "Other candidates" }, ...top.slice(1).map(option)));
      kids.push(el("optgroup", { label: "Unlikely layouts" }, ...rest));
    }
    return kids;
  }
  let offered = null;
  function fillMenu(candidates, value) {
    const key = candidates.join(" ") + (value ? "" : " -");
    if (key !== offered) {
      offered = key;
      pick.replaceChildren(...options(candidates, value ? null : el("option", { value: "", textContent: "Choose a layout", disabled: true })));
    }
    pick.value = value || "";
  }

  // ---- The verdict, in words ----
  const ISSUES = "https://github.com/VulpesNexus/khmercode/issues";
  // A name in italics. Before a tall upright sign, a colon or a full stop among them, it takes the small margin of
  // Khmeroman's .lean rule, so that its slant does not run into the sign.
  const italic = (text, upright) => el("i", { className: upright ? "lean" : "", textContent: text });
  const b = (id, upright) => italic(NAME(id), upright);
  function sentence(v) {
    const n = v.rivals.length;
    const start = v.from > 0 ? [`The legacy text starts after the first ${count(v.from, "character", "characters")}. `] : [];
    switch (v.kind) {
      case "likely": return [...start, "The font is very likely ", b(v.layout), " or one of its derivatives."];
      case "close": return [...start, "The font appears to be ", b(v.layout), " or one of its derivatives. If the result looks only partly right, ",
        ...(n === 0 ? ["try the candidates in the menu below."] : n === 1 ? ["choose ", b(v.rivals[0]), " in the menu below; its layout is closely related."]
          : n === 2 ? ["choose ", b(v.rivals[0]), " or ", b(v.rivals[1]), " in the menu below; their layouts are closely related."]
          : [`try one of the ${n} other candidate layouts in the menu below.`])];
      case "draft": return [...start, "The font may be ", b(v.layout), ", but its table is too weak to be sure."];
      case "short": return [...start, v.reason === "short" ? "This text is too short to tell which layout it uses." : "Several layouts fit this text about equally well.",
        " Add more text from the same source, typed with one legacy font."];
      case "mixed": return [...start, "Parts of this text read as ", b(v.layouts[0]), " and others as ", b(v.layouts[1], true),
        ": it was likely typed with several fonts. Pasted text carries no font names, so paste it one part at a time, or open the document itself, which keeps its fonts and is converted font by font."];
      case "unicode": return ["This text is already in Khmer Unicode: there is nothing to convert."];
      case "unknown": return [...start, "This looks like Khmer typed with a legacy font, but no layout known here reads it. If you know the font, please ",
        el("a", { href: ISSUES, target: "_blank", rel: "noopener", textContent: "open an issue" }), " with a sample of the text and the font’s name."];
      case "not-khmer": return ["This does not look like Khmer typed with a legacy font. Such text shows as Latin letters mixed with signs, such as ",
        italic("GkSrbBa©Úl", true), "."];
      case "sampled": return ["The sampled text does not appear to contain legacy text. Extend the analysis to the whole document? It may take some time on a large document. ",
        Object.assign(el("button", { type: "button", className: "btn btn-sm", id: "extendBtn", textContent: "Extend the analysis" }), { onclick: () => extend() })];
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
  // What the layout has no sign for stays as it was, and is counted: any character but a space, Khmer, or a sign the
  // table gives (an apostrophe a layout has no key for, too).
  const made = new Map();
  function producedBy(id) {
    if (!made.has(id)) made.set(id, new Set(Object.values(K.layouts.get(id).table).join("")));
    return made.get(id);
  }
  const leftOver = (c, signs) => !/[\s\u1780-\u17FF\u19E0-\u19FF\u200B-\u200D\u2060\uFEFF]/.test(c) && !signs.has(c);
  // Khmer Unicode among legacy text (a quotation pasted into it) is left as it is: a run of Khmer letters, with the
  // spaces between them.
  const UNICODE_RUN = /([\u1780-\u17FF\u19E0-\u19FF](?:[\u1780-\u17FF\u19E0-\u19FF\u200B-\u200D]|\s+(?=[\u1780-\u17FF\u19E0-\u19FF]))*)/;
  let job = 0, converted = "", keepLatin = true;
  const SHOWN = 200000;
  // The text cut where it is left in Latin letters: [text, true] for a passage left so.
  function latinCuts(text, id) {
    if (!keepLatin) return [[text, false]];
    const out = [];
    let at = 0;
    for (const [s, e] of Latin.passages(K, text, id)) { if (s > at) out.push([text.slice(at, s), false]); out.push([text.slice(s, e), true]); at = e; }
    if (at < text.length || !out.length) out.push([text.slice(at), false]);
    return out;
  }
  // While a conversion or a document is in hand, nothing can be copied or saved: what would be is not ready.
  function busy(on, what) {
    $("copyBtn").disabled = $("saveBtn").disabled = on;
    if (on) $("outputPanel").setAttribute("aria-busy", "true"); else $("outputPanel").removeAttribute("aria-busy");
    if (on && what) { $("leftNote").hidden = false; $("leftNote").textContent = what; }
  }
  async function convert(text, id) {
    const mine = ++job, signs = producedBy(id), frag = document.createDocumentFragment();
    const t0 = performance.now();
    let out = "", left = 0, marks = 0, latin = 0, shown = 0;
    // Only the beginning of a very long result is shown: laying out ten million characters held the page for 2.4 s
    // (2026-12-21). Copy and Save give the whole text.
    const show = (node, length) => {
      if (shown >= SHOWN) return;
      if (typeof node === "string" && shown + node.length > SHOWN) node = node.slice(0, SHOWN - shown);
      frag.append(node); shown += typeof node === "string" ? node.length : length;
    };
    const report = { lostBytes: 0, controls: 0, loneSigns: 0, invalidClusters: 0, doubledKeys: 0, twins: new Set() };
    busy(true, text.length > 200000 ? "Converting…" : "");
    const ps = parts(text);
    for (let k = 0; k < ps.length; k++) {
      if (k) { await new Promise(r => setTimeout(r)); if (mine !== job) return; }
      for (const [cut, kept] of latinCuts(ps[k], id)) {
        if (kept) { latin++; out += cut; show(el("span", { className: "is-latin", textContent: cut }), cut.length); continue; }
        const pieces = cut.split(ADDRESS);
        for (let i = 0; i < pieces.length; i++) {
          if (i % 2) { out += pieces[i]; show(pieces[i]); continue; }
          const runs = pieces[i].split(UNICODE_RUN);
          for (let u = 0; u < runs.length; u++) {
            if (u % 2) { out += runs[u]; show(runs[u]); continue; }
            const rep = {}, piece = K.toUnicode(runs[u], id, rep);
            for (const k of ["lostBytes", "controls", "loneSigns", "invalidClusters", "doubledKeys"]) report[k] += rep[k] || 0;
            if (rep.macTwin) report.twins.add(rep.macTwin);
            out += piece;
            let from = 0;
            for (let c = 0; c < piece.length; c++) {
              if (!leftOver(piece[c], signs)) continue;
              left++;
              if (marks >= MARKS) continue;
              if (c > from) show(piece.slice(from, c));
              show(el("span", { className: "is-left", textContent: piece[c] }), 1);
              marks++; from = c + 1;
            }
            if (from < piece.length) show(piece.slice(from));
          }
        }
      }
    }
    if (mine !== job) return;
    converted = out;
    output.replaceChildren(frag);
    output.scrollTop = 0;
    showNotes(left, latin, report, out.length > shown ? out.length : 0);
    busy(false);
    window.khmercodeLastConversion = { characters: text.length, ms: Math.round(performance.now() - t0), parts: ps.length, left, latin };
  }

  // What was left as it was, under the frame: characters no sign is known for, and passages left in Latin letters,
  // which a button converts too.
  // What the converter says of the text, where it is not nothing: one sentence each, worded by its number.
  const REPORT = {
    lostBytes: n => `${count(n, "character was", "characters were")} lost in copying and ${n === 1 ? "shows" : "show"} as �: the ${n === 1 ? "sign it stood for is" : "signs they stood for are"} gone.`,
    controls: n => `${count(n, "control character was", "control characters were")} found: the codes of the text were lost on the way, as when it is copied out of some PDFs.`,
    loneSigns: n => `${count(n, "sign stands", "signs stand")} with no letter before ${n === 1 ? "it" : "them"}: a word may have been cut by a space or a line break.`,
    invalidClusters: n => `${count(n, "cluster holds", "clusters hold")} two vowels on one letter, or three subscripts, and ${n === 1 ? "is" : "are"} kept as typed.`,
    doubledKeys: n => `${count(n, "key was", "keys were")} typed twice in a row and read once.`
  };
  function showNotes(left, latin, report, cut = 0) {
    const lines = [];
    if (cut) lines.push(el("span", { textContent: `The first ${SHOWN.toLocaleString("en-US")} characters are shown; Copy and Save give all ${cut.toLocaleString("en-US")}.` }));
    if (report) {
      for (const [k, say] of Object.entries(REPORT)) if (report[k]) lines.push(el("span", { textContent: say(report[k]) }));
      for (const id of report.twins) lines.push(el("span", {}, "The text holds characters only a Macintosh gives: it was read with ", italic(NAME(id)), "."));
    }
    if (left) lines.push(el("span", { textContent: `${count(left, "character", "characters")} ${left === 1 ? "was" : "were"} left as ${left === 1 ? "it was" : "they were"}, underlined with dots: the layout has no Khmer sign for ${left === 1 ? "it" : "them"}.` }));
    if (latin) lines.push(el("span", { textContent: `${count(latin, "passage was", "passages were")} left in Latin letters, underlined with dots: ${latin === 1 ? "it reads" : "they read"} as ordinary Latin writing and not as Khmer.` }),
      Object.assign(el("button", { type: "button", className: "btn btn-sm", id: "convertLatin", textContent: latin === 1 ? "Convert it too" : "Convert them too" }), { onclick: () => { keepLatin = false; render(); } }));
    $("leftNote").hidden = !lines.length;
    $("leftNote").replaceChildren(...lines.flatMap((l, i) => i ? [" ", l] : [l]));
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
            const b = el("button", { type: "button", className: "btn btn-sm btn-ghost", textContent: name });
            b.addEventListener("click", () => { closeDocument(false); input.value = K.toLegacy(khmer, id); replaced = true; update(); input.focus(); });
            return b;
          })));
    } else box.replaceChildren(el("p", { textContent: kind === "unicode" ? "Nothing to convert." : "Nothing converted. Choose a layout to convert the text anyway." }));
  }

  // ---- The page follows the text ----
  // A layout chosen by hand is kept while the menu offers it, which it does as long as the text is the same text: it is
  // dropped when the text is cleared, or replaced whole by a paste, a drop, an example, or a document.
  let chosen = "", replaced = false, verdict = null, timer = 0, spoken = "", speakTimer = 0, whole = false;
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
  // "Extend the analysis": the whole text is looked through, a slice at a time, the page free in between; then the
  // passage found is judged as the verdict judges one.
  async function extend() {
    const text = input.value, mine = ++job, W = 400, S = 200;
    busy(true, "Reading the whole text…");
    let at = -1;
    for (let p = 0; p < text.length && at < 0; p += S) {
      if (K.looksLegacy(text.slice(p, p + W))) at = p;
      if (p % (S * 2000) === 0) { await new Promise(r => setTimeout(r)); if (mine !== job) return; }
    }
    busy(false);
    whole = true;
    // Nothing found: the verdict of the beginning, which says what the text is instead.
    verdict = at < 0 ? K.verdict(text.slice(0, 4000)) : K.verdict(text.slice(at));
    if (at >= 0) verdict.from = at + (verdict.from || 0);
    render();
  }
  function update() {
    clearTimeout(timer);
    const text = input.value;
    $("clearBtn").hidden = !text;
    // A new text is judged anew: by its sample, its Latin passages kept, its layout not chosen.
    if (replaced || !text.trim()) { chosen = ""; whole = false; keepLatin = true; }
    replaced = false;
    // Latin passages near the start are set aside before the layout is judged (docs/FINDINGS.md, Latin among legacy
    // text); a text of more than 200,000 characters is judged as it is.
    verdict = keepLatin && text.length <= 200000 ? Latin.verdict(K, text) : K.verdict(text);
    render();
  }
  function render() {
    if (docMode()) return renderDocument();
    $("docSummary").hidden = true;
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
  // Typing in the text frame leaves a document that was open: the frame then holds text of its own.
  input.addEventListener("input", () => { if (docMode()) closeDocument(false); }, true);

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
  const MIME = { docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", odt: "application/vnd.oasis.opendocument.text", rtf: "application/rtf" };
  function download(data, name, type) {
    const a = el("a", { href: URL.createObjectURL(new Blob([data], { type })), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $("status").textContent = `Saved as ${name}.`;
  }
  $("saveBtn").addEventListener("click", async () => {
    if (!doc) return;
    if (docMode()) {
      try { download(await doc.structured.write(), doc.structured.outputName, MIME[doc.structured.format]); }
      catch { $("status").textContent = "The document could not be written."; message(`${doc.name} could not be written back. Nothing was saved.`); }
      return;
    }
    // A text document: the Khmer, with a byte order mark, so that older Windows programs read it as UTF-8.
    download("\uFEFF" + converted, doc.name.replace(/(\.[^.]+)?$/, "-unicode.txt"), "text/plain;charset=utf-8");
  });

  // ---- Documents ----
  // Text goes into the frame, so it is held to 10 MB; a document is read in the page alone.
  const LIMIT = 10 * 1024 * 1024, DOC_LIMIT = 50 * 1024 * 1024;
  const docMode = () => !!(doc && doc.structured);
  const zone = $("dropZone"), files = $("fileInput");
  let doc = null;
  // A message about a document, its name and the file names in it set in italics, as the page sets file names.
  let naming = "";
  function message(text) {
    const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(${naming ? esc(naming) + "|" : ""}\\.(?:docx|doc|odt|txt)\\b)`, "g");
    const parts = text ? text.split(re) : [];
    $("documentMessage").replaceChildren(...parts.map((t, i) => i % 2 ? italic(t, /^[:)!?”’"']/.test(parts[i + 1] || "")) : t).filter(t => t !== ""));
  }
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
  const FORMAT = { docx: "A Word document", odt: "An OpenDocument text", rtf: "An RTF document" };
  function formats() {
    return [el("span", { className: "long" }, "Word (", italic(".docx", true), "), OpenDocument (", italic(".odt", true), "), RTF, or plain text (", italic(".txt", true), ")."),
      el("span", { className: "short" }, italic(".docx"), ", ", italic(".odt"), ", RTF, or ", italic(".txt"), ".")];
  }
  function showDocument() {
    if (doc) $("dropLead").replaceChildren(italic(doc.name));
    else $("dropLead").replaceChildren(el("span", { className: "drop-point", textContent: "Drop a document here, or click to choose one." }), el("span", { className: "drop-tap", textContent: "Tap to choose a document." }));
    const what = !doc ? null : docMode() ? `${FORMAT[doc.structured.format]}, ${count(doc.structured.fonts.length, "font", "fonts")}. ` : `${count(doc.characters, "character", "characters")}, read as ${doc.encoding}. `;
    if (doc) $("dropFormats").replaceChildren(what, el("span", { className: "drop-point", textContent: "Drop or click to open another." }), el("span", { className: "drop-tap", textContent: "Tap to open another." }));
    else $("dropFormats").replaceChildren(...formats());
    $("closeDocument").hidden = $("saveBtn").hidden = !doc;
  }
  function closeDocument(clear = true) {
    if (!doc) return;
    const was = docMode();
    doc = null; showDocument(); message("");
    if (clear || was) { if (clear) input.value = ""; update(); }
  }
  async function open(list) {
    message("");
    if (!list || !list.length) return;
    if (list.length > 1) return message("Drop one document at a time.");
    const file = list[0], name = file.name || "The file";
    naming = file.name || "";
    if (file.size > DOC_LIMIT) return message(`${name} is too large (${size(file.size)}). The page reads documents of up to 50 MB, and text files of up to 10 MB.`);
    let bytes;
    try { bytes = new Uint8Array(await file.arrayBuffer()); }
    catch { return message(`${name} could not be read. It may have been moved or deleted, or another program may be holding it.`); }
    if (!bytes.length) return message(`${name} is empty.`);
    const kind = Docs.kindOf(bytes, name);
    if (kind === "doc") return message(`${name}: .doc files are not read yet; save it as .docx and open that.`);
    if (kind === "password") return message(`${name} is protected by a password. Remove the password in the program that made it, save it, and open the copy here.`);
    if (kind === "docx" || kind === "odt" || kind === "rtf") return openDocument(bytes, name);
    const other = kind === "pdf" ? "a PDF" : kind === "zip" ? "a ZIP archive" : format(bytes, name);
    if (other) return message(`${name} is ${other}, which this page does not read. It reads Word (.docx), OpenDocument (.odt), RTF, and plain text (.txt) files.`);
    if (file.size > LIMIT) return message(`${name} is too large (${size(file.size)}). The page reads text files of up to 10 MB.`);
    const read = decode(bytes);
    if (!read) return message(`${name} does not look like a text file. Open a plain text (.txt) file.`);
    if (!read.text.trim()) return message(`${name} holds only spaces and line breaks.`);
    doc = { name, encoding: read.encoding, characters: read.text.length };
    input.value = read.text; replaced = true;
    showDocument();
    update();
    $("status").textContent = `${name} opened.`;
  }
  // A Word, OpenDocument, or RTF document: its fonts, each with the layout chosen for it, then the Khmer of the whole.
  async function openDocument(bytes, name) {
    let d;
    busy(true); message("Reading the document…");
    try { d = await Docs.open(K, bytes, name, decode); }
    catch (e) {
      const kind = e && e.kind;
      busy(false);
      return message(kind === "password" ? `${name} is protected by a password. Remove the password in the program that made it, save it, and open the copy here.`
        : `${name} could not be read: the file is damaged, or is not what its name says.`);
    }
    busy(false); message("");
    if (!d.fonts.some(f => f.layout)) {
      const seen = d.fonts.map(f => f.name).filter(Boolean);
      return message(`No legacy text was found in ${name}.` + (seen.length ? ` ${seen.length === 1 ? "Font" : "Fonts"} seen: ${seen.length === 1 ? seen[0] : seen.slice(0, -1).join(", ") + (seen.length > 2 ? "," : "") + " and " + seen.at(-1)}.` : ""));
    }
    doc = { name, structured: d };
    input.value = ""; $("clearBtn").hidden = true; chosen = "";
    showDocument();
    summaryFor = null;
    render();
  }
  // How sure the layout of a font is, in a few words.
  function sureness(f) {
    if (f.byHand) return f.layout ? "Chosen by hand." : "Left as it is, by hand.";
    const d = f.decision;
    return {
      named: "Named by the font.", candidates: "Its name stands for several layouts; its text chose this one.", likely: "Very likely, by its text.",
      close: "Likely, by its text; look-alikes are in the menu.", draft: "A draft’s table: unsure.", mixed: "Several layouts in this font: unsure.",
      short: d.reason === "short" ? "Too little text to be sure." : "Several layouts fit about equally well.",
      unicode: "Already Unicode: left as it is.", "not-khmer": "Not legacy text: left as it is.", empty: "No text.", unknown: "No known layout: left as it is."
    }[d.kind] || "Left as it is.";
  }
  let summaryFor = null;
  async function renderDocument() {
    const d = doc.structured, used = d.fonts.filter(f => f.layout).length;
    $("verdict").hidden = $("layoutBar").hidden = true;
    $("docSummary").hidden = false;
    if (summaryFor !== d) {
      summaryFor = d;
      $("docFonts").replaceChildren(...d.fonts.map(f => {
        const menu = el("select", { className: "legacy-select layout-select", "aria-label": `Layout of ${f.name || "the text with no font named"}` });
        menu.replaceChildren(...options(f.decision.candidates || [], el("option", { value: "", textContent: "Leave as it is" })));
        menu.value = f.layout || "";
        const sure = el("td", { className: "font-sure", textContent: sureness(f) });
        menu.addEventListener("change", () => { f.layout = menu.value || null; f.byHand = true; sure.textContent = sureness(f); renderDocument(); });
        return el("tr", {}, el("td", { className: "font-name" }, f.name ? f.name : el("i", { textContent: "No font named" })), el("td", { className: "num", textContent: count(f.chars, "character", "characters") }), el("td", {}, menu), sure);
      }));
    }
    $("docLine").replaceChildren(`${count(d.fonts.length, "font", "fonts")}, ${count(used, "converted", "converted")}. Converted text is set in `, italic("Khmer OS Battambang", true),
      ": a computer without that font shows the text in another Khmer font, or as boxes where it has none.");
    // The Khmer of the whole document, a few hundred runs at a time; nothing can be copied or saved before it is ready,
    // and what is saved is this document's.
    const mine = ++job;
    busy(true, d.pieces.length > 2000 ? "Converting the document…" : "");
    const text = await d.convertAsync();
    if (mine !== job || !doc || doc.structured !== d) return;
    busy(false);
    converted = text;
    $("outputRow").hidden = false; $("outputEmpty").hidden = true;
    output.textContent = text.length > 200000 ? text.slice(0, 200000) + "…" : text;
    output.scrollTop = 0;
    $("leftNote").hidden = !d.moved;
    $("leftNote").textContent = d.moved ? `${count(d.moved, "cluster was", "clusters were")} typed across two runs of the document, and ${d.moved === 1 ? "was" : "were"} put whole into one of them.` : "";
    clearTimeout(speakTimer);
    const say = plain([...$("docLine").childNodes]);
    speakTimer = setTimeout(() => { if (say !== spoken) $("verdictLive").textContent = spoken = say; }, 900);
  }
  zone.addEventListener("click", () => files.click());
  files.addEventListener("change", () => { open(files.files); files.value = ""; });
  $("closeDocument").addEventListener("click", () => { closeDocument(); zone.focus(); });
  // A file dropped anywhere on the page is opened as a document, never by the browser in place of the page.
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragover", e => { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
  addEventListener("drop", e => {
    if (!hasFiles(e)) return;
    e.preventDefault(); zone.classList.remove("is-over");
    // A folder comes as a file that cannot be read: the item says what it is.
    const items = [...(e.dataTransfer.items || [])], folder = items.find(i => i.webkitGetAsEntry && i.webkitGetAsEntry()?.isDirectory);
    if (folder) { naming = folder.getAsFile()?.name || ""; return message(`${naming || "This"} is a folder: open the documents in it one at a time.`); }
    open(e.dataTransfer.files);
  });
  // The frame lights up as soon as a file is brought over the page, to show where it goes.
  addEventListener("dragenter", e => { if (hasFiles(e)) zone.classList.add("is-over"); });
  addEventListener("dragleave", e => { if (!e.relatedTarget) zone.classList.remove("is-over"); });

  // ---- Layouts ----
  // What a layout rests on, from what its list of fonts says. A draft rests on one kind of evidence, the one most of its
  // codes rest on, which data/figures.js gives (tools/figures.js reads it from data/layouts.json).
  const FIGURES = window.KhmercodeFigures || { restsOn: {} };
  const EVIDENCE = { catalog: "the catalog’s tables", machine: "the drawings of its font", eye: "readings by eye", realtext: "real text", khmeros: "the KhmerOS converter’s tables", pan: "the PAN converter’s tables" };
  const DRAFTS = Object.fromEntries(Object.entries(FIGURES.restsOn).map(([id, kind]) => [id, EVIDENCE[kind] || "one kind of evidence"]));
  // The figures of About, from the same file: the numbers typed in the page are only what shows without scripts.
  for (const span of document.querySelectorAll("[data-figure]")) if (typeof FIGURES[span.dataset.figure] === "number") span.textContent = FIGURES[span.dataset.figure].toLocaleString("en-US");
  for (const word of document.querySelectorAll("[data-plural]")) word.textContent = FIGURES[word.dataset.plural] === 1 ? word.dataset.one : word.dataset.many;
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
  $("layoutList").append(...ALL.map(L => el("tr", {}, el("td", { textContent: L.name }), el("td", { className: "num", textContent: L.fonts.length.toLocaleString("en") }), el("td", { textContent: restsOn(L) + "." }))));

  showDocument();
  update();
})();
