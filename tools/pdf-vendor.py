"""Rebuild the browser and Node text extractor from a local pdfjs-dist-6.5.438.tgz."""
import base64
import hashlib
from pathlib import Path
import sys
import tarfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = "6.5.438"
DIGEST = "vg8Pw1x+AFKy4AMDvhuWl5cOYV8d698UoEANoFFhc79hqXDnZQqnOXoxw3HG907WHOg1JYOvLhP756boddFxpA=="


def once(text, old, new):
    if text.count(old) != 1:
        raise SystemExit("A patch no longer fits PDF.js: " + old[:120])
    return text.replace(old, new)


def build(read):
    dest = ROOT / "vendor"
    dest.mkdir(exist_ok=True)
    (dest / "PDFJS-LICENSE.txt").write_bytes(read("LICENSE"))
    chunks = [
        "// Mozilla PDF.js " + VERSION + " (Apache-2.0). See PDFJS-LICENSE.txt.",
        "// Modified by Khmercode for offline text extraction, original font names, legacy codes, and the place of each character.",
    ]
    for name in ("pdf.worker", "pdf"):
        source = read("build/" + name + ".min.mjs").decode("utf8")
        # Classic scripts work directly from a file URL. Use the bundled in-process
        # worker. No rendering, canvas, external resources, or dynamic modules.
        assert source.count("export{") == 1
        source = source.split("export{")[0].replace("import.meta.url", '"file:///pdf.js"')
        # Keep PDF.js's map caches local on engines such as Node 24 that lack
        # getOrInsertComputed. Never change the host application's prototypes.
        # The same goes for Math.sumPrecise. Without it, PDF.js gives up on a font halfway and says nothing: the letters of
        # a font drawn on 2,048 units then count as twice as wide. It sums lengths and widths, so a plain sum is enough.
        source = """const Math = globalThis.Math.sumPrecise ? globalThis.Math :
  Object.assign(Object.create(globalThis.Math), { sumPrecise(xs) { let sum = 0; for (const x of xs) sum += x; return sum; } });
const Map = globalThis.Map.prototype.getOrInsertComputed ? globalThis.Map :
  class extends globalThis.Map {
    getOrInsertComputed(key, create) {
      if (!this.has(key)) this.set(key, create(key));
      return this.get(key);
    }
  };
""" + source
        if name == "pdf.worker":
            # Browsers print Khmer clusters as several glyphs and put their
            # Unicode spelling in the marked span. Carry short replacements only.
            source = once(source, 'type:"beginMarkedContentProps",id:Number.isInteger(e)',
                          'type:"beginMarkedContentProps",actualText:(d=>typeof d==="string"&&d.length<=128?stringToPDFString(d):null)(y[1]instanceof Dict?y[1].get("ActualText"):null),id:Number.isInteger(e)')
            # Node 24 and older browsers do not provide Uint8Array.toHex.
            source = once(source, "[a.toHex(),n?.toHex()??null]",
                          '[a,n].map(v=>v?Array.from(v,x=>x.toString(16).padStart(2,"0")).join(""):null)')
            # For these legacy subsets the text layer can contain misleading Latin,
            # control or whitespace values. Carry a reversible nonspace token through
            # the PDF text geometry pass. Never substitute arbitrary U+FFFD globally.
            source = once(source, "this.differences=a.differences;", r"""
this.kcMode=/^(?:[A-Z]{6}\+)?Wt(?:Ca(?:Noto|Formal|RoundedScript|SongHa)|LCCaLimon)\w*?0[12]/i.test(this.name) ? "meps" :
  /^(?:[A-Z]{6}\+)?AksarJhar$/i.test(this.name) && /^Identity-[HV]$/.test(a.cidEncoding) ? "aksar" : "";
if(this.kcMode==="aksar")this.kcGids=a.cidToGidMap;
// Only these subsets need an embedded-program identifier. Keep the original
// encoding available when the program is missing or a different version.
// The damaged Noto text maps in 22-1963CA repeat whole clusters on a
// single glyph. Require the observed encoding, a broken map, and exact ink.
const kcNoto=a.cidEncoding==="Identity-H" &&
  /^[A-Z]{6}\+NotoSansKhmer-(?:Regular|SemiBold|Bold|Light)$/.test(this.name) &&
  [52,66,80].some(g=>a.toUnicode?.get(g)==="\ufffd");
const kcAksar=/^(?:[A-Z]{6}\+)?AksarJhar$/i.test(this.name);
const kcText=/^(?:[A-Z]{6}\+)?CAKText1$/i.test(this.name) && a.cidEncoding==="Identity-H";
if(kcNoto || kcAksar || kcText || (/^(?:[A-Z]{6}\+)?Moolkhom-a$/i.test(this.name) &&
   a.firstChar===1 && a.lastChar===2 && a.differences?.get(1)==="g25" &&
   a.differences?.get(2)==="g29" && a.toUnicode?.get(1)==="R" && a.toUnicode?.get(2)==="b")){
  const raw=t?.bytes;
  if(raw && t.start===0 && t.end>0 && t.end<=raw.length && t.end<=1048576)
    this.kcProgram=Array.from(calculateSHA256(raw,0,t.end),x=>x.toString(16).padStart(2,"0")).join("");
  if(kcAksar){
    this.kcSpace=[
      "706876bf5ddd174a69e0d3fe025cffcc8a5e38f65af6590bee7e269dec23bd68",
      "27683b1b1193a54affcc95dd8a206412b0dec4d10fbd3f67ec81015f9dfeee86"
    ].includes(this.kcProgram)?1:3;
    this.kcApple=[
      "fc797f3875c5de68e8a46c80b12cc05507bd0cd6ebf65f8d83ee1ed0b8f37c25",
      "547f0e3c060e50fc55a200ce4ac7fc342fed54dd0ccb81e2caad33db7cbefa35"
    ].includes(this.kcProgram);
  }
  this.kcDigit=kcText && this.kcProgram==="b5852315d919071330c1d7b0f9cefa30d51cb927ab21216d83e91791d790f717";
  if(kcNoto && [
    "b9ba31bf9235f18b6a18e77888974c4991fba8654f90b684308e3e42f352603f",
    "8a0926e7a42da8f64c329b555c67ad6e834962167494d9c6c3b95c41d4a100ea",
    "d229fa2e531abff1fcf57f2528a7adf2f72664fef4d378d27a5085224d7dddc6",
    "212693d5972419b9823ae1ff27dc97e832d4b1640c4304d1bd45f59c743328b9"
  ].includes(this.kcProgram)){
    this.kcMode="notoKhmer";
    this.kcGids=a.cidToGidMap;
  }
}
this.differences=a.differences;""")
            source = once(source, "r=new fonts_Glyph(this.fontExtraProperties,e,u,l,c,n,o,s,t,f,m);", """
if(this.kcDigit && e===15 && l==="\\u0018")l="1";
if(this.kcApple && l==="\\uf8ff")l="\\ue1b1";
if(this.kcMode==="meps")l=e<=255?String.fromCharCode(0xe000+e):"\\ufffd";
if(this.kcMode==="aksar"){
  const gid=this.kcGids?.get(e)??e;
  l=gid===this.kcSpace?" ":gid>=0&&gid<256?String.fromCharCode(0xe100+gid):"\\ufffd";
}
if(this.kcMode==="notoKhmer"){
  const gid=this.kcGids?.get(e)??e;
  l=gid===3?" ":gid>0&&gid<=336?String.fromCharCode(0xe200+gid):"\\ufffd";
}
r=new fonts_Glyph(this.fontExtraProperties,e,u,l,c,n,o,s,t,f,m);""")
            # The layer of a corrected copy writes its own spaces, and its breaks with no width are part of the text.
            source = once(source, "if(l.isInvisibleFormatMark)continue;", 'if(l.isInvisibleFormatMark&&a.name!=="KhmerLayer")continue;')
            source = once(source, "function addFakeSpaces(e,t,a){", 'function addFakeSpaces(e,t,a){if(D.font?.name==="KhmerLayer"&&k.str.length)return!1;')
            # Where each character of an item is drawn, from its start to its end, and at what size, as
            # [length, x, y, end x, end y, size] in turn, for the corrected copy (js/pdf-write.js).
            # A space the library adds has no place of its own.
            source = once(source, "const u=ensureTextContentItem();l.isZeroWidthDiacritic", "const u=ensureTextContentItem(),kcT=getCurrentTextTransform();l.isZeroWidthDiacritic")
            source = once(source, 'if(saveLastChar(d)){u.str.push(" ");', 'if(saveLastChar(d)){u.str.push(" ");(u.kcAt||=[]).push(1,NaN,NaN,NaN,NaN,NaN);')
            source = once(source, "m||u.str.push(d);", "if(!m){const kcE=getCurrentTextTransform();u.str.push(d);(u.kcAt||=[]).push(d.length,kcT[4],kcT[5],kcE[4],kcE[5],Math.hypot(kcT[2],kcT[3]))}")
            source = once(source, 'if(k.initialized){resetLastChars();k.str.push(" ");', 'if(k.initialized){resetLastChars();k.str.push(" ");(k.kcAt||=[]).push(1,NaN,NaN,NaN,NaN,NaN);')
            source = once(source, "return{str:a.str,dir:a.dir,width:Math.abs(e.totalWidth),", "return{str:a.str,places:a.str===t?e.kcAt:null,dir:a.dir,width:Math.abs(e.totalWidth),")
            source = once(source, "k.initialized=!1;k.str.length=0}}", "k.initialized=!1;k.str.length=0;k.kcAt=null}}")
            source = once(source, "fontFamily:e.fallbackName,ascent:e.ascent,", """
sourceFont:e.name,legacyMode:e.kcMode,legacyProgram:e.kcProgram,
glyphNames:e.kcMode==="meps"?Array.from({length:256},(_,b)=>e.differences?.get(b)||e.defaultEncoding?.[b]||""):null,
fontFamily:e.fallbackName,ascent:e.ascent,""")
        else:
            source = once(source, 't&&warn("Please use the `legacy` build in Node.js environments.");', '')
        chunks.append('(function () {\n"use strict";\n' + source + "\n})();")
    (dest / "pdf.js").write_text("\n".join(chunks) + "\n", encoding="utf8", newline="\n")


if __name__ == "__main__":
    archive = Path(sys.argv[1])
    if hashlib.sha512(archive.read_bytes()).digest() != base64.b64decode(DIGEST):
        raise SystemExit("Unexpected pdfjs-dist archive")
    with tarfile.open(archive, "r:gz") as package:
        build(lambda name: package.extractfile("package/" + name).read())
