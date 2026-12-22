// Synthetic PDFs. Offsets and lengths count bytes in the PDF's single-byte encoding.
function pdf(text, { font = "Helvetica", encoding = "/WinAnsiEncoding", marked = false } = {}) {
  const pages = Array.isArray(text) ? text : [text];
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count " + pages.length + " /Kids [" + pages.map((_, i) => (4 + i * 2) + " 0 R").join(" ") + "] >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /" + font + " /Encoding " + encoding + " >>"];
  for (const s of pages) {
    const stream = marked ? "BT /F 12 Tf 50 700 Td " + s + " ET" : s ? "BT /F 12 Tf 50 700 Td <" + Buffer.from(s, "latin1").toString("hex") + "> Tj ET" : "";
    objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F 3 0 R >> >> /Contents " +
      (objects.length + 2) + " 0 R >>", "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");
  }
  let file = "%PDF-1.7\n", xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  objects.forEach((obj, i) => {
    xref += String(file.length).padStart(10, "0") + " 00000 n \n";
    file += (i + 1) + " 0 obj\n" + obj + "\nendobj\n";
  });
  return new TextEncoder().encode(file + xref + "trailer\n<< /Size " + (objects.length + 1) +
    " /Root 1 0 R >>\nstartxref\n" + file.length + "\n%%EOF\n");
}
module.exports = { pdf };
