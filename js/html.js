/*
 * Extract text from saved HTML and XHTML. Work only on strings, including when reading a page in the browser.
 * No DOM, stylesheet, frame, font, image, external entity, or script from the input is ever loaded.
 */
(function (root) {
  "use strict";
  const MiB = 1024 * 1024;
  const words = s => new Set(s.split(" "));
  const VOID = words("area base basefont br col embed frame hr img input link meta param source track wbr");
  const RAW = words("script style title iframe textarea xmp noembed noframes");
  const SKIP = words("script style title iframe template noscript noembed noframes frameset object applet canvas svg math");
  const BLOCK = words("address article aside blockquote body caption center dd details dialog dir div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr li main menu nav ol p pre section summary table tr ul xmp");
  const HEAD = words("base basefont link meta title script style template noscript");
  const space = /[\t\n\f\r ]/;
  const latin = new TextDecoder("windows-1252");
  const entities = Object.create(null);
  function names(first, list) {
    list.split(" ").forEach((s, i) => { if (s !== "-") entities[s] = String.fromCodePoint(first + i); });
  }
  names(160, "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest");
  names(192, "Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig");
  names(224, "agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml");
  names(913, "Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho - Sigma Tau Upsilon Phi Chi Psi Omega");
  names(945, "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigmaf sigma tau upsilon phi chi psi omega");
  Object.assign(entities, {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", AMP: "&", LT: "<", GT: ">", QUOT: '"', COPY: "©", REG: "®",
    OElig: "Œ", oelig: "œ", Scaron: "Š", scaron: "š", Yuml: "Ÿ", fnof: "ƒ", circ: "ˆ", tilde: "˜", euro: "€",
    ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„",
    dagger: "†", Dagger: "‡", bull: "•", hellip: "…", permil: "‰", lsaquo: "‹", rsaquo: "›", trade: "™",
    ensp: "\u2002", emsp: "\u2003", thinsp: "\u2009", zwnj: "\u200c", zwj: "\u200d", lrm: "\u200e", rlm: "\u200f",
    ZeroWidthSpace: "\u200b", NoBreak: "\u2060", Tab: "\t", NewLine: "\n", sol: "/", bsol: "\\", colon: ":", semi: ";",
    larr: "←", uarr: "↑", rarr: "→", darr: "↓", harr: "↔", crarr: "↵", lArr: "⇐", uArr: "⇑", rArr: "⇒", dArr: "⇓", hArr: "⇔",
    prime: "′", Prime: "″", oline: "‾", frasl: "⁄", weierp: "℘", image: "ℑ", real: "ℜ", alefsym: "ℵ",
    forall: "∀", part: "∂", exist: "∃", empty: "∅", nabla: "∇", isin: "∈", notin: "∉", ni: "∋", prod: "∏", sum: "∑",
    minus: "−", lowast: "∗", radic: "√", prop: "∝", infin: "∞", ang: "∠", and: "∧", or: "∨", cap: "∩", cup: "∪",
    int: "∫", there4: "∴", sim: "∼", cong: "≅", asymp: "≈", ne: "≠", equiv: "≡", le: "≤", ge: "≥", sub: "⊂",
    sup: "⊃", nsub: "⊄", sube: "⊆", supe: "⊇", oplus: "⊕", otimes: "⊗", perp: "⊥", sdot: "⋅", lceil: "⌈",
    rceil: "⌉", lfloor: "⌊", rfloor: "⌋", lang: "⟨", rang: "⟩", loz: "◊", spades: "♠", clubs: "♣", hearts: "♥", diams: "♦",
    thetasym: "ϑ", upsih: "ϒ", piv: "ϖ"
  });
  const c1 = latin.decode(Uint8Array.from({ length: 32 }, (_, i) => 128 + i));
  function unescapeText(s, xml) {
    return s.replace(/&(#(?:[xX][\da-fA-F]+|\d+)|[a-zA-Z][a-zA-Z0-9]{0,31})(;?)/g, (raw, key, semi, i) => {
      if (!semi && (xml || (key[0] !== "#" && (!/^(?:amp|gt|lt|quot|nbsp|copy|reg)$/i.test(key) || s[i + raw.length] === "=")))) return raw;
      if (key[0] !== "#") return entities[key] ?? raw;
      const n = /[xX]/.test(key[1]) ? parseInt(key.slice(2), 16) : Number(key.slice(1));
      if (!xml && n >= 128 && n < 160) return c1[n - 128];
      return !(n > 0 && n <= 0x10ffff) || (n >= 0xd800 && n <= 0xdfff) ? "\ufffd" : String.fromCodePoint(n);
    });
  }

  // Skip quoted delimiters and the internal subset of a document type. Never expand declared entities.
  function endOfTag(s, i, declaration) {
    let quote = "", depth = 0, value = false;
    for (; i < s.length; i++) {
      const c = s[i];
      if (quote) { if (c === quote) quote = ""; }
      // A stray quote in an old unquoted attribute name must not swallow the rest of the page.
      else if ((declaration || value) && (c === "'" || c === '"')) { quote = c; value = false; }
      else if (declaration && c === "[") depth++;
      else if (declaration && depth && c === "]") depth--;
      else if (!depth && c === ">") return i;
      else if (!space.test(c)) value = c === "=";
    }
    return -1;
  }
  function attributes(src, xml, limit) {
    const a = Object.create(null);
    let n = 0;
    for (const m of src.matchAll(/([^\t\n\f\r "'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r "'<>]+)))?/g)) {
      if (++n > 512) limit("attributes");
      const k = m[1].toLowerCase();
      if (!(k in a)) a[k] = unescapeText(m[2] ?? m[3] ?? m[4] ?? "", xml);
    }
    return a;
  }
  // A streaming tokenizer. Raw text is consumed in one step, even if it contains apparent tags.
  function* scan(s, xml, limit) {
    const tag = /<(\/?)([a-zA-Z][\w:.-]*)/y;
    let i = 0, n = 0;
    while (i < s.length) {
      const p = s.indexOf("<", i);
      if (p < 0) { yield { text: s.slice(i) }; break; }
      if (p > i) yield { text: s.slice(i, p) };
      if (++n > 200000) limit("tags");
      if (s.startsWith("<!--", p)) {
        const end = s.indexOf("-->", p + 4);
        i = end < 0 ? s.length : end + 3;
        continue;
      }
      if (s.startsWith("<![CDATA[", p)) {
        const end = s.indexOf("]]>", p + 9);
        if (xml) yield { text: s.slice(p + 9, end < 0 ? s.length : end), literal: true };
        i = end < 0 ? s.length : end + 3;
        continue;
      }
      if (s[p + 1] === "!" || s[p + 1] === "?") {
        const end = endOfTag(s, p + 2, true);
        i = end < 0 ? s.length : end + 1;
        continue;
      }
      tag.lastIndex = p;
      const m = tag.exec(s);
      if (!m) { yield { text: "<" }; i = p + 1; continue; }
      const end = endOfTag(s, tag.lastIndex, false);
      if (end < 0) break;
      if (end - p > MiB) limit("tag length");
      i = end + 1;
      if (m[2].length > 128) limit("tag name length");
      const name = m[2].split(":").pop().toLowerCase();
      if (m[1]) { yield { name, close: true }; continue; }
      const empty = VOID.has(name) || (xml && s[end - 1] === "/");
      const attrs = attributes(s.slice(tag.lastIndex, xml && s[end - 1] === "/" ? end - 1 : end), xml, limit);
      if (!empty && RAW.has(name)) {
        const close = new RegExp("<\\/" + m[2].replace(/\./g, "\\.") + "(?=[\\s/>])", "ig");
        close.lastIndex = i;
        const match = close.exec(s);
        const raw = s.slice(i, match ? match.index : s.length);
        const finish = match ? s.indexOf(">", close.lastIndex) : -1;
        i = finish < 0 ? s.length : finish + 1;
        yield { name, attrs, raw, empty: true };
      } else yield { name, attrs, empty };
    }
  }

  function decode(bytes, name, fail, warn, limit) {
    const starts = (...xs) => xs.every((c, i) => bytes[i] === c);
    const header = latin.decode(bytes.subarray(0, 8192));
    const xml = /\.xht(?:ml?)?$/i.test(name) || /^\s*<\?xml\b/i.test(header);
    let label;
    if (starts(0xff, 0xfe, 0, 0) || starts(0, 0, 0xfe, 0xff)) fail("unsupported", "UTF-32 HTML");
    if (starts(0xef, 0xbb, 0xbf)) label = "utf-8";
    else if (starts(0xff, 0xfe) || starts(60, 0)) label = "utf-16le";
    else if (starts(0xfe, 0xff) || starts(0, 60)) label = "utf-16be";
    else {
      label = /^\s*<\?xml\b[^>]*?\bencoding\s*=\s*["']([^"']+)["']/i.exec(header)?.[1];
      if (!label && !xml) {
        for (const t of scan(header, false, limit)) {
          if (t.name === "body" && !t.close) break;
          if (t.name !== "meta" || t.close) continue;
          const a = t.attrs;
          label = a.charset || (/^content-type$/i.test(a["http-equiv"]?.trim()) &&
            /(?:^|;)\s*charset\s*=\s*["']?([^\s;"']+)/i.exec(a.content)?.[1]);
          if (label) break;
        }
        if (/^utf-16(?:le|be)?$/i.test(label)) label = "utf-8";
        if (/^x-user-defined$/i.test(label)) label = "windows-1252";
      }
    }
    let decoder, src;
    try { decoder = new TextDecoder(label || "utf-8", { fatal: true }); }
    catch { fail("unsupported", "unsupported HTML character encoding"); }
    try { src = decoder.decode(bytes); }
    catch {
      if (label || xml) fail("corrupt", "invalid HTML bytes for " + decoder.encoding);
      decoder = latin;
      src = decoder.decode(bytes);
      warn("No character encoding was declared. The file was read as Windows-1252.");
    }
    if (/[\x00-\x08\x0b\x0e-\x1f]/.test(src)) fail("nottext", "binary data in HTML");
    return { src: src.replace(/\r\n?/g, "\n"), encoding: decoder.encoding, xml: xml || /^\s*<\?xml\b/i.test(src) };
  }

  // CSS from the file only. Split at top-level separators, keeping strings and function calls intact.
  function* fields(s, separators) {
    let start = 0, quote = "", depth = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "\\") { i++; continue; }
      if (quote) { if (c === quote) quote = ""; }
      else if (c === "'" || c === '"') quote = c;
      else if (c === "(") depth++;
      else if (depth && c === ")") depth--;
      else if (!depth && separators.includes(c)) {
        yield [s.slice(start, i).trim(), c];
        start = i + 1;
      }
    }
    if (start < s.length) yield [s.slice(start).trim(), ""];
  }
  function family(value) {
    let first = fields(value, ",").next().value?.[0] || "";
    if (first[0] === '"' || first[0] === "'") {
      if (first.at(-1) !== first[0]) return "";
      first = first.slice(1, -1);
    } else if (/[(){}]/.test(first)) return "";
    return first.replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, hex, c) => {
      if (!hex) return c;
      const n = parseInt(hex, 16);
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "\ufffd";
    }).trim().replace(/[\t\n\r\f ]+/g, " ");
  }
  function withoutComments(s) {
    let out = "", start = 0, quote = "";
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "\\") i++;
      else if (quote) { if (s[i] === quote) quote = ""; }
      else if (s[i] === "'" || s[i] === '"') quote = s[i];
      else if (s.startsWith("/*", i)) {
        out += s.slice(start, i);
        const end = s.indexOf("*/", i + 2);
        if (end < 0) return out;
        i = end + 1; start = i + 1;
      }
    }
    return out + s.slice(start);
  }
  function properties(src) {
    const out = [];
    for (const [field] of fields(src, ";")) {
      const split = field.indexOf(":");
      if (split < 0) continue;
      let key = field.slice(0, split).trim().toLowerCase(), value = field.slice(split + 1).trim();
      const important = /!\s*important$/i.test(value);
      if (important) value = value.slice(0, value.lastIndexOf("!")).trim();
      if (key === "font") {
        // Style, weight, and other optional keywords precede the required font size.
        const size = /(?:^|\s)(?:[\d.]+(?:%|pt|px|pc|in|cm|mm|em|rem|ex|ch|vw|vh)|0|(?:xx?-)?(?:small|large)|medium|smaller|larger)(?:\s*\/\s*\S+)?\s+/i.exec(value);
        if (!size) continue;
        value = value.slice(size.index + size[0].length);
        key = "font-family";
      }
      if (key === "font-family" || key === "mso-ascii-font-family") value = family(value);
      else if (key === "display" || key === "visibility" || key === "white-space" || key === "mso-hide") value = value.toLowerCase();
      else continue;
      if (value) out.push({ key, value, important });
    }
    return out;
  }

  // Support compound type, ID, and class selectors, with descendant and child combinators.
  // Ignore a selector in full if it uses a feature we cannot match.
  function selector(s) {
    if (!s || s.length > 512) return null;
    let score = 0, i = 0;
    const parts = [], ident = /(?:[a-zA-Z_\u0080-\uffff-][\w\u0080-\uffff-]*|\*)/y;
    while (i < s.length) {
      const part = { classes: [], child: false };
      ident.lastIndex = i;
      const tag = ident.exec(s);
      if (tag) {
        if (tag[0] !== "*") { part.tag = tag[0].toLowerCase(); score++; }
        i = ident.lastIndex;
      }
      while (s[i] === "." || s[i] === "#") {
        const id = s[i++] === "#";
        ident.lastIndex = i;
        const m = ident.exec(s);
        if (!m || m[0] === "*" || (id && part.id)) return null;
        if (id) { part.id = m[0]; score += 65536; }
        else { part.classes.push(m[0]); score += 256; }
        i = ident.lastIndex;
      }
      if (!tag && !part.id && !part.classes.length) return null;
      parts.push(part);
      if (parts.length > 16) return null;
      if (i === s.length) break;
      if (s[i] !== ">" && !space.test(s[i])) return null;
      while (space.test(s[i])) i++;
      if (s[i] === ">") { part.child = true; i++; while (space.test(s[i])) i++; }
      if (i === s.length) return null;
    }
    return { parts, score };
  }
  function styleRules(src, xml, limit, warn) {
    const rules = [];
    let length = 0, template = 0;
    for (const t of scan(src, xml, limit)) {
      if (t.name === "template" && !t.empty) template = Math.max(0, template + (t.close ? -1 : 1));
      if (template || t.close) continue;
      if (t.name === "link" && /(?:^|\s)stylesheet(?:\s|$)/i.test(t.attrs.rel)) warn("External stylesheets were ignored.");
      if (t.name !== "style" || !t.raw || (t.attrs.type && t.attrs.type.toLowerCase() !== "text/css")) continue;
      if (t.attrs.media && !/^(?:all|screen)$/i.test(t.attrs.media.trim())) continue;
      if ((length += t.raw.length) > MiB) limit("stylesheet size");
      const css = withoutComments(t.raw).replace(/<!--|-->|<!\[CDATA\[|\]\]>/g, "");
      let depth = 0, prelude = "", body = [], nested = false;
      for (const [part, delim] of fields(css, "{};")) {
        if (delim === "{") {
          if (!depth++) { prelude = part; body = []; nested = false; }
          else nested = true;
        } else if (delim === "}" && depth) {
          if (--depth || nested || prelude.startsWith("@")) continue;
          body.push(part);
          const props = properties(body.join(";"));
          if (!props.length) continue;
          for (const [key] of fields(prelude, ",")) {
            const rule = selector(key);
            if (rule) rules.push({ ...rule, props });
            if (rules.length > 4096) limit("stylesheet selectors");
          }
        } else if (depth === 1) body.push(part);
        else if (!depth && /^@import\b/i.test(part)) warn("External stylesheets were ignored.");
      }
    }
    return rules;
  }

  function resolver(rules, limit) {
    let budget = 4000000;
    const check = (part, node) => {
      if (--budget < 0) limit("stylesheet matches");
      return (!part.tag || part.tag === node.name) && (!part.id || part.id === node.id) &&
        part.classes.every(c => node.classes?.has(c));
    };
    function matches(parts, node) {
      // Match each chain of direct children as a unit before moving to the next ancestor.
      let end = parts.length - 1, ancestor = false;
      while (end >= 0) {
        let k = end, cur = node;
        while (cur && check(parts[k], cur)) {
          cur = cur.parent;
          if (--k < 0) return true;
          if (!parts[k].child) break;
        }
        if (k !== end && !parts[k].child) {
          end = k; node = cur; ancestor = true;
        } else if (ancestor && node) node = node.parent;
        else return false;
      }
      return false;
    }
    return (node, a) => {
      const values = Object.create(null), ranks = Object.create(null);
      function apply(props, score) {
        if ((budget -= props.length) < 0) limit("style declarations");
        for (const p of props) {
          const priority = score + (p.important ? 10000000 : 0);
          if (priority >= (ranks[p.key] ?? -1)) { ranks[p.key] = priority; values[p.key] = p.value; }
        }
      }
      for (const rule of rules) if (matches(rule.parts, node)) apply(rule.props, rule.score);
      if (a.style) apply(properties(withoutComments(a.style)), 2000000);
      return values;
    };
  }

  function read(bytes, name, DocError) {
    const fail = (kind, message) => {
      if (DocError) throw new DocError(kind, message, { format: "html" });
      throw Object.assign(new Error(message), { kind, format: "html" });
    };
    const limit = what => fail("limit", "HTML limit exceeded (" + what + ")");
    if (bytes.byteLength > 10 * MiB) limit("10 MB");
    const warnings = new Set(), warn = s => warnings.add(s);
    const { src, encoding, xml } = decode(bytes, name, fail, warn, limit);
    const resolve = resolver(styleRules(src, xml, limit, warn), limit);
    const pieces = [], fonts = new Set();
    let para = 0, breaks = 0, forced = false, pendingSpace = false, hard = true, visible = false;
    let baseFont = "", run = 0;
    const stack = [{ name: "", white: "normal" }];
    const top = () => stack[stack.length - 1];
    function push(text, font, fixed) {
      if (pieces.length >= 100000) limit("text pieces");
      const prev = pieces.at(-1);
      const soft = !hard && !fixed && prev && !prev.fixed && prev.para === para && prev.font === font;
      // A plain-text export need not keep an arbitrary number of formatting boundaries inside a word.
      if (soft && ++run > 16) prev.text += text;
      else {
        if (!soft) run = 0;
        pieces.push({ text, font, para, soft: !!soft, ...(fixed ? { fixed: true } : {}) });
      }
      hard = fixed;
    }
    function flush() {
      if (!breaks) return;
      for (let i = 1; i < breaks; i++) { para++; push("", "", true); }
      para++;
      breaks = 0; forced = false;
    }
    function line(force, rowEnd = false) {
      pendingSpace = false; hard = true;
      if (force) {
        if (!pieces.length) push("", "", true);
        if (++breaks > 100000) limit("line breaks");
        forced = true;
      } else if (pieces.length && (rowEnd || pieces.at(-1).text !== "\t")) breaks = Math.max(1, breaks);
    }
    function text(value, node) {
      if (!value || node.hidden) return;
      if (node.first) { node.first = false; if (value[0] === "\n") value = value.slice(1); }
      const pre = /^(?:pre|pre-wrap|break-spaces)$/.test(node.white);
      const lines = pre || node.white === "pre-line" ? value.split("\n", 100001) : [value];
      if (lines.length > 100000) limit("line breaks");
      for (let i = 0; i < lines.length; i++) {
        if (i) line(true);
        let s = lines[i];
        if (!pre) {
          s = s.replace(/[\t\n\f\r ]+/g, " ");
          if (s.startsWith(" ")) { pendingSpace = true; s = s.slice(1); }
        }
        if (!s) continue;
        const tail = !pre && s.endsWith(" ");
        if (tail) s = s.slice(0, -1);
        const prev = pieces.at(-1);
        if (pendingSpace && !breaks && prev && !prev.fixed && !space.test(prev.text.at(-1))) prev.text += " ";
        pendingSpace = tail;
        flush();
        const font = node.font ?? baseFont;
        if (font.length > 512 || fonts.add(font).size > 256) limit("font names");
        push(s, font, false);
        if (s.trim()) visible = true;
      }
    }
    function pop() {
      const x = stack.pop();
      if (x.hidden) return;
      if (x.block) line(false, x.name === "tr" || x.name === "table");
      if (x.boundary) hard = true;
    }
    function close(names, stop) {
      for (let i = stack.length - 1; i; i--) {
        const tag = stack[i].name;
        if (names.includes(tag)) { while (stack.length > i) pop(); return; }
        if (stop && stop.includes(tag)) return;
      }
    }
    function enter(t) {
      const parent = top(), a = t.attrs, tag = t.name;
      const node = { name: tag, parent, id: a.id, classes: a.class ? new Set(a.class.split(/\s+/)) : null };
      node.hidden = parent.hidden || tag === "head" || SKIP.has(tag) || "hidden" in a ||
        /^true$/i.test(a["aria-hidden"]) || (parent.closed && tag !== "summary");
      node.closed = tag === "details" && !("open" in a);
      if (!node.hidden) {
        const css = resolve(node, a);
        node.hidden = css.display === "none" || /^(?:hidden|collapse)$/.test(css.visibility) || css["mso-hide"] === "all";
        if (!node.hidden) {
          const face = (tag === "font" || tag === "basefont") && a.face ? family(a.face) : "";
          if (tag === "basefont" && face) baseFont = face;
          const font = css["font-family"] || css["mso-ascii-font-family"] || face;
          node.font = !font || /^(?:inherit|unset)$/i.test(font) ? parent.font : /^(?:initial|revert)$/i.test(font) ? "" : font;
          node.first = tag === "pre" || tag === "textarea";
          node.white = node.first || tag === "xmp" ? "pre" : parent.white;
          if (css["white-space"] && css["white-space"] !== "inherit") node.white = css["white-space"];
          node.block = css.display ? /^(?:block|list-item|table|table-row|flex|grid|flow-root)$/.test(css.display) : BLOCK.has(tag);
          node.boundary = tag === "a" || tag === "td" || tag === "th";
          if (node.boundary) hard = true;
          if (node.block) line(false);
          if (tag === "br") line(true);
          node.row = tag === "tr" || tag === "table" ? { count: 0, start: pieces.length } : parent.row;
          if ((tag === "td" || tag === "th") && node.row && node.row.count++) {
            pendingSpace = false;
            if (!forced && pieces.length > node.row.start) breaks = 0;
            flush();
            push("\t", "", true);
          }
          if (t.raw) text(tag === "xmp" ? t.raw : unescapeText(t.raw, xml), node);
        }
      }
      if (!t.empty) {
        if (stack.length > 256) limit("nesting");
        stack.push(node);
      }
    }
    for (const t of scan(src, xml, limit)) {
      // In fragments, body and html rules still apply even when the start tags were omitted.
      if (!xml && !t.close && (t.name || t.text.trim())) {
        if (stack.length === 1 && t.name !== "html") enter({ name: "html", attrs: {} });
        if (top().name === "head" && !HEAD.has(t.name)) pop();
        if (top().name === "html" && !HEAD.has(t.name) && !["html", "head", "body"].includes(t.name)) enter({ name: "body", attrs: {} });
      }
      if (t.text !== undefined) {
        if (!top().hidden) text(t.literal ? t.text : unescapeText(t.text, xml), top());
        continue;
      }
      const tag = t.name;
      if (t.close) { close([tag]); continue; }
      if (!xml) {
        if (BLOCK.has(tag)) close(["p"], ["td", "th", "table", "div"]);
        if (tag === "li") close(["li"], ["ul", "ol"]);
        if (tag === "tr") close(["tr"], ["table"]);
        if (tag === "td" || tag === "th") close(["td", "th"], ["tr", "table"]);
        if (tag === "dt" || tag === "dd") close(["dt", "dd"], ["dl"]);
        if (tag === "body") close(["head"]);
      }
      enter(t);
    }
    if (!visible) fail("nottext", "no visible HTML text");
    if (forced) { flush(); push("", "", true); }
    return { pieces, encoding, warnings: [...warnings] };
  }

  const api = { read };
  root.KhmercodeHTML = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
