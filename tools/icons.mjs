// Minimalist 7-tick rest gauge emblem on deep moss green (#1E322C) with warm paper (#F8F6EF) & terracotta (#B86B4B).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const rOuter = n * 0.34;
  const rInner = n * 0.285;
  const barH = Math.max(2, n * 0.032);
  const barGap = n * 0.056;
  const barWidths = [0.22, 0.30, 0.26, 0.18, 0.24, 0.14, 0.20];
  const topY = cy - ((barWidths.length - 1) * barGap) / 2;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      let color = 0x1e322c;

      // Subtle outer ring
      if (dist >= rInner && dist <= rOuter) {
        color = 0x2f4d43;
      }

      // 7 horizontal Muji gauge bars centered inside
      for (let i = 0; i < barWidths.length; i++) {
        const by = topY + i * barGap;
        if (Math.abs(y + 0.5 - by) <= barH / 2) {
          const bw = n * barWidths[i];
          const xStart = cx - n * 0.16;
          if (x + 0.5 >= xStart && x + 0.5 <= xStart + bw) {
            color = i < 2 ? 0xd08565 : 0xf8f6ef;
          }
        }
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
