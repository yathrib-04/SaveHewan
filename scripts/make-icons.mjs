// Draws the "Weather" app icon (sun behind a cloud) as PNG with no dependencies.
// Run: node scripts/make-icons.mjs
import fs from 'node:fs';
import zlib from 'node:zlib';

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const s = size / 512;
  const circles = [[220, 300, 78], [300, 270, 100], [372, 318, 66]];
  const mix = (a, b, t) => a + (b - a) * t;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const X = x / s, Y = y / s;
      // sky gradient background
      let r = mix(110, 70, Y / 512), g = mix(170, 130, Y / 512), b = mix(230, 205, Y / 512);
      // sun
      const ds = Math.hypot(X - 200, Y - 200) - 80;
      if (ds < 0) { r = 250; g = 196; b = 60; } else if (ds < 1.5) { const t = ds / 1.5; r = mix(250, r, t); g = mix(196, g, t); b = mix(60, b, t); }
      // cloud = union of circles + base rectangle
      let dc = Math.min(...circles.map(([cx, cy, cr]) => Math.hypot(X - cx, Y - cy) - cr));
      if (X > 150 && X < 430 && Y > 300 && Y < 384) dc = Math.min(dc, -Math.min(X - 150, 430 - X, Y - 300, 384 - Y));
      if (dc < 0) { r = 255; g = 255; b = 255; } else if (dc < 1.5) { const t = dc / 1.5; r = mix(255, r, t); g = mix(255, g, t); b = mix(255, b, t); }
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const n of [192, 512, 180]) fs.writeFileSync(`public/icons/${n === 180 ? 'apple-touch-icon' : 'icon-' + n}.png`, png(n));
fs.writeFileSync('public/icons/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#5B9BD5"/><circle cx="200" cy="200" r="80" fill="#FAC43C"/><path fill="#fff" d="M150 384h280v-66a66 66 0 0 0-36-59 100 100 0 0 0-186-6 78 78 0 0 0-58 61z"/></svg>`);
console.log('icons written');
