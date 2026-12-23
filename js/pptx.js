/* Read and write PowerPoint presentations (.pptx and its kin: templates, shows, and files with macros).
 *
 * Every slide, in the order of the show, then the notes, then what the masters and layouts in use say outside their
 * placeholders. Diagrams and charts are read with the slide that shows them. The labels of a chart are held twice, in the
 * chart and in the workbook behind it, and change in both. Writing changes the text of the converted
 * runs and sets the replacement font on those runs only; every part with no converted text stays byte for byte.
 */
(function (root) {
  "use strict";
  const SLOTS = ["latin", "ea", "cs", "sym"], LEVEL = /^a:lvl([1-9])pPr$/;
  // What follows the fonts in a run's properties, in the order the format asks for.
  const AFTER = { latin: ["a:ea", "a:cs", "a:sym"], cs: ["a:sym"] }, LAST = ["a:hlinkClick", "a:hlinkMouseOver", "a:rtl", "a:extLst"];
  const MAIN = /^ppt\/presentation\d*\.xml$/;
  const title = type => type === "title" || type === "ctrTitle", small = type => type === "dt" || type === "ftr" || type === "sldNum";

  async function read(zip, K, { scan, attrsOf, xmlText, escapeXml, escapeAttr, splice, DocError, REPLACEMENT, Zip }) {
    const warnings = new Set(), DRAWING = "http://schemas.openxmlformats.org/drawingml/2006/main";
    // A part as text. One in UTF-16 is written back in UTF-8, and what stands in CDATA as plain text.
    async function text(name) {
      const e = zip.get(name);
      if (!e) return null;
      const b = await e.data(), wide = b[0] === 0xFF && b[1] === 0xFE ? "utf-16le" : b[0] === 0xFE && b[1] === 0xFF ? "utf-16be" : null;
      let xml = new TextDecoder(wide || "utf-8").decode(b), out = "";
      if (wide) xml = xml.replace(/^(<\?xml[^>]*encoding\s*=\s*["'])[^"']*/i, "$1UTF-8");
      for (let at = 0; ;) {
        const i = xml.indexOf("<![CDATA[", at), end = i < 0 ? -1 : xml.indexOf("]]>", i);
        if (end < 0) return out + xml.slice(at);
        out += xml.slice(at, i) + escapeXml(xml.slice(i + 9, end)); at = end + 3;
      }
    }
    // The names of parts are the same in capitals and small letters.
    const named = new Map(zip.entries.map(e => [e.name.toLowerCase(), e.name])), partOf = name => named.get(name.toLowerCase());
    const main = zip.entries.find(e => MAIN.test(e.name))?.name;
    if (!main) throw new DocError("corrupt", "no presentation part");
    // The parts a part names: { id, type, target }, the last word of the type and the whole path of the target.
    const known = new Map();
    async function relations(name) {
      if (known.has(name)) return known.get(name);
      const out = [], at = name.lastIndexOf("/") + 1;
      for (const t of scan(await text(name.slice(0, at) + "_rels/" + name.slice(at) + ".rels") || "")) {
        if (t.text || t.close || t.name !== "Relationship") continue;
        const a = attrsOf(t.attrs);
        if (a.TargetMode === "External" || !a.Target) continue;
        const path = a.Target[0] === "/" ? [] : name.slice(0, at).split("/").filter(Boolean);
        for (const s of a.Target.split("/")) if (s === "..") path.pop(); else if (s && s !== ".") path.push(s);
        out.push({ id: a.Id, type: (a.Type || "").split("/").at(-1), target: partOf(path.join("/")) });
      }
      known.set(name, out);
      return out;
    }
    const related = async (name, type) => (await relations(name)).filter(r => r.type === type && r.target).map(r => r.target);

    // ---- Styles ----
    const theme = new Map();
    async function themeOf(name, kind = "theme") {
      const [part] = name ? await related(name, kind) : [];
      if (!part) return {};
      if (!theme.has(part)) {
        const fonts = {};
        let group = null;
        for (const t of scan(await text(part))) {
          if (t.text) continue;
          if (t.name === "a:majorFont" || t.name === "a:minorFont") group = t.close ? null : t.name === "a:majorFont" ? "+mj-" : "+mn-";
          else if (group && !t.close && /^a:(latin|ea|cs)$/.test(t.name)) fonts[group + { latin: "lt", ea: "ea", cs: "cs" }[t.name.slice(2)]] = attrsOf(t.attrs).typeface || "";
        }
        theme.set(part, fonts);
      }
      return theme.get(part);
    }
    // One pass over a part: its texts, the levels of its shapes and lists, and the placeholders others inherit from.
    // levels: { level: { slot: font } }.
    function take(xml, part, options = {}) {
      const pieces = [], holders = [], styles = {}, stack = [];
      let shape = null, levels = null, level = 0, inLevel = 0, para = null, paras = 0, run = null, props = false, open = null, field = 0, inT = null, unseen = 0, hard = true, link = null;
      const slot = (into, t) => { into[t.name.slice(2)] = attrsOf(t.attrs).typeface || ""; };
      for (const t of scan(xml)) {
        if (t.text) {
          if (!inT || !para) continue;
          const p = { part, text: xmlText(xml.slice(t.start, t.end)), para: part + ":" + para.id, start: t.start, end: t.end, unseen: unseen > 0 || !!options.unseen, shape, level: para.level, common: para.fonts };
          if (field) { p.fixed = true; p.unseen ||= field === 2; } else if (run) { p.run = run; p.soft = !hard && link === run.link; run.pieces.push(p); }
          else continue;
          pieces.push(p); hard = !!field; link = run?.link;
          continue;
        }
        const n = t.name, start = !t.close, wide = start && !t.empty;
        if (n === "mc:Fallback" && !t.empty) unseen += start ? 1 : -1;
        else if (n === "p:sp" || n === "p:cxnSp" || n === "a:tc" || n === "dsp:sp" || n === "dgm:pt" || n === "c:chart" || n === "cdr:sp") {
          if (wide) { stack.push(shape); shape = { levels: {}, holder: null, reference: null }; } else if (t.close) shape = stack.pop() || null;
        } else if (n === "p:ph" && start && shape) {
          const a = attrsOf(t.attrs);
          shape.holder = { type: a.type || "obj", index: a.idx, levels: shape.levels };
          holders.push(shape.holder);
        } else if (n === "a:fontRef" && start && shape) shape.reference = attrsOf(t.attrs).idx;
        else if (n === "a:lstStyle") levels = wide && shape ? shape.levels : null;
        else if (/^p:(titleStyle|bodyStyle|otherStyle|defaultTextStyle|notesStyle)$/.test(n)) levels = wide ? styles[n.slice(2)] = {} : null;
        else if (levels && LEVEL.test(n)) { inLevel = wide ? +LEVEL.exec(n)[1] : 0; if (inLevel) levels[inLevel] ||= {}; }
        else if (levels && inLevel) { if (start && /^a:(latin|ea|cs|sym)$/.test(n)) slot(levels[inLevel], t); }
        else if (n === "a:p") { if (wide) para = { id: ++paras, level: 1 }; else if (t.close) para = null; hard = true; link = null; }
        else if (!para) continue;
        else if (n === "a:pPr" && start) para.level = 1 + (+attrsOf(t.attrs).lvl || 0);
        else if (n === "a:defRPr" && options.chart) para.own = wide ? para.fonts = {} : null;
        else if (para.own) { if (start && /^a:(latin|ea|cs|sym)$/.test(n)) slot(para.own, t); }
        else if (n === "a:r") { if (wide) run = { fonts: {}, props: null, at: t.end, children: [], link: null, pieces: [], part }; else if (t.close) run = null; }
        else if (n === "a:fld") { if (wide) field = /^slidenum/.test(attrsOf(t.attrs).type || "") ? 2 : 1; else if (t.close) field = 0; hard = true; }
        else if (n === "a:rPr" && run) {
          if (start) run.props = { start: t.start, end: t.end, empty: t.empty, close: t.end };
          else run.props.close = t.start;
          props = wide;
        } else if (props && run) {
          // Direct children of the properties, each with its end.
          if (start && !open) { const c = { name: n, start: t.start, end: t.end, attrs: t.attrs }; run.children.push(c); if (!t.empty) open = c; if (/^a:(latin|ea|cs|sym)$/.test(n)) slot(run.fonts, t); if (n === "a:hlinkClick") run.link = attrsOf(t.attrs)["r:id"] || "link"; }
          else if (t.close && open?.name === n) { open.end = t.end; open = null; }
        } else if (n === "a:t") inT = wide;
        else if (n === "a:br" && start) { pieces.push({ part, text: "\n", fixed: true, para: part + ":" + para.id, unseen: unseen > 0 || !!options.unseen, shape }); hard = true; }
      }
      // The first placeholder of each number and of each kind is the one inherited from.
      const numbered = new Map(), kinds = new Map();
      for (const h of holders) { if (h.index !== undefined && !numbered.has(h.index)) numbered.set(h.index, h); if (!kinds.has(h.type)) kinds.set(h.type, h); }
      return { pieces, numbered, kinds, styles };
    }
    // The labels of a chart: names of categories and series, and titles taken from cells. They have no font beside them: it
    // stands in the properties of the axis, the legend, the title, or the whole chart that shows them.
    function takeChart(xml, part, chain) {
      const labels = [], looks = [], fonts = {}, at = [];
      let props = null, open = null, text = false, after = 0, dressed = false;
      for (const t of scan(xml)) {
        if (t.text) { if (text) labels.push({ part, text: xmlText(xml.slice(t.start, t.end)), start: t.start, end: t.end, soft: false, para: part + ":label " + labels.length, role: at.includes("c:cat") ? "axis" : at.includes("c:title") ? "title" : "legend" }); continue; }
        if (at.length > 256) throw new DocError("corrupt", "chart nested too deep");
        const n = t.name, start = !t.close, wide = start && !t.empty;
        if (props) {
          if (t.close && n === "a:defRPr") { props.props.close = t.start; props = null; }
          else if (start && !open) { const c = { name: n, start: t.start, end: t.end, attrs: t.attrs }; props.children.push(c); if (!t.empty) open = c; }
          else if (t.close && open?.name === n) { open.end = t.end; open = null; }
          continue;
        }
        if (n === "a:defRPr" && start && at.includes("c:txPr")) { props = { tag: "a:defRPr", props: { start: t.start, end: t.end, close: t.end, empty: t.empty }, children: [], part, where: at.includes("c:legend") ? "legend" : at.includes("c:title") ? "title" : at.some(e => /^c:(cat|date|ser)Ax$/.test(e)) ? "axis" : at.includes("c:dLbls") ? "data" : at.indexOf("c:txPr") === 1 ? "chart" : "" }; looks.push(props); if (t.empty) props = null; }
        else if (n === "c:txPr" && start && at.length === 1) { dressed = true; if (wide) at.push(n); }
        else if (n === "c:v") text = wide && at.some(e => /^c:(strCache|strLit|multiLvlStrCache)$/.test(e));
        else if (wide) at.push(n);
        else if (t.close) { if (at.at(-1) === n) at.pop(); if (at.length === 1 && (n === "c:chart" || n === "c:spPr")) after = t.end; }
      }
      for (const l of looks) {
        const f = attrsOf(l.children.find(c => c.name === "a:latin")?.attrs).typeface;
        l.font = f?.[0] === "+" ? chain.theme[f] : f;
        if (l.font && l.where) fonts[l.where] ||= l.font;
      }
      // Categories stand along an axis. A pie has none: its legend and its slices name them, and no legend names its series.
      const axes = /<c:(cat|date|ser)Ax\b/.test(xml), listed = axes && /<c:legend\b/.test(xml), theme = chain.theme["+mn-lt"] || "";
      for (const l of labels) {
        l.from = (l.role === "axis" ? axes ? ["axis", "chart"] : ["legend", "data", "chart"] : [l.role, "chart"]).find(w => fonts[w]);
        l.font = fonts[l.from] || theme;
        // A name that is drawn nowhere, such as "Series 1", says nothing of its font: plain Latin words are left alone.
        const layout = K.layoutOfFont(l.font);
        l.preserve = l.role === "legend" && !listed && /^[A-Z]?[a-z]+(?: (?:[A-Z]?[a-z]+|\d+))*$/.test(l.text) && !(layout && K.knownShare(K.toUnicode(l.text, layout, null, l.font), 2) >= 0.8);
      }
      // Every series repeats the categories: the preview says them once.
      const said = new Set();
      for (const l of labels) if (l.role === "axis") { l.unseen = said.has(l.text); said.add(l.text); }
      charts.set(part, { looks, after: dressed ? 0 : after, font: fonts.chart });
      return labels;
    }
    // The font PowerPoint draws a run with: what the run says, then the nearest style that says anything.
    function fontOf(p, chain) {
      const { shape, level, run } = p, holder = shape?.holder, fonts = {};
      const layers = [run.fonts, p.common, shape?.levels[level], p.base];
      if (/^(major|minor)$/.test(shape?.reference)) layers.push({ latin: shape.reference === "major" ? "+mj-lt" : "+mn-lt" });
      for (const c of chain.parts) {
        // The number of a placeholder is that of the layout: on a master the same numbers are those of other boxes.
        const h = holder && (c === chain.layout && holder.index !== undefined && c.numbered.get(holder.index) || c.kinds.get(holder.type) ||
          (title(holder.type) ? c.kinds.get("title") || c.kinds.get("ctrTitle") : !small(holder.type) && c.kinds.get("body")));
        if (h) layers.push(h.levels[level]);
        const s = c.styles;
        layers.push((!holder || small(holder.type) ? s.otherStyle : title(holder.type) ? s.titleStyle : s.bodyStyle || s.notesStyle)?.[level]);
      }
      if (!holder) layers.push(chain.common?.[level]);
      layers.push({ latin: "+mn-lt" });
      for (const l of layers) for (const s of SLOTS) if (l && l[s] !== undefined && fonts[s] === undefined) fonts[s] = l[s];
      const named = f => f && f[0] === "+" ? chain.theme[f] || "" : f || "";
      if (fonts.sym && /^[\uF020-\uF0FF\s]+$/.test(p.text)) return named(fonts.sym);
      return named(fonts.latin) || named(fonts.ea) || named(fonts.cs);
    }

    // ---- The slides, in the order of the show ----
    const charts = new Map(), parts = new Map(), pieces = [], cache = new Map(), xmlOf = async name => { if (!parts.has(name)) parts.set(name, await text(name)); return parts.get(name); };
    const taken = async name => { if (!cache.has(name)) cache.set(name, take(await xmlOf(name), name)); return cache.get(name); };
    const mainXml = await text(main), ids = [];
    for (const t of scan(mainXml)) if (!t.text && !t.close && t.name === "p:sldId") ids.push(attrsOf(t.attrs)["r:id"]);
    const common = take(mainXml, main).styles.defaultTextStyle, byId = new Map((await relations(main)).map(r => [r.id, r.target]));
    const order = [...new Set(ids.map(id => byId.get(id)))].filter(Boolean);
    // A slide left out of the show's list, as damage can do, is still converted.
    const all = zip.entries.map(e => e.name), spare = all.filter(n => /^ppt\/slides\/[^/]+\.xml$/.test(n) && !order.includes(n));
    let gaps = 0;
    const add = (list, chain) => {
      const said = new Set();
      for (const p of list) { if (p.run) p.font = fontOf(p, chain); if (p.text.trim()) said.add(p.shape); }
      // A box with nothing in it but spaces would only leave a hole in the preview.
      for (const p of list) if (p.shape && !said.has(p.shape)) p.unseen = true;
      if (list.some(p => !p.unseen && p.text.trim()) && pieces.length) pieces.push({ text: "", fixed: true, para: "gap:" + ++gaps });
      for (const p of list) pieces.push(p);
    };
    const drawn = new Set(), done = new Set();
    // What a slide or a layout shows of other parts, each read once. A diagram is held twice: as its words, and as the
    // drawing PowerPoint shows.
    async function attached(name, chain, list) {
      for (const [type, unseen] of [["diagramData", false], ["diagramDrawing", true], ["chart", false], ["chartUserShapes", false]]) for (const n of await related(name, type)) {
        if (done.has(n)) continue;
        done.add(n);
        const xml = await xmlOf(n), own = take(xml, n, { unseen, chart: type === "chart" });
        for (const p of own.pieces) list.push(p);
        if (type !== "chart") continue;
        const theme = { ...chain.theme, ...await themeOf(n, "themeOverride") };
        for (const p of takeChart(xml, n, { theme })) list.push(p);
        const font = charts.get(n).font || theme["+mn-lt"];
        if (font) for (const p of own.pieces) p.base = { latin: font };
        await attached(n, chain, list);
      }
      if ((await related(name, "chartEx")).length) warnings.add("Charts of the kinds PowerPoint 2016 added are left as they are.");
    }
    async function shown(name) {
      if (done.has(name)) return;
      done.add(name);
      const [layout] = await related(name, "slideLayout"), [master] = layout ? await related(layout, "slideMaster") : [];
      const [notesMaster] = await related(name, "notesMaster"), above = [layout, master, notesMaster].filter(Boolean);
      const chain = { parts: [], common, theme: await themeOf(master || notesMaster || main), layout: layout && await taken(layout) };
      for (const n of above) { chain.parts.push(await taken(n)); drawn.add(n); }
      const own = await xmlOf(name), prefix = new RegExp(`xmlns:([\\w.-]+)\\s*=\\s*["']${DRAWING}["']`).exec(own);
      if (prefix && prefix[1] !== "a") warnings.add("Some slides are written in a form this page does not read, and are left as they are. Save the file again in PowerPoint first.");
      const list = [...(await taken(name)).pieces];
      await attached(name, chain, list);
      add(list, chain);
    }
    for (const n of [...order, ...spare]) await shown(n);
    for (const n of [...order, ...spare]) for (const m of await related(n, "notesSlide")) await shown(m);
    for (const n of all.filter(n => /^ppt\/(slideLayouts|slideMasters|notesMasters|handoutMasters)\/[^/]+\.xml$/.test(n))) {
      const [master] = await related(n, "slideMaster"), chain = { parts: master ? [await taken(master)] : [], common, theme: await themeOf(master || n) };
      const own = await taken(n);
      if (!master) chain.parts.push(own);
      // What a master says in a placeholder is an invitation to type, which no slide shows.
      const list = own.pieces.filter(p => !p.shape?.holder && !(p.fixed && p.text !== "\n"));
      await attached(n, chain, list);
      for (const p of list) p.unseen ||= !drawn.has(n);
      if (list.some(p => !p.fixed)) add(list, chain);
    }

    // ---- Writing ----
    // The replacement font of a run: the Latin slot and the one for complex script, which Khmer is set with, and the
    // other two where they held the legacy font.
    function fontEdits(run, font) {
      const fresh = s => `<a:${s} typeface="${escapeAttr(REPLACEMENT)}"/>`, edits = [], p = run.props;
      if (!p) return [[run.at, run.at, `<a:rPr>${fresh("latin")}${fresh("cs")}</a:rPr>`]];
      if (p.empty) return [[p.start, p.end, xmlAt(run).slice(p.start, p.end).replace(/\s*\/>$/, ">") + fresh("latin") + fresh("cs") + `</${run.tag || "a:rPr"}>`]];
      for (const s of SLOTS) {
        const c = run.children.find(c => c.name === "a:" + s);
        if (c) { if (s === "latin" || s === "cs" || attrsOf(c.attrs).typeface === font) edits.push([c.start, c.end, fresh(s)]); }
        else if (AFTER[s]) { const next = run.children.find(c => [...AFTER[s], ...LAST].includes(c.name)); edits.push([next ? next.start : p.close, next ? next.start : p.close, fresh(s)]); }
      }
      return edits;
    }
    const xmlAt = run => parts.get(run.part);
    // The fonts of a chart's labels. Where no part of the chart names one, the theme did, and the chart gets its own.
    function chartEdits(part, from, font) {
      const { looks, after } = charts.get(part), own = looks.filter(l => l.where && (from ? l.where === from && l.font === font : l.where === "chart"));
      if (own.length || from || !after) return own.flatMap(l => fontEdits(l, font));
      return [[after, after, `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr><a:latin typeface="${escapeAttr(REPLACEMENT)}"/><a:cs typeface="${escapeAttr(REPLACEMENT)}"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`]];
    }
    // Excel writes some characters by their numbers, a line break in the name of a column among them.
    const plain = s => s.replace(/_x([0-9A-Fa-f]{4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\r\n?/g, "\n");
    const coded = s => s.replace(/_(?=x[0-9A-Fa-f]{4}_)/g, "_x005F_").replace(/\n/g, "_x000a_");
    // The workbook behind a chart, its cells that hold a converted label alone, and the names of the columns, which must
    // be those of their first cells and all different. What is no .xlsx package, or cannot be done whole, is left as it is.
    async function workbook(bytes, words) {
      const book = Zip.read(bytes), out = new Map();
      for (const e of book.entries) {
        const cells = /^xl\/(sharedStrings|worksheets\/[^/]+)\.xml$/.test(e.name), table = /^xl\/tables\/[^/]+\.xml$/.test(e.name);
        if (!cells && !table) continue;
        const xml = new TextDecoder().decode(await e.data()), edits = [], columns = [];
        let cell = null, open = null, reading = 0;
        for (const t of scan(xml)) {
          if (t.text) { if (cell && open && !reading) cell.push([t.start, t.end, xmlText(xml.slice(t.start, t.end))]); continue; }
          const wide = !t.close && !t.empty, tag = t.name.slice(t.name.indexOf(":") + 1);
          if (table && tag === "tableColumn" && !t.close) {
            const name = plain(attrsOf(t.attrs).name || "");
            columns.push((words.get(name) ?? name).toLowerCase());
            if (words.has(name)) edits.push([t.start, t.end, xml.slice(t.start, t.end).replace(/(\sname\s*=\s*)("[^"]*"|'[^']*')/, (m, a) => a + '"' + escapeAttr(coded(words.get(name))) + '"')]);
          } else if (tag === "si" || tag === "is") {
            if (wide) cell = [];
            else if (t.close && cell) { const text = plain(cell.map(c => c[2]).join("")); if (words.has(text)) cell.forEach(([s, end], k) => edits.push([s, end, k ? "" : escapeXml(words.get(text))])); cell = null; }
          } else if (tag === "rPh") reading += wide ? 1 : t.close ? -1 : 0;
          else if (tag === "t") open = wide;
        }
        if (new Set(columns).size < columns.length) return null;
        if (edits.length) out.set(e.name, new TextEncoder().encode(splice(xml, edits)));
      }
      return out.size ? Zip.write(book, out) : null;
    }
    return {
      pieces, slides: order.length, warnings: [...warnings],
      async save() {
        const edits = new Map(), runs = new Set(), books = new Map();
        for (const p of pieces) {
          // A label also stands in the workbook: what each says there afterwards, and those the chart leaves as they are.
          if (!p.run && p.role) for (const book of await related(p.part, "package")) {
            if (!books.has(book)) books.set(book, new Map());
            const words = books.get(book), key = plain(p.text), now = p.out ?? p.text;
            words.set(key, words.has(key) && words.get(key) !== now ? null : now);
          }
          if (p.out == null || p.fixed) continue;
          if (!edits.has(p.part)) edits.set(p.part, []);
          const mine = edits.get(p.part);
          mine.push([p.start, p.end, escapeXml(p.out)]);
          if (!p.run) {
            const key = [p.part, p.from, p.font].join("\n");
            if (!runs.has(key)) { runs.add(key); for (const e of chartEdits(p.part, p.from, p.font)) mine.push(e); }
          } else if (p.out.trim() && !runs.has(p.run)) { runs.add(p.run); for (const e of fontEdits(p.run, p.font)) mine.push(e); }
        }
        const out = new Map([...edits].map(([name, list]) => [name, new TextEncoder().encode(splice(parts.get(name), list))]));
        for (const [name, all] of books) {
          // A word drawn in two fonts has two readings and one cell: the cell stays.
          const words = new Map([...all].filter(([text, now]) => now !== null && plain(now) !== text));
          let b = null;
          if (words.size) try { b = await workbook(await zip.get(name).data(), words); } catch { /* A damaged workbook, or one of another kind. */ }
          if (b) out.set(name, b);
        }
        return Zip.write(zip, out);
      }
    };
  }

  const api = { read, MAIN };
  root.KhmercodePPTX = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
