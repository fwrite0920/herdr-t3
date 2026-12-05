// An asciicn frame (its `.ans` export) as one-colour SVG tiles the theme tints: what the mod imports at run time and
// scripts/wallpaper.mjs makes the built-in pictures with. Plain JavaScript, no host calls, so both can run it.
//
// Each glyph is drawn as shapes, never as text: a mod's text collapses runs of spaces and its newlines, and the fonts at
// hand join `##` and `::` into ligatures. The shapes are asciicn's own (lib/ascii/glyphs.ts, MIT, LICENSE-asciicn):
// Braille as its 2×4 dots, blocks, quadrants and shades as rectangles, halftone dots as dots, diagonals as lines.
// Units: a cell is 1 tall and `aspect` wide; a dot's radius is in cell widths, as asciicn has it.
//
// A cell's colour picks a theme colour (an ANSI 16 colour as itself; truecolor by hue, grey as the foreground) and its
// brightness a step of opacity. Cells of one colour and step are one layer, cut into tiles of at most TILE cell heights
// across and down: GPUI rasterises an svg at its drawn size, misplaces one much past 3000 device px, and holds every
// tile's whole area in memory however few dots it has.

// Part of each import's cache key: raise it whenever a frame would convert differently, and every import converts again.
export const VERSION = 2;
const STEPS = [0.18, 0.32, 0.5, 0.75];
// Dense shade rectangles must also fit the host's 1 MiB text-write limit.
const TILE = 40;
// A line's width, in cell heights.
const WEIGHT = 0.14;

const SHAPES = new Map();
const dot = (cx, cy, r) => ({ kind: "dot", cx, cy, r });
const rect = (x, y, w, h) => ({ kind: "rect", x, y, w, h });
const line = (x1, y1, x2, y2) => ({ kind: "line", x1, y1, x2, y2 });
const define = (glyphs, shape) => { for (const g of glyphs) SHAPES.set(g, shape); };

define("█", [rect(0, 0, 1, 1)]);
[..."▁▂▃▄▅▆▇"].forEach((g, i) => define(g, [rect(0, 1 - (i + 1) / 8, 1, (i + 1) / 8)]));
[..."▏▎▍▌▋▊▉"].forEach((g, i) => define(g, [rect(0, 0, (i + 1) / 8, 1)]));
define("▀", [rect(0, 0, 1, 0.5)]);
define("▔", [rect(0, 0, 1, 0.125)]);
define("▐", [rect(0.5, 0, 0.5, 1)]);
define("▕", [rect(0.875, 0, 0.125, 1)]);
// Quadrants by mask: top-left 1, top-right 2, bottom-left 4, bottom-right 8.
[..." ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█"].forEach((g, mask) => {
  if (mask === 0 || mask === 15 || SHAPES.has(g)) return;
  define(g, [0, 1, 2, 3].filter((bit) => mask & (1 << bit)).map((bit) => rect((bit % 2) / 2, Math.floor(bit / 2) / 2, 0.5, 0.5)));
});
// Shades on a 2×4 sub-grid, as terminal fonts draw them.
const shade = (lit) => [0, 1, 2, 3].flatMap((y) => [0, 1].filter((x) => lit(x, y)).map((x) => rect(x / 2, y / 4, 0.5, 0.25)));
define("░", shade((x, y) => (y === 0 && x === 0) || (y === 2 && x === 1)));
define("▒", shade((x, y) => (x + y) % 2 === 0));
define("▓", shade((x, y) => !((y === 1 && x === 1) || (y === 3 && x === 0))));
// Braille: each bit a dot, [row][column].
const BRAILLE_BITS = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
for (let mask = 1; mask < 256; mask++) {
  define(String.fromCodePoint(0x2800 + mask), BRAILLE_BITS.flatMap((bits, row) =>
    bits.flatMap((bit, column) => mask & bit ? [dot(column === 0 ? 0.3 : 0.7, (row + 0.5) / 4, 0.17)] : [])));
}
// Halftone dots, and what Mountain dusk's and Ocean waves' frames use as dots.
for (const [g, r] of Object.entries({ "·": 0.07, "∙": 0.13, "•": 0.24, "⦁": 0.33, "●": 0.42, ".": 0.1, ",": 0.1, "'": 0.1, "`": 0.1, "*": 0.24, "+": 0.24 })) define(g, [dot(0.5, 0.5, r)]);
define("╱/", [line(0, 1, 1, 0)]);
define("╲\\", [line(0, 0, 1, 1)]);
define("╳", [line(0, 1, 1, 0), line(0, 0, 1, 1)]);
define("-~", [line(0, 0.5, 1, 0.5)]);
define("_", [line(0, 0.95, 1, 0.95)]);
define("^", [line(0, 0.7, 0.5, 0.3), line(0.5, 0.3, 1, 0.7)]);
const HALFTONE = new Set("·∙•⦁●");

// Any other glyph (a custom ramp's `#`, `@`) is a round-ended bar standing in the cell, wider and taller the darker it is,
// by its place in this ramp, darkest last: in text cells, half as wide as tall, a dot would leave rows of stripes.
// shortcut: the glyph's own outline is lost; draw letters as paths if someone imports a frame where it matters.
const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const INKED_CACHE = new Map();
const inked = (g) => {
  let hit = INKED_CACHE.get(g);
  if (hit !== undefined) return hit;
  const at = RAMP.indexOf(g), t = at < 0 ? 0.6 : at / (RAMP.length - 1);
  hit = [{ kind: "bar", cx: 0.5, cy: 0.5, r: round(0.12 + 0.3 * t), k: round(0.05 + 0.25 * t) }];
  if (INKED_CACHE.size > 512) INKED_CACHE.clear();
  INKED_CACHE.set(g, hit);
  return hit;
};
const EMPTY_SHAPE = [];
const shapeOf = (g) => {
  const s = SHAPES.get(g);
  if (s !== undefined) return s;
  if (g === " " || g === "\u2800" || g.trim() === "") return EMPTY_SHAPE;
  return inked(g);
};

// The colour SGR codes leave set: null (the default ink), { ansi: n } or { rgb: [r, g, b] }.
function sgrNums(p, len, color) {
  for (let i = 0; i < len; i++) {
    const n = p[i];
    if (n === 0 || n === 39) color = null;
    else if (n >= 30 && n <= 37) color = { ansi: n - 30 };
    else if (n >= 90 && n <= 97) color = { ansi: n - 90 + 8 };
    else if (n === 38 || n === 48) {
      const own = n === 38;
      if (p[i + 1] === 2) { if (own) color = { rgb: [p[i + 2] ?? 0, p[i + 3] ?? 0, p[i + 4] ?? 0] }; i += 4; }
      else if (p[i + 1] === 5) { if (own) color = xterm(p[i + 2] ?? 0); i += 2; }
    }
  }
  return color;
}
function xterm(n) {
  if (n < 16) return { ansi: n };
  if (n >= 232) { const v = 8 + 10 * (n - 232); return { rgb: [v, v, v] }; }
  const c = n - 16, v = (x) => (x ? 55 + 40 * x : 0);
  return { rgb: [v(Math.floor(c / 36)), v(Math.floor(c / 6) % 6), v(c % 6)] };
}

/** The theme colour (`foreground` or `ansiN`) and opacity step a cell's colour takes. */
export function tintOf(color) {
  if (!color) return { tint: "foreground", step: 3 };
  if (color.ansi !== undefined) return { tint: `ansi${color.ansi}`, step: 3 };
  const rgb = color.rgb;
  const r = rgb[0], g = rgb[1], b = rgb[2];
  const R = r / 255, G = g / 255, B = b / 255;
  const max = R > G ? (R > B ? R : B) : (G > B ? G : B);
  const min = R < G ? (R < B ? R : B) : (G < B ? G : B);
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const step = l < 0.12 ? 0 : l < 0.25 ? 1 : l < 0.5 ? 2 : 3;
  if (max === 0 || (max - min) / max < 0.18) return { tint: "foreground", step };
  const d = max - min;
  const hue = (max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60;
  const n = hue < 15 || hue >= 345 ? 1 : hue < 75 ? 3 : hue < 165 ? 2 : hue < 190 ? 6 : hue < 280 ? 4 : 5;
  return { tint: `ansi${l >= 0.45 ? n + 8 : n}`, step };
}

const round = (v) => (v < 0 ? -Math.round(-v * 1000) / 1000 : Math.round(v * 1000) / 1000) || 0;

// Emit a sorted flat array of [x0, y0, x1, y1, ...] coordinates as a single relative-move SVG path string.
function emitDotPath(coords, r, aspect) {
  const len = coords.length;
  const parts = new Array(len >>> 1);
  let xM = 0, yM = 0;
  for (let i = 0, p = 0; i < len; i += 2, p++) {
    const pxM = Math.round(coords[i] * 1000);
    const pyM = Math.round(coords[i + 1] * 1000);
    parts[p] = p === 0
      ? `M${pxM / 1000} ${pyM / 1000}h0`
      : `m${(pxM - xM) / 1000} ${(pyM - yM) / 1000}h0`;
    xM = pxM;
    yM = pyM;
  }
  return `<path stroke-width="${round(2 * r * aspect)}" d="${parts.join("")}"/>`;
}

// One tile's svg: dots as zero-length round-capped strokes a path per size, bars as short upright ones a path per size,
// rectangles one filled path, lines one stroke.
function svg(cells, aspect, box) {
  // Braille dots (r === 0.17) have 4 sub-rows per cell row; flushing sub-rows on row change keeps exact (y, x) order in O(D).
  const brailleCoords = [];
  const sub0 = [], sub1 = [], sub2 = [], sub3 = [];
  let brailleRow = -1;
  const flushBraille = () => {
    if (sub0.length) { for (let i = 0; i < sub0.length; i++) brailleCoords.push(sub0[i]); sub0.length = 0; }
    if (sub1.length) { for (let i = 0; i < sub1.length; i++) brailleCoords.push(sub1[i]); sub1.length = 0; }
    if (sub2.length) { for (let i = 0; i < sub2.length; i++) brailleCoords.push(sub2[i]); sub2.length = 0; }
    if (sub3.length) { for (let i = 0; i < sub3.length; i++) brailleCoords.push(sub3[i]); sub3.length = 0; }
  };

  /** @type {Map<number, number[]>} */
  let otherDots = null;
  /** @type {Map<string, { r: number, parts: string[] }>} */
  let bars = null;
  const rectParts = [];
  const lineParts = [];

  for (let ci = 0; ci < cells.length; ci++) {
    const c = cells[ci], col = c.column, row = c.row, shapes = c.shapes;
    for (let si = 0; si < shapes.length; si++) {
      const s = shapes[si];
      if (s.kind === "dot") {
        if (s.r === 0.17) {
          if (row !== brailleRow) { flushBraille(); brailleRow = row; }
          const x = (col + s.cx) * aspect, y = row + s.cy;
          if (s.cy === 0.125) { sub0.push(x, y); }
          else if (s.cy === 0.375) { sub1.push(x, y); }
          else if (s.cy === 0.625) { sub2.push(x, y); }
          else { sub3.push(x, y); }
        } else {
          if (!otherDots) otherDots = new Map();
          let arr = otherDots.get(s.r);
          if (!arr) { arr = []; otherDots.set(s.r, arr); }
          arr.push((col + s.cx) * aspect, row + s.cy);
        }
      } else if (s.kind === "rect") {
        const wA = round(s.w * aspect);
        rectParts.push(`M${round((col + s.x) * aspect)} ${round(row + s.y)}h${wA}v${round(s.h)}h${-wA}z`);
      } else if (s.kind === "line") {
        lineParts.push(`M${round((col + s.x1) * aspect)} ${round(row + s.y1)}L${round((col + s.x2) * aspect)} ${round(row + s.y2)}`);
      } else if (s.kind === "bar") {
        if (!bars) bars = new Map();
        const key = `${s.r} ${s.k}`;
        let entry = bars.get(key);
        if (!entry) { entry = { r: s.r, parts: [] }; bars.set(key, entry); }
        entry.parts.push(`M${round((col + s.cx) * aspect)} ${round(row + s.cy - s.k)}v${round(2 * s.k)}`);
      }
    }
  }
  flushBraille();

  const paths = [];
  if (brailleCoords.length) paths.push(emitDotPath(brailleCoords, 0.17, aspect));
  if (otherDots) {
    for (const [r, coords] of otherDots) paths.push(emitDotPath(coords, r, aspect));
  }
  if (bars) {
    for (const entry of bars.values()) paths.push(`<path stroke-width="${round(2 * entry.r * aspect)}" d="${entry.parts.join("")}"/>`);
  }
  if (rectParts.length) paths.push(`<path fill="#000" stroke="none" d="${rectParts.join("")}"/>`);
  if (lineParts.length) paths.push(`<path stroke-width="${WEIGHT}" d="${lineParts.join("")}"/>`);

  const { x0, y0, x1, y1 } = box;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${round(x1 - x0)} ${y1 - y0}" fill="none" stroke="#000" stroke-linecap="round">${paths.join("")}</svg>\n`;
}

/**
 * Converts a frame's `.ans` text. Yields `null` now and then, a place to let the UI breathe, and each tile as
 * `{ file, svg, tint, opacity, x0, x1, y0, y1 }`; returns `{ width, height, aspect }`, in cell heights.
 * `aspect` (a cell's width over its height) isn't in the file: by default a frame of halftone dots alone has asciicn's
 * square dot cells, any other its text cells, a 0.6em advance over a 1.2em line.
 */
export function* convert(text, aspect) {
  const lines = text.indexOf("\r") >= 0 ? text.replace(/\r/g, "").split("\n") : text.split("\n");
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  const layers = new Map();
  const getLayer = (key, tint, step) => {
    let layer = layers.get(key);
    if (!layer) { layer = { tint, step, cells: [] }; layers.set(key, layer); }
    return layer;
  };
  const sgrBuf = new Int32Array(16);
  let color = null, colorTint = { tint: "foreground", step: 3 }, colorKey = "foreground-3";
  let curLayer = null;
  let columns = 0, totalCells = 0, allHalftone = true;
  for (let row = 0; row < lines.length; row++) {
    const l = lines[row], len = l.length;
    let column = 0;
    for (let i = 0; i < len;) {
      const c = l.charCodeAt(i);
      if (c === 0x1b) {
        if (i + 1 < len && l.charCodeAt(i + 1) === 0x5b) { // '['
          let j = i + 2;
          let isSgr = true, num = 0, hasDigit = false, sgrLen = 0;
          while (j < len) {
            const ch = l.charCodeAt(j);
            if (ch >= 48 && ch <= 57) { num = num * 10 + (ch - 48); hasDigit = true; j++; }
            else if (ch === 59) { // ';'
              if (sgrLen < 16) sgrBuf[sgrLen++] = hasDigit ? num : 0;
              num = 0; hasDigit = false; j++;
            } else if (ch === 63) { // '?'
              isSgr = false; j++;
            } else if ((ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122)) {
              if (ch === 109 && isSgr) { // 'm'
                if (sgrLen < 16) sgrBuf[sgrLen++] = hasDigit ? num : 0;
                const nextColor = sgrNums(sgrBuf, sgrLen, color);
                if (nextColor !== color) {
                  color = nextColor;
                  colorTint = tintOf(color);
                  colorKey = `${colorTint.tint}-${colorTint.step}`;
                  curLayer = null;
                }
              }
              j++;
              break;
            } else {
              break;
            }
          }
          i = j;
          continue;
        }
        i++;
        continue;
      }
      let g;
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < len) {
        g = l.slice(i, i + 2);
        i += 2;
      } else {
        g = l[i];
        i++;
      }
      const shapes = shapeOf(g);
      if (shapes.length) {
        if (allHalftone && !HALFTONE.has(g)) allHalftone = false;
        if (!curLayer) curLayer = getLayer(colorKey, colorTint.tint, colorTint.step);
        curLayer.cells.push({ row, column, shapes });
        totalCells++;
      }
      column++;
    }
    if (column > columns) columns = column;
    if ((row & 15) === 15) yield null;
  }
  aspect ??= totalCells > 0 && allHalftone ? 1 : 0.5;
  yield null;
  const sortedLayers = [...layers].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  for (let li = 0; li < sortedLayers.length; li++) {
    const [key, { tint, step, cells: mine }] = sortedLayers[li];
    const opacity = step === 3 && tint === "foreground" ? 1 : STEPS[step];
    const groups = new Map();
    for (let i = 0; i < mine.length; i++) {
      const c = mine[i];
      const tx = Math.floor((c.column * aspect) / TILE);
      const ty = Math.floor(c.row / TILE);
      const tKey = `${tx}-${ty}`;
      let grp = groups.get(tKey);
      if (!grp) {
        grp = { cells: [c], x0: c.column, x1: c.column + 1, y0: c.row, y1: c.row + 1 };
        groups.set(tKey, grp);
      } else {
        grp.cells.push(c);
        if (c.column < grp.x0) grp.x0 = c.column;
        if (c.column + 1 > grp.x1) grp.x1 = c.column + 1;
        if (c.row < grp.y0) grp.y0 = c.row;
        if (c.row + 1 > grp.y1) grp.y1 = c.row + 1;
      }
    }
    for (const [tKey, grp] of groups) {
      const box = { x0: round(grp.x0 * aspect), x1: round(grp.x1 * aspect), y0: grp.y0, y1: grp.y1 };
      yield { file: `${key}-${tKey}.svg`, svg: svg(grp.cells, aspect, box), tint, opacity, ...box };
    }
  }
  return { width: round(columns * aspect), height: lines.length, aspect };
}

// ---- An image, without the Studio: the frame its default for an image in Braille and true colour would make.

/** The sample grid for a `width` by `height` image: rows of Braille cells, columns as its aspect needs, 2×4 pixels a cell. */
export function imageGrid(width, height) {
  const rows = 96, columns = Math.max(16, Math.min(480, Math.round((2 * rows * width) / height)));
  return { columns, rows, width: columns * 2, height: rows * 4 };
}

const B64_LUT = new Int8Array(128).fill(-1);
{
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  for (let i = 0; i < chars.length; i++) B64_LUT[chars.charCodeAt(i)] = i;
}

/**
 * A BMP (as `sips` or ImageMagick write it: 24 or 32 bits, uncompressed, top-down or bottom-up), given as base64, to
 * RGBA. Yields `null` now and then; returns `{ width, height, rgba }`.
 */
export function* decodeBmp(base64) {
  const bLen = base64.length;
  const bytes = new Uint8Array(((bLen * 3) >>> 2) + 4);
  let n = 0, acc = 0, bitsHeld = 0;
  for (let i = 0; i < bLen; i++) {
    const code = base64.charCodeAt(i);
    if (code < 128) {
      const v = B64_LUT[code];
      if (v >= 0) {
        acc = (acc << 6) | v;
        bitsHeld += 6;
        if (bitsHeld >= 8) {
          bitsHeld -= 8;
          bytes[n++] = (acc >> bitsHeld) & 255;
        }
      }
    }
    if ((i & 65535) === 65535) yield null;
  }
  const u32 = (at) => bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24);
  if (bytes[0] !== 0x42 || bytes[1] !== 0x4d) throw new Error("not a BMP");
  const data = u32(10), width = u32(18), signed = u32(22), bits = bytes[28] | (bytes[29] << 8), compression = u32(30);
  if ((bits !== 24 && bits !== 32) || (compression !== 0 && compression !== 3)) throw new Error(`a ${bits}-bit BMP, compression ${compression}`);
  const height = Math.abs(signed), stride = Math.ceil((bits * width) / 32) * 4, step = bits >>> 3, rgba = new Uint8Array(width * height * 4);
  let to = 0;
  for (let y = 0; y < height; y++) {
    let at = data + (signed < 0 ? y : height - 1 - y) * stride;
    for (let x = 0; x < width; x++) {
      rgba[to] = bytes[at + 2];
      rgba[to + 1] = bytes[at + 1];
      rgba[to + 2] = bytes[at];
      rgba[to + 3] = 255;
      at += step;
      to += 4;
    }
    if ((y & 63) === 63) yield null;
  }
  return { width, height, rgba };
}

const LEVELS_CACHE = new WeakMap();

// Studio's autoLevels for an image: tones stretched so 0.5% of them clip at each end.
function* imageLevels(pixels) {
  const cached = LEVELS_CACHE.get(pixels);
  if (cached) return cached;
  const { width, height, rgba } = pixels;
  const total = width * height;
  const tones = new Float32Array(total), bins = new Uint32Array(256);
  const inv255 = 1 / 255;
  for (let i = 0, p = 0; i < total; i++, p += 4) {
    const lum = 0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2];
    tones[i] = lum * inv255;
    const bin = Math.round(lum);
    bins[bin > 255 ? 255 : bin]++;
  }
  yield null;
  const clip = Math.floor((total * 0.5) / 100);
  let low = 0, high = 255;
  for (let seen = 0; low < 255; low++) if ((seen += bins[low]) > clip) break;
  for (let seen = 0; high > 0; high--) if ((seen += bins[high]) > clip) break;
  const from = high > low ? low / 255 : 0, scale = high > low ? 255 / (high - low) : 1;
  const res = { tones, from, scale };
  LEVELS_CACHE.set(pixels, res);
  return res;
}

const BRAILLE_GLYPHS = Array.from({ length: 256 }, (_, m) => String.fromCodePoint(0x2800 + m));

/**
 * Pixels on an `imageGrid` as asciicn's mapTones draws an image in Braille and true colour (lib/ascii/frame.ts):
 * autoLevels first, each pixel lighting its dot past 0.5, each cell the average colour of its eight.
 * Yields `null` now and then; returns the `.ans` text, as `toAnsi` writes it.
 */
export function* brailleAns(pixels) {
  const { width, height, rgba } = pixels;
  const { tones, from, scale } = yield* imageLevels(pixels);
  // Averages rounded as asciicn's colour bytes are, by a clamped array: half to even.
  const columns = width >>> 1, rows = height >>> 2, lines = new Array(rows), avg = new Uint8ClampedArray(3);
  const thresh = from + 0.5 / scale;
  const w1 = width, w2 = width * 2, w3 = width * 3;
  for (let row = 0; row < rows; row++) {
    const parts = [];
    let hasColor = false, curR = -1, curG = -1, curB = -1;
    const rowBase = row * 4 * width;
    for (let column = 0; column < columns; column++) {
      const i0 = rowBase + (column << 1);
      const i1 = i0 + w1, i2 = i0 + w2, i3 = i0 + w3;
      let mask = 0;
      if (tones[i0] > thresh) mask |= 0x01;
      if (tones[i0 + 1] > thresh) mask |= 0x08;
      if (tones[i1] > thresh) mask |= 0x02;
      if (tones[i1 + 1] > thresh) mask |= 0x10;
      if (tones[i2] > thresh) mask |= 0x04;
      if (tones[i2 + 1] > thresh) mask |= 0x20;
      if (tones[i3] > thresh) mask |= 0x40;
      if (tones[i3 + 1] > thresh) mask |= 0x80;
      if (!mask) { parts.push(" "); continue; }
      const p0 = i0 << 2, p1 = i1 << 2, p2 = i2 << 2, p3 = i3 << 2;
      const r = rgba[p0] + rgba[p0 + 4] + rgba[p1] + rgba[p1 + 4] + rgba[p2] + rgba[p2 + 4] + rgba[p3] + rgba[p3 + 4];
      const g = rgba[p0 + 1] + rgba[p0 + 5] + rgba[p1 + 1] + rgba[p1 + 5] + rgba[p2 + 1] + rgba[p2 + 5] + rgba[p3 + 1] + rgba[p3 + 5];
      const b = rgba[p0 + 2] + rgba[p0 + 6] + rgba[p1 + 2] + rgba[p1 + 6] + rgba[p2 + 2] + rgba[p2 + 6] + rgba[p3 + 2] + rgba[p3 + 6];
      avg[0] = r * 0.125; avg[1] = g * 0.125; avg[2] = b * 0.125;
      const ar = avg[0], ag = avg[1], ab = avg[2];
      if (!hasColor || ar !== curR || ag !== curG || ab !== curB) {
        parts.push(`\x1b[38;2;${ar};${ag};${ab}m`);
        hasColor = true; curR = ar; curG = ag; curB = ab;
      }
      parts.push(BRAILLE_GLYPHS[mask]);
    }
    if (hasColor) parts.push("\x1b[0m");
    lines[row] = parts.join("");
    if ((row & 15) === 15) yield null;
  }
  return lines.join("\n") + "\n";
}

const DOT_CHARS = "·∙•⦁●";
const QUAD_CHARS = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";

/** The same image grid as Braille, spatial quadrants, or 2×2-pixel square halftone cells, all in truecolour `.ans`. */
export function* imageAns(pixels, style = "braille") {
  if (style === "braille") return yield* brailleAns(pixels);
  if (style !== "blocks" && style !== "dots") throw new Error("unknown image style");
  const { width, height, rgba } = pixels;
  const { tones, from, scale } = yield* imageLevels(pixels);
  const columns = width >>> 1, avg = new Uint8ClampedArray(3);
  const clamp01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);

  if (style === "dots") {
    const rows = height >>> 1, lines = new Array(rows);
    for (let row = 0; row < rows; row++) {
      const parts = [];
      let hasColor = false, curR = -1, curG = -1, curB = -1;
      const r0 = row * 2 * width, r1 = r0 + width;
      for (let column = 0; column < columns; column++) {
        const i0 = r0 + (column << 1), i1 = r1 + (column << 1);
        const q0 = (clamp01((tones[i0] - from) * scale) + clamp01((tones[i1] - from) * scale)) * 0.5;
        const q1 = (clamp01((tones[i0 + 1] - from) * scale) + clamp01((tones[i1 + 1] - from) * scale)) * 0.5;
        const tone = (q0 + q1) * 0.5;
        if (!(tone > 0)) { parts.push(" "); continue; }
        const idx = Math.floor(tone * 5);
        const glyph = DOT_CHARS[idx > 4 ? 4 : idx];
        const p0 = i0 << 2, p1 = i1 << 2;
        avg[0] = (rgba[p0] + rgba[p0 + 4] + rgba[p1] + rgba[p1 + 4]) * 0.25;
        avg[1] = (rgba[p0 + 1] + rgba[p0 + 5] + rgba[p1 + 1] + rgba[p1 + 5]) * 0.25;
        avg[2] = (rgba[p0 + 2] + rgba[p0 + 6] + rgba[p1 + 2] + rgba[p1 + 6]) * 0.25;
        const ar = avg[0], ag = avg[1], ab = avg[2];
        if (!hasColor || ar !== curR || ag !== curG || ab !== curB) {
          parts.push(`\x1b[38;2;${ar};${ag};${ab}m`);
          hasColor = true; curR = ar; curG = ag; curB = ab;
        }
        parts.push(glyph);
      }
      if (hasColor) parts.push("\x1b[0m");
      lines[row] = parts.join("");
      if ((row & 15) === 15) yield null;
    }
    return lines.join("\n") + "\n";
  }

  const rows = height >>> 2, lines = new Array(rows);
  const w1 = width, w2 = width * 2, w3 = width * 3;
  for (let row = 0; row < rows; row++) {
    const parts = [];
    let hasColor = false, curR = -1, curG = -1, curB = -1;
    const rowBase = row * 4 * width;
    for (let column = 0; column < columns; column++) {
      const i0 = rowBase + (column << 1);
      const i1 = i0 + w1, i2 = i0 + w2, i3 = i0 + w3;
      const q0 = (clamp01((tones[i0] - from) * scale) + clamp01((tones[i1] - from) * scale)) * 0.5;
      const q1 = (clamp01((tones[i0 + 1] - from) * scale) + clamp01((tones[i1 + 1] - from) * scale)) * 0.5;
      const q2 = (clamp01((tones[i2] - from) * scale) + clamp01((tones[i3] - from) * scale)) * 0.5;
      const q3 = (clamp01((tones[i2 + 1] - from) * scale) + clamp01((tones[i3 + 1] - from) * scale)) * 0.5;
      const mask = (q0 > 0.5 ? 1 : 0) | (q1 > 0.5 ? 2 : 0) | (q2 > 0.5 ? 4 : 0) | (q3 > 0.5 ? 8 : 0);
      if (!mask) { parts.push(" "); continue; }
      const p0 = i0 << 2, p1 = i1 << 2, p2 = i2 << 2, p3 = i3 << 2;
      avg[0] = (rgba[p0] + rgba[p0 + 4] + rgba[p1] + rgba[p1 + 4] + rgba[p2] + rgba[p2 + 4] + rgba[p3] + rgba[p3 + 4]) * 0.125;
      avg[1] = (rgba[p0 + 1] + rgba[p0 + 5] + rgba[p1 + 1] + rgba[p1 + 5] + rgba[p2 + 1] + rgba[p2 + 5] + rgba[p3 + 1] + rgba[p3 + 5]) * 0.125;
      avg[2] = (rgba[p0 + 2] + rgba[p0 + 6] + rgba[p1 + 2] + rgba[p1 + 6] + rgba[p2 + 2] + rgba[p2 + 6] + rgba[p3 + 2] + rgba[p3 + 6]) * 0.125;
      const ar = avg[0], ag = avg[1], ab = avg[2];
      if (!hasColor || ar !== curR || ag !== curG || ab !== curB) {
        parts.push(`\x1b[38;2;${ar};${ag};${ab}m`);
        hasColor = true; curR = ar; curG = ag; curB = ab;
      }
      parts.push(QUAD_CHARS[mask]);
    }
    if (hasColor) parts.push("\x1b[0m");
    lines[row] = parts.join("");
    if ((row & 15) === 15) yield null;
  }
  return lines.join("\n") + "\n";
}
