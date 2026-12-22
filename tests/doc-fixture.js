const u16 = n => [n & 255, n >>> 8 & 255], put = (b, i, n) => b.writeUInt32LE(n >>> 0, i);
const short = (b, i, n) => b.writeUInt16LE(n, i);
const font = n => [0x4F, 0x4A, ...u16(n), 0x51, 0x4A, ...u16(n)];

// Synthetic CFB v3. The table stream can occupy regular sectors or the root's mini stream.
function fixture(runs, { mini = false, zero = false, paraStyle = 0, flags = 0 } = {}) {
  const b = Buffer.alloc((mini ? 14 : 19) * 512), sector = n => b.subarray((n + 1) * 512);
  b.set([208, 207, 17, 224, 161, 177, 26, 225]);
  for (const [i, n] of [[24, 62], [26, 3], [28, 65534], [30, 9], [32, 6]]) short(b, i, n);
  for (const [i, n] of [[44, 1], [48, 1], [56, 4096], [60, mini ? 12 : -2], [64, +mini], [68, -2]]) put(b, i, n);
  b.fill(255, 76, 512); put(b, 76, 0);
  const fat = sector(0), dir = sector(1), data = sector(2), table = sector(10);
  fat.fill(255, 0, 512); put(fat, 0, -3); put(fat, 4, -2);
  function chain(buf, start, n) {
    for (let i = start; i < start + n; i++) put(buf, i * 4, i + 1 === start + n ? -2 : i + 1);
  }
  chain(fat, 2, 8); chain(fat, 10, mini ? 2 : 8);
  if (mini) { put(fat, 48, -2); sector(12).fill(255); chain(sector(12), 0, 16); }
  function entry(i, name, sec, len) {
    const n = i * 128; short(dir, n + 64, dir.write(name, n, "utf16le") + 2);
    dir[n + 66] = i ? 2 : 5; dir[n + 67] = 1;
    put(dir, n + 68, -1); put(dir, n + 72, i === 1 ? 2 : -1); put(dir, n + 76, i ? -1 : 1);
    put(dir, n + 116, sec); put(dir, n + 120, len);
  }
  entry(0, "Root Entry", mini ? 10 : -2, mini ? 1024 : 0);
  entry(1, "WordDocument", 2, 4096); entry(2, zero ? "0Table" : "1Table", mini ? 0 : 10, mini ? 1024 : 4096);
  for (const [i, n] of [[0, 0xA5EC], [2, 0xC1], [10, flags | (zero ? 0 : 512)], [32, 14], [62, 22], [152, 93]]) short(data, i, n);
  const part = (index, start, size) => { put(data, 154 + index * 8, start); put(data, 158 + index * 8, size); };
  const names = ["Times New Roman", "Limon S1", "Khek Battambang"];
  let at = 4; short(table, 0, names.length);
  for (const name of names) {
    const len = 42 + 2 * name.length;
    table[at] = len - 1; table.write(name, at + 40, "utf16le"); at += len;
  }
  part(15, 0, at);

  // Style zero supplies the default font. Paragraph style one and character style two override it.
  const sh = 256;
  short(table, sh, 18); short(table, sh + 2, 3); short(table, sh + 4, 10);
  at = sh + 20;
  for (let j = 0; j < 3; j++) {
    const paragraph = j < 2;
    const props = [...(paragraph ? [2, 0, 0, 0] : []), 8, 0, ...font(j)];
    const size = 14 + props.length;
    short(table, at, size); short(table, at + 4, (j === 1 ? 0 : 0xFFF0) | (paragraph ? 1 : 2));
    short(table, at + 6, paragraph ? 2 : 1); table.set(props, at + 16); at += size + 2;
  }
  part(1, sh, at - sh);

  const first = 1024, chp = 3072, pap = 3584, count = runs.length;
  let cp = 0, fc = first;
  const clx = 640, length = 4 + 12 * count;
  part(33, clx, length + 5); table[clx] = 2; put(table, clx + 1, length);
  for (let i = 0; i < runs.length; i++) {
    const { text, wide, props = [] } = runs[i];
    put(table, clx + 5 + i * 4, cp);
    put(table, clx + 5 + 4 * (count + 1) + i * 8 + 2, wide ? fc : 0x40000000 | fc * 2);
    put(data, chp + i * 4, fc);
    if (props.length) {
      const offset = 128 + 32 * i;
      data[chp + 4 * (count + 1) + i] = offset / 2;
      data[chp + offset] = props.length; data.set(props, chp + offset + 1);
    }
    fc += data.write(text, fc, wide ? "utf16le" : "latin1");
    cp += text.length;
  }
  put(table, clx + 5 + 4 * count, cp);
  put(data, 24, first); put(data, 28, fc); put(data, 76, cp);
  put(data, chp + count * 4, fc); data[chp + 511] = count;
  put(data, pap, first); put(data, pap + 4, fc); data[pap + 8] = 32;
  data[pap + 64] = 2; short(data, pap + 65, paraStyle); data[pap + 511] = 1;
  for (const [offset, index, number] of [[512, 12, 6], [528, 13, 7]]) {
    part(index, offset, 12); put(table, offset, first); put(table, offset + 4, fc); put(table, offset + 8, number);
  }
  return { b, data, dir, table, fat };
}

module.exports = { u16, put, short, font, fixture };
