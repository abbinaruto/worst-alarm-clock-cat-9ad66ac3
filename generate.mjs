// World's Worst Alarm Clock: Wake the Cat.
// Original scene drawn pixel by pixel with my own shape helpers, then
// encoded as a PNG with Node's zlib. No captions, no text anywhere:
// a frantic little alarm clock rings its bells off, sweats, waves its
// arms and kicks one leg, while a huge orange cat sleeps blissfully
// through it, one heavy paw parked on the clock's snooze button.
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
function put(x, y, c, a = 1) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  for (let k = 0; k < 3; k++) px[i + k] = px[i + k] * (1 - a) + c[k] * a;
}
function ellipse(cx, cy, rx, ry, color, rot = 0, outline = null) {
  const c = hex(color), o = outline ? hex(outline) : null;
  const cos = Math.cos(rot), sin = Math.sin(rot), R = Math.max(rx, ry) + 3;
  for (let y = cy - R; y < cy + R; y++)
    for (let x = cx - R; x < cx + R; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * cos + dy * sin) / rx, v = (-dx * sin + dy * cos) / ry;
      const d = u * u + v * v;
      if (d <= 1) put(x, y, o && d > 0.93 ? o : c);
    }
}
function rect(x0, y0, x1, y1, color, r = 0, outline = null) {
  const c = hex(color), o = outline ? hex(outline) : null;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const qx = Math.max(x0 + r - x, x - (x1 - r - 1), 0);
      const qy = Math.max(y0 + r - y, y - (y1 - r - 1), 0);
      if (qx * qx + qy * qy > r * r) continue;
      const edge = x - x0 < 5 || x1 - x <= 5 || y - y0 < 5 || y1 - y <= 5;
      put(x, y, o && edge ? o : c);
    }
}
function line(x0, y0, x1, y1, w, color) {
  const c = hex(color), dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy;
  const R = w + 2;
  for (let y = Math.min(y0, y1) - R; y < Math.max(y0, y1) + R; y++)
    for (let x = Math.min(x0, x1) - R; x < Math.max(x0, x1) + R; x++) {
      let t = ((x - x0) * dx + (y - y0) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
      if (ex * ex + ey * ey <= w * w) put(x, y, c);
    }
}
function tri(ax, ay, bx, by, cx, cy, color, outline = null) {
  const c = hex(color);
  const minx = Math.min(ax, bx, cx), maxx = Math.max(ax, bx, cx);
  const miny = Math.min(ay, by, cy), maxy = Math.max(ay, by, cy);
  const s = (x, y, x1, y1, x2, y2) => (x - x2) * (y1 - y2) - (x1 - x2) * (y - y2);
  for (let y = miny; y < maxy; y++)
    for (let x = minx; x < maxx; x++) {
      const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy),
        d3 = s(x, y, cx, cy, ax, ay);
      const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(neg && pos)) put(x, y, c);
    }
  if (outline) { line(ax, ay, bx, by, 4, outline); line(bx, by, cx, cy, 4, outline); line(cx, cy, ax, ay, 4, outline); }
}
function arc(cx, cy, r, a0, a1, w, color) {
  for (let a = a0; a <= a1; a += 0.004)
    ellipse(cx + r * Math.cos(a), cy + r * Math.sin(a), w, w, color);
}

// --- room: night wall, moon window, floor ---
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const t = y / H;
    put(x, y, [29 + 26 * t, 42 + 34 * t, 82 + 42 * t]);
  }
for (let i = 0; i < 90; i++) { // fixed star field, no randomness at run time
  const x = (i * 173 + 41) % W, y = (i * 97 + 23) % 430;
  ellipse(x, y, 3, 3, "#dfe8ff");
}
rect(742, 62, 962, 302, "#16264d", 26, "#8a5a33");
ellipse(878, 138, 46, 46, "#f6e7b8");
ellipse(856, 124, 40, 40, "#16264d");
line(852, 62, 852, 302, 5, "#8a5a33"); line(742, 182, 962, 182, 5, "#8a5a33");
rect(0, 846, W, H, "#5d3d24");
for (let i = 0; i < 6; i++) line(0, 876 + i * 28, W, 876 + i * 28, 3, "#4a2f1a");

// --- bed ---
rect(52, 372, 168, 858, "#7a4a28", 30, "#54331a");
ellipse(110, 368, 62, 42, "#8a5a33", 0, "#54331a");
rect(92, 636, 986, 772, "#f3ead8", 44, "#c9b896");
rect(300, 676, 986, 846, "#2e7f86", 40, "#1f5a60");
for (let i = 0; i < 5; i++) arc(430 + i * 128, 700, 58, 0.15, 2.9, 5, "#256a70");
ellipse(268, 612, 196, 82, "#fffaf0", -0.06, "#d8c9a8");

// --- the cat: enormous, orange, deeply asleep ---
ellipse(688, 596, 322, 196, "#f08c2e", -0.05, "#8a4d14");       // body
ellipse(706, 648, 226, 128, "#ffb45e", -0.05);                  // belly glow
for (let i = 0; i < 5; i++)                                     // back stripes
  ellipse(576 + i * 88, 478 + (i % 2) * 14, 15, 46, "#c96a17", 0.35);
arc(918, 716, 84, -2.4, 0.9, 32, "#f08c2e");                    // tail curl
arc(918, 716, 84, -1.7, -1.1, 34, "#c96a17");
arc(918, 716, 84, -0.4, 0.2, 34, "#c96a17");
ellipse(852, 742, 108, 54, "#f08c2e", -0.25, "#8a4d14");         // hind paw
for (let i = 0; i < 3; i++) line(884 + i * 26, 716, 884 + i * 26, 748, 5, "#8a4d14");
tri(330, 452, 362, 330, 448, 420, "#f08c2e", "#8a4d14");         // ears
tri(512, 408, 596, 322, 606, 452, "#f08c2e", "#8a4d14");
tri(356, 430, 372, 366, 422, 416, "#ffb0a0");
tri(538, 408, 584, 356, 588, 430, "#ffb0a0");
ellipse(468, 528, 162, 142, "#f69a38", 0, "#8a4d14");           // head
ellipse(468, 586, 96, 62, "#ffc98a");                           // muzzle
for (let i = 0; i < 3; i++) line(428 + i * 40, 404, 428 + i * 40, 446, 9, "#c96a17");
arc(392, 522, 34, 0.25, 2.9, 7, "#5d3410");                     // closed eyes,
arc(548, 522, 34, 0.25, 2.9, 7, "#5d3410");                     // curved in bliss
tri(448, 566, 490, 566, 469, 590, "#e56b7f", "#a83a4e");         // nose
arc(440, 592, 28, 0.2, 2.2, 5, "#5d3410");                      // content mouth
arc(498, 592, 28, 0.9, 2.9, 5, "#5d3410");
for (const s of [-1, 1]) for (let i = 0; i < 3; i++)            // whiskers
  line(468 + s * 70, 578 + i * 14, 468 + s * 196, 556 + i * 30, 4, "#fff3e0");
for (const [bx, by, br] of [[360, 300, 20], [322, 248, 28], [272, 182, 38]]) {
  arc(bx, by, br, 0, Math.PI * 2, 5, "#bcd2ff");                // sleep bubbles
  ellipse(bx - br / 3, by - br / 3, 5, 5, "#ffffff");
}

// --- the alarm clock: tiny, frantic, losing ---
const CX = 218, CY = 742;
for (const r of [150, 188, 226]) {                              // ringing arcs
  arc(CX, CY - 40, r, -2.75, -1.95, 8, "#ffd94d");
  arc(CX, CY - 40, r, -1.2, -0.4, 8, "#ffd94d");
}
line(CX - 70, CY + 88, CX - 118, CY + 158, 13, "#8a4d14");      // legs, one
line(CX + 66, CY + 88, CX + 138, CY + 118, 13, "#8a4d14");      // kicking out
ellipse(CX - 126, CY + 164, 30, 15, "#5d3410");
ellipse(CX + 148, CY + 122, 30, 15, "#5d3410");
line(CX - 96, CY + 10, CX - 178, CY - 66, 14, "#8a4d14");       // arms waving
line(CX + 96, CY + 10, CX + 172, CY - 92, 14, "#8a4d14");
ellipse(CX - 186, CY - 76, 24, 24, "#f6e7b8", 0, "#8a4d14");
ellipse(CX + 180, CY - 102, 24, 24, "#f6e7b8", 0, "#8a4d14");
ellipse(CX - 84, CY - 112, 52, 34, "#f2c14e", -0.6, "#8a5a14"); // bells
ellipse(CX + 84, CY - 112, 52, 34, "#f2c14e", 0.6, "#8a5a14");
ellipse(CX, CY, 118, 118, "#d64541", 0, "#7e2220");             // red rim
ellipse(CX, CY, 98, 98, "#fff6e3");                             // face
for (let i = 0; i < 12; i++) {                                  // tick marks
  const a = (i / 12) * Math.PI * 2;
  line(CX + 78 * Math.cos(a), CY + 78 * Math.sin(a),
       CX + 90 * Math.cos(a), CY + 90 * Math.sin(a), 5, "#7e2220");
}
line(CX, CY, CX, CY - 72, 9, "#333333");                        // minute hand: 7:00
line(CX, CY, CX - 40, CY + 40, 11, "#333333");                  // hour hand
ellipse(CX, CY, 12, 12, "#d64541", 0, "#7e2220");
line(CX - 52, CY - 44, CX - 26, CY - 28, 7, "#333333");         // squeezed-shut
line(CX - 52, CY - 12, CX - 26, CY - 28, 7, "#333333");         // straining eyes
line(CX + 52, CY - 44, CX + 26, CY - 28, 7, "#333333");
line(CX + 52, CY - 12, CX + 26, CY - 28, 7, "#333333");
ellipse(CX, CY + 56, 26, 32, "#7e2220");                        // shouting mouth
ellipse(CX, CY + 70, 16, 14, "#e56b7f");
for (const [sx, sy] of [[CX - 150, CY - 150], [CX - 178, CY - 40], [CX + 140, CY + 96]])
  tri(sx, sy - 26, sx - 15, sy + 14, sx + 15, sy + 14, "#7fc4e8"); // sweat drops
rect(CX - 34, CY - 140, CX + 34, CY - 116, "#d64541", 10, "#7e2220"); // snooze bar

// --- the cat's paw, parked heavily on the snooze button ---
ellipse(392, 664, 150, 56, "#f08c2e", 0.42, "#8a4d14");
ellipse(252, 612, 74, 48, "#f69a38", 0.25, "#8a4d14");
for (let i = 0; i < 3; i++) line(206 + i * 34, 584, 200 + i * 34, 622, 6, "#8a4d14");

// --- PNG encode (zlib + CRC32, no dependencies) ---
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const here = dirname(fileURLToPath(import.meta.url));
writeFileSync(join(here, "entry.png"), png);
console.log("entry.png", png.length, "bytes");
