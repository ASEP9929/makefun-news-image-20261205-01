// THE WORLD TODAY — front page for Saturday 5 December 2026.
// Pure Node 22, standard library only. Draws a 1024x1024 PNG newspaper
// front page summarising the day's real world news and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png (default: out/entry.png).
// Deterministic: every pixel comes from constants in this file, PNG
// encoding is fixed, so two runs write byte-identical output.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

const PAPER: RGBA = [248, 243, 232, 255];
const INK: RGBA = [24, 24, 24, 255];
const RED: RGBA = [172, 32, 32, 255];
const BLUE: RGBA = [28, 62, 118, 255];
const GOLD: RGBA = [168, 124, 32, 255];
const GREY: RGBA = [104, 99, 88, 255];
const LIGHT: RGBA = [232, 224, 206, 255];
const GREEN: RGBA = [34, 110, 64, 255];

type RGBA = [number, number, number, number];

const buf = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) {
  buf[i * 4] = PAPER[0];
  buf[i * 4 + 1] = PAPER[1];
  buf[i * 4 + 2] = PAPER[2];
  buf[i * 4 + 3] = 255;
}

function set(x: number, y: number, c: RGBA): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 4;
  buf[o] = c[0];
  buf[o + 1] = c[1];
  buf[o + 2] = c[2];
  buf[o + 3] = 255;
}

function rect(x: number, y: number, w: number, h: number, c: RGBA): void {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++) set(i, j, c);
}

function hline(x: number, y: number, w: number, c: RGBA): void {
  rect(x, y, w, 1, c);
}

function vline(x: number, y: number, h: number, c: RGBA): void {
  rect(x, y, 1, h, c);
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGBA): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    set(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGBA): void {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r) set(cx + x, cy + y, c);
}

function ring(cx: number, cy: number, r: number, c: RGBA): void {
  for (let a = 0; a < 360; a++) {
    const t = (a * Math.PI) / 180;
    set(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)), c);
  }
}

// 5x7 bitmap font. Each glyph is 7 rows; each row is a 5-bit number,
// bit 4 is the leftmost pixel. Uppercase + digits + punctuation only:
// the whole page is set in capitals, as a newspaper front page is.
const FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 27, 17],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 6, 8, 16, 31],
  "3": [31, 2, 4, 2, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 2, 12],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 12, 12],
  ",": [0, 0, 0, 0, 12, 4, 8],
  ":": [0, 12, 12, 0, 12, 12, 0],
  ";": [0, 12, 12, 0, 12, 4, 8],
  "!": [4, 4, 4, 4, 4, 0, 4],
  "?": [14, 17, 1, 2, 4, 0, 4],
  "-": [0, 0, 0, 31, 0, 0, 0],
  "'": [4, 4, 8, 0, 0, 0, 0],
  '"': [10, 10, 10, 0, 0, 0, 0],
  "(": [2, 4, 8, 8, 8, 4, 2],
  ")": [8, 4, 2, 2, 2, 4, 8],
  "/": [1, 1, 2, 4, 8, 16, 16],
  "%": [25, 25, 2, 4, 8, 19, 19],
  $: [4, 15, 20, 14, 5, 30, 4],
  "&": [12, 18, 20, 8, 21, 18, 13],
  "+": [0, 4, 4, 31, 4, 4, 0],
  "=": [0, 0, 31, 0, 31, 0, 0],
  "*": [0, 4, 21, 14, 21, 4, 0],
  "#": [10, 10, 31, 10, 31, 10, 10],
  "•": [0, 4, 14, 14, 4, 0, 0],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(s: string, x: number, y: number, scale: number, c: RGBA): void {
  const up = s.toUpperCase();
  for (let i = 0; i < up.length; i++) {
    const g = FONT[up[i]] ?? FONT["?"];
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      for (let col = 0; col < 5; col++) {
        if ((row >> (4 - col)) & 1) {
          rect(x + i * 6 * scale + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
  }
}

function drawTextCentered(s: string, cx: number, y: number, scale: number, c: RGBA): void {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}

function wrapText(s: string, maxW: number, scale: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (textWidth(trial, scale) <= maxW || !cur) cur = trial;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function paragraph(
  s: string,
  x: number,
  y: number,
  maxW: number,
  scale: number,
  c: RGBA,
  lineH: number,
): number {
  const lines = wrapText(s, maxW, scale);
  for (let i = 0; i < lines.length; i++)
    drawText(lines[i], x, y + i * lineH, scale, c);
  return y + lines.length * lineH;
}

// ---- page frame ----
rect(14, 14, W - 28, H - 28, INK);
rect(18, 18, W - 36, H - 36, PAPER);
rect(24, 24, W - 48, 2, INK);
rect(24, H - 26, W - 48, 2, INK);

// ---- masthead ----
drawTextCentered("THE WORLD TODAY", W / 2, 44, 9, INK);
drawTextCentered(
  "SATURDAY, 5 DECEMBER 2026  •  ONE DAY, ONE PAGE",
  W / 2,
  118,
  2,
  BLUE,
);
hline(40, 148, W - 80, INK);
hline(40, 152, W - 80, INK);

// ---- lead story: BITCOIN ----
const LX = 40;
const LW = 600;
drawText("BITCOIN CRASHES", LX, 176, 5, RED);
drawText("BELOW $50,000", LX, 216, 5, RED);
hline(LX, 258, LW, RED);
rect(LX, 258, LW, 3, RED);
drawText(
  "CRYPTO FEAR HITS RECORD LOW AS",
  LX,
  276,
  2,
  INK,
);
drawText(
  "ENCRYPTION-SECURITY WORRIES SPREAD",
  LX,
  294,
  2,
  INK,
);
paragraph(
  "THE WORLD'S BIGGEST CRYPTOCURRENCY FELL BELOW $50,000 ON SATURDAY AS " +
    "TRADERS FRETTED OVER ENCRYPTION SECURITY. THE SELL-OFF DEEPENED A " +
    "WEEK OF LOSSES ACROSS DIGITAL ASSETS, WITH FEAR GAUGES AT RECORD LOWS.",
  LX,
  322,
  LW,
  2,
  INK,
  15,
);

// price chart, right of the lead text
const CX = 680;
const CY = 176;
const CW = 304;
const CH = 210;
rect(CX, CY, CW, CH, LIGHT);
rect(CX, CY, CW, 2, INK);
rect(CX, CY + CH - 2, CW, 2, INK);
rect(CX, CY, 2, CH, INK);
rect(CX + CW - 2, CY, 2, CH, INK);
drawText("$58K", CX + 8, CY + 8, 1, GREY);
drawText("$50K", CX + 8, CY + CH - 26, 1, GREY);
const pts: Array<[number, number]> = [
  [CX + 16, CY + 24],
  [CX + 60, CY + 40],
  [CX + 104, CY + 34],
  [CX + 148, CY + 70],
  [CX + 192, CY + 96],
  [CX + 236, CY + 130],
  [CX + 288, CY + 168],
];
for (let i = 0; i < pts.length - 1; i++) {
  const [x0, y0] = pts[i];
  const [x1, y1] = pts[i + 1];
  line(x0, y0, x1, y1, RED);
  line(x0, y0 + 1, x1, y1 + 1, RED);
  line(x0, y0 - 1, x1, y1 - 1, RED);
}
for (const [px2, py2] of pts) circle(px2, py2, 4, RED);
hline(CX + 16, CY + 150, CW - 32, RED);
drawText("-14% IN A WEEK", CX + 16, CY + 160, 1, RED);
drawText("BTC / USD", CX + 190, CY + 160, 1, GREY);

// ---- divider under lead ----
hline(40, 408, W - 80, INK);
hline(40, 412, W - 80, INK);

// ---- middle row: two stories ----
const MY = 430;
const COLW = 452;
const GAP = 40;

// Gaza
drawText("GAZA FORCE TO", 40, MY, 3, INK);
drawText("DEPLOY IN 60 DAYS", 40, MY + 28, 3, INK);
hline(40, MY + 58, COLW, BLUE);
rect(40, MY + 58, COLW, 2, BLUE);
paragraph(
  "A 500-STRONG FOREIGN PEACEKEEPING FORCE WILL DEPLOY TO GAZA WITHIN TWO " +
    "MONTHS, WITH MOROCCAN AND UGANDAN TROOPS NAMED. ISRAEL SIGNED THE " +
    "STATUS-OF-FORCES DEAL FOR THE INTERNATIONAL STABILISATION FORCE.",
  40,
  MY + 70,
  COLW,
  2,
  INK,
  15,
);
// small dove / olive branch mark: circle + branch lines
circle(430, MY + 190, 26, BLUE);
ring(430, MY + 190, 26, PAPER);
drawText("ISF", 414, MY + 182, 2, PAPER);
drawText("500 TROOPS", 40, MY + 190, 2, BLUE);

// Kyiv
const KX = 40 + COLW + GAP;
drawText("KYIV MALL HIT,", KX, MY, 3, INK);
drawText("4 KILLED", KX, MY + 28, 3, INK);
hline(KX, MY + 58, COLW, RED);
rect(KX, MY + 58, COLW, 2, RED);
paragraph(
  "FOUR PEOPLE DIED WHEN A MISSILE STRUCK A SHOPPING MALL IN KYIV, THE " +
    "THIRD STRAIGHT DAYTIME RAID ON THE CAPITAL. EARLIER STRIKES IN THE " +
    "WEEK KILLED EIGHT AND DAMAGED THE GERMAN EMBASSY.",
  KX,
  MY + 70,
  COLW,
  2,
  INK,
  15,
);
// warning triangle mark
for (let i = 0; i < 26; i++) {
  line(920 - i, MY + 168 + i, 920 + i, MY + 168 + i, RED);
}
drawText("!", 916, MY + 176, 3, PAPER);
drawText("3RD DAYTIME RAID", KX, MY + 190, 2, RED);

// ---- divider above bottom row ----
hline(40, 668, W - 80, INK);

// ---- bottom row: three stories ----
const BY = 686;
const BW = 296;
const BGAP = 24;

// Lebanon
drawText("LEBANON BLAST", 40, BY, 2, INK);
drawText("WOUNDS 3 SOLDIERS", 40, BY + 18, 2, INK);
hline(40, BY + 40, BW, INK);
paragraph(
  "A GRENADE ATTACK INJURED THREE SOLDIERS AMID HEZBOLLAH PROTESTS IN " +
    "LEBANON, RAISING FEARS OF FRESH UNREST.",
  40,
  BY + 50,
  BW,
  2,
  INK,
  15,
);

// Cuba
const CUX = 40 + BW + BGAP;
drawText("CUBA PROTESTS JET", CUX, BY, 2, INK);
drawText("OVER HAVANA", CUX, BY + 18, 2, INK);
hline(CUX, BY + 40, BW, INK);
paragraph(
  "HAVANA CONDEMNED A 'FLAGRANT' AIRSPACE VIOLATION AFTER A MILITARY JET " +
    "FLEW OVER THE CAPITAL, IN A SHARP DIPLOMATIC PROTEST.",
  CUX,
  BY + 50,
  BW,
  2,
  INK,
  15,
);

// Bolton / Fort Hood
const BOX = CUX + BW + BGAP;
drawText("BOLTON JAILED", BOX, BY, 2, INK);
drawText("6 MONTHS", BOX, BY + 18, 2, INK);
hline(BOX, BY + 40, BW, INK);
paragraph(
  "EX-TRUMP ADVISER JOHN BOLTON WAS SENTENCED TO SIX MONTHS IN PRISON. " +
    "THE US SUPREME COURT WILL NOT STOP THE FORT HOOD ATTACKER'S " +
    "EXECUTION, SET FOR SATURDAY.",
  BOX,
  BY + 50,
  BW,
  2,
  INK,
  15,
);

// ---- ticker ----
const TY = 868;
rect(40, TY, W - 80, 72, INK);
drawText("ALSO TODAY:", 56, TY + 10, 2, GOLD);
paragraph(
  "RBI LIFTS RATE TO 6%  •  CHESS: GUKESH-SINDAROV GAME 9 DRAWN, " +
    "SINDAROV LEADS BY 2  •  KIM ENDS CHINA VISIT  •  VANCE IN GULF ON " +
    "IRAN OUTREACH",
  56,
  TY + 30,
  W - 112,
  2,
  PAPER,
  14,
);

// ---- footer ----
drawTextCentered(
  "THE WORLD TODAY  •  SATURDAY, 5 DECEMBER 2026  •  WORLD SOIL DAY",
  W / 2,
  962,
  2,
  GREY,
);
drawTextCentered(
  "ONE DAY'S NEWS, ONE PAGE  •  SOURCES: WSJ, AL JAZEERA, BBC, REUTERS",
  W / 2,
  984,
  1,
  GREY,
);

// ---- PNG encoding (fixed, deterministic) ----
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    Buffer.from(buf.buffer, y * W * 4, W * 4).copy(
      raw,
      y * (1 + W * 4) + 1,
    );
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.png`, encodePNG());
