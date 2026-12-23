// Draws a QR code, so a friend next to you can scan the invite link.
// Byte mode, error correction level L, versions 1 to 5 (up to 106 characters).
function drawQR(canvas, text) {
  const bytes = [...new TextEncoder().encode(text)];
  const SIZES = [[19, 7], [34, 10], [55, 15], [80, 20], [108, 26]]; // data and check bytes
  const version = SIZES.findIndex(([data]) => bytes.length + 2 <= data) + 1;
  if (!version) return false;
  const [room, checks] = SIZES[version - 1];
  const size = 17 + version * 4;

  // the message: mode, length, text, padding
  const bits = [];
  const put = (value, count) => { for (let i = count - 1; i >= 0; i -= 1) bits.push((value >> i) & 1); };
  put(4, 4);
  put(bytes.length, 8);
  bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, room * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let i = 0; data.length < room; i += 1) data.push(i % 2 ? 17 : 236);

  // Reed-Solomon check bytes
  const times = (a, b) => { let r = 0; for (let i = 7; i >= 0; i -= 1) { r = (r << 1) ^ (r & 128 ? 285 : 0); if ((b >> i) & 1) r ^= a; } return r & 255; };
  let poly = [1];
  for (let i = 0, root = 1; i < checks; i += 1, root = times(root, 2)) {
    const next = [...poly, 0];
    poly.forEach((v, j) => { next[j + 1] ^= times(v, root); });
    poly = next;
  }
  const rest = [...data, ...Array(checks).fill(0)];
  for (let i = 0; i < room; i += 1) { const lead = rest[i]; poly.forEach((v, j) => { rest[i + j] ^= times(v, lead); }); }
  const stream = [...data, ...rest.slice(room)].flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (b >> i) & 1));

  // the fixed patterns
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  const square = (cx, cy, r, dark) => {
    for (let y = -r; y <= r; y += 1) for (let x = -r; x <= r; x += 1) if (grid[cy + y] && grid[cy + y][cx + x] !== undefined) grid[cy + y][cx + x] = dark(Math.max(Math.abs(x), Math.abs(y))) ? 1 : 0;
  };
  for (let i = 0; i < size; i += 1) grid[6][i] = grid[i][6] = i % 2 ? 0 : 1;
  [[3, 3], [size - 4, 3], [3, size - 4]].forEach(([x, y]) => square(x, y, 4, (d) => d !== 2 && d !== 4));
  if (version > 1) square(size - 7, size - 7, 2, (d) => d !== 1);
  let check = 8 << 10; // level L with mask 0
  for (let i = 14; i >= 10; i -= 1) if ((check >> i) & 1) check ^= 1335 << (i - 10);
  const format = ((8 << 10) | check) ^ 21522;
  for (let i = 0; i < 15; i += 1) {
    const bit = (format >> i) & 1;
    grid[i < 6 ? i : i < 8 ? i + 1 : size - 15 + i][8] = bit;
    grid[8][i < 8 ? size - 1 - i : i < 9 ? 7 : 14 - i] = bit;
  }
  grid[size - 8][8] = 1;

  // the message zigzags up and down in columns of two
  let at = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    const up = ((right + 1) & 2) === 0;
    for (let i = 0; i < size; i += 1) {
      const y = up ? size - 1 - i : i;
      for (const x of [right, right - 1]) if (grid[y][x] === null) { grid[y][x] = (stream[at] || 0) ^ ((x + y) % 2 ? 0 : 1); at += 1; }
    }
  }

  canvas.width = canvas.height = size + 8; // with the quiet edge scanners need
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, size + 8, size + 8);
  pen.fillStyle = "#2d1b3e";
  grid.forEach((row, y) => row.forEach((dark, x) => { if (dark) pen.fillRect(x + 4, y + 4, 1, 1); }));
  return true;
}
