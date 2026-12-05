// The space panel's file tree, one for the Files and Review pages (docs/adr/0013): T3's Pierre tree at its compact density.
// The rows as data (treeRows, pathEntries, rowAt, treeKey) and one row drawn (treeRow); scripts/sync.sh copies this, with
// list.js and file-icons.js, to both mods.
import { div, svg, image } from "gpui-kit";
import { h_flex } from "gpui-base";
import { scrollList } from "./list.js";
import { fileIcon, folderIcon } from "./file-icons.js";

// Pierre's compact density (factor 0.8): a 24 row; a level is its gap, the icon and the row's gap.
export const TREE_ROW = 24;
const PAD = 6.4, GAP = 4.8, LEVEL = 6.4 + 16 + GAP;
const CLEAR = "#00000000";
// A change's letter in its status's color, as T3's FileStatus.
export const STATUS = { A: "#22c55e", D: "#ef4444", M: "#f59e0b", R: "#3b82f6", C: "#3b82f6" };

// Names as people read them, case aside, digit runs by value. Keys are made once per entry: regexes per comparison exceed
// Herdr's script budget on a folder of 12k entries. shortcut: digit runs past 16 digits compare as text; pad more if needed.
const DIGIT_RE = /\d+/g;
const sortKey = (name) => {
  const lower = name.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    const c = lower.charCodeAt(i);
    if (c >= 48 && c <= 57) return lower.replace(DIGIT_RE, (d) => d.padStart(16, "0"));
  }
  return lower;
};
const keyed = (x, y, a, b) => x < y ? -1 : x > y ? 1 : a.length - b.length || (a < b ? -1 : a > b ? 1 : 0);
export const naturalCompare = (a, b) => keyed(sortKey(a), sortKey(b), a, b);
/** Folders before files, each by its natural name. */
export function sortEntries(entries) {
  const n = entries.length;
  const pairs = new Array(n);
  for (let i = 0; i < n; i++) {
    const e = entries[i];
    pairs[i] = { e, k: sortKey(e.name) };
  }
  pairs.sort((p, q) => (q.e.dir ? 1 : 0) - (p.e.dir ? 1 : 0) || keyed(p.k, q.k, p.e.name, q.e.name));
  const out = new Array(n);
  for (let i = 0; i < n; i++) out[i] = pairs[i].e;
  return out;
}

/**
 * The tree as rows, top to bottom. `childrenOf(folder)` gives a folder's entries in order ({ name, dir, path? } and anything
 * else, kept on the row; "" is the top); `isOpen(path)` whether a folder shows them. An open folder holding just one
 * folder is one row with it, `a / b / c`, as Pierre flattens them: the row is the last's (its path, its open), `top` the first's.
 * An entry with `flat: false` (a Review group) is never joined to another.
 */
export function treeRows(childrenOf, isOpen) {
  const out = [];
  const walk = (rel, depth) => {
    const list = childrenOf(rel);
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const top = e.path ?? (rel ? `${rel}/${e.name}` : e.name);
      let path = top, name = e.name, last = e;
      for (let kids; last.dir && last.flat !== false && isOpen(path) && (kids = childrenOf(path)).length === 1 && kids[0].dir && kids[0].flat !== false;) {
        last = kids[0]; name += ` / ${last.name}`; path = last.path ?? `${path}/${last.name}`;
      }
      const open = Boolean(e.dir) && isOpen(path);
      out.push({ ...last, path, top, name, depth, open });
      if (open) walk(path, depth + 1);
    }
  };
  walk("", 0);
  return out;
}

/** Paths ({ path } and anything else) as treeRows' folders: each folder's entries in the order their paths first come. */
export function pathEntries(leaves) {
  const root = [];
  const kids = new Map([["", root]]);
  let lastDir = "";
  let lastList = root;
  for (let k = 0; k < leaves.length; k++) {
    const leaf = leaves[k], full = leaf.path;
    const lastSlash = full.lastIndexOf("/");
    if (lastSlash < 0) {
      root.push({ ...leaf, name: full, dir: false });
      continue;
    }
    const dirPath = full.slice(0, lastSlash);
    const fileName = full.slice(lastSlash + 1);
    if (dirPath === lastDir) {
      lastList.push({ ...leaf, name: fileName, dir: false });
      continue;
    }
    let parentList = kids.get(dirPath);
    if (!parentList) {
      let parent = "", pList = root, start = 0;
      let slash = full.indexOf("/");
      while (slash >= 0 && slash <= lastSlash) {
        const seg = full.slice(start, slash);
        const path = parent ? `${parent}/${seg}` : seg;
        let list = kids.get(path);
        if (!list) {
          list = [];
          kids.set(path, list);
          pList.push({ name: seg, dir: true, path });
        }
        parent = path;
        pList = list;
        start = slash + 1;
        slash = full.indexOf("/", start);
      }
      parentList = pList;
    }
    lastDir = dirPath;
    lastList = parentList;
    parentList.push({ ...leaf, name: fileName, dir: false });
  }
  return kids;
}

const ROW_INDEX = new WeakMap();

/** The row showing `path`: its own, or the flattened row it's a folder of. -1 if none does. */
export function rowAt(rows, path) {
  const n = rows.length;
  if (!n) return -1;
  let state = ROW_INDEX.get(rows);
  if (state && state.len === n && state.first === rows[0] && state.last === rows[n - 1]) {
    if (state.map) {
      const hit = state.map.get(path);
      return hit !== undefined ? hit : -1;
    }
    // Second lookup on the same rows array: build an O(1) lookup map including flattened prefixes.
    const map = new Map();
    for (let i = 0; i < n; i++) {
      const r = rows[i];
      if (!map.has(r.path)) map.set(r.path, i);
      if (r.top && r.top !== r.path) {
        const prefix = r.top;
        if (!map.has(prefix)) map.set(prefix, i);
        for (let at = r.path.indexOf("/", prefix.length); at >= 0; at = r.path.indexOf("/", at + 1)) {
          const mid = r.path.slice(0, at);
          if (!map.has(mid)) map.set(mid, i);
        }
      }
    }
    state.map = map;
    const hit = map.get(path);
    return hit !== undefined ? hit : -1;
  }
  ROW_INDEX.set(rows, { len: n, first: rows[0], last: rows[n - 1], map: null });
  const pathSlash = `${path}/`;
  for (let i = 0; i < n; i++) {
    const r = rows[i];
    if (r.path === path) return i;
    if (r.top !== r.path && r.path.startsWith(pathSlash) && pathSlash.startsWith(`${r.top}/`)) return i;
  }
  return -1;
}

/**
 * Pierre's keys from row `at` (-1: none yet): ↑/↓ move, Home/End to the ends, → opens a folder or goes into it, ← closes
 * one or goes to the folder above, Enter picks. `{ at }` to move to, `{ toggle }` or `{ pick }` a row, or null.
 */
export function treeKey(key, rows, at) {
  const n = rows.length, row = rows[at];
  if (!n) return null;
  if (key === "down") return { at: Math.min(n - 1, at + 1) };
  if (key === "up") return { at: Math.max(0, at - 1) };
  if (key === "home") return { at: 0 };
  if (key === "end") return { at: n - 1 };
  if (!row) return null;
  if (key === "enter") return { pick: row };
  if (key === "right" && row.dir) return !row.open ? { toggle: row } : rows[at + 1]?.depth > row.depth ? { at: at + 1 } : null;
  if (key === "left") {
    if (row.dir && row.open) return { toggle: row };
    for (let i = at - 1; i >= 0; i--) if (rows[i].depth < row.depth) return { at: i };
  }
  return null;
}

// A row asked to show is brought into view once the list is measured, then left where the wheel puts it.
/** @param {any} view @param {string} id */
export const revealRow = (view, id, path) => { view.treeReveal = { ...view.treeReveal, [id]: path }; };

/** The rows in a list that draws only those in view; `draw(row, i)` makes one, handlers and all. */
export function treeList(view, id, rows, draw) {
  const want = view.treeReveal?.[id], at = want == null ? -1 : rowAt(rows, want);
  if (at >= 0 && view.listHeight?.[id] !== undefined) view.treeReveal = { ...view.treeReveal, [id]: undefined };
  return scrollList(view, id, { count: rows.length, row: TREE_ROW, at, draw: (i) => draw(rows[i], i), wheeled: () => {} });
}

/**
 * One row, as Pierre's: a level's indent, a folder's chevron, the page's own `leading` (Review's reviewed box), the icon, the
 * name, then a change's letter and the page's own `trailing`. Selected on the text color at 12%, hovered at 7%; the row the keys are on ringed. `mod` is the mod's folder,
 * whose icons/ hold the chevrons and file-icons.js's; `icon`, a 16 element, stands in for the file or folder icon.
 */
/** @param {any} t @param {string} mod @param {any} row @param {string} id @param {{ selected?: boolean, focused?: boolean, status?: string, dim?: boolean, struck?: boolean, leading?: any, trailing?: any, icon?: any, drag?: { path: string, on: string } }} options */
export function treeRow(t, mod, row, id, { selected = false, focused = false, status, dim = false, struck = false, leading, trailing, icon, drag } = {}) {
  return h_flex().id(id).h(TREE_ROW).mx(2).pl(PAD + row.depth * LEVEL).pr(PAD).gap(GAP).items_center().rounded(6).text_size(12)
    .when(Boolean(drag), el => el.drag_paths([drag.path], { on: drag.on }))
    .border_1().border_color(focused ? t.ring : CLEAR)
    .when(selected, (el) => el.bg(t.foreground + "1f")).when(!selected, (el) => el.hover((s) => s.bg(t.foreground + "12")))
    .child(div().size(16).flex_none().flex().items_center().justify_center()
      .when(Boolean(row.dir), (el) => el.child(svg(`${mod}/icons/chevron-${row.open ? "down" : "right"}.svg`).size(12).text_color(t.dim))))
    .when(Boolean(leading), (el) => el.child(leading))
    .child((icon ?? image(`${mod}/${row.dir ? folderIcon(row.path, row.open, t) : fileIcon(row.path, row.path, t)}`).size(16).flex_none()).when(dim, (el) => el.opacity(0.65)))
    .child(div().flex_1().min_w(0).truncate().when(dim, (el) => el.opacity(0.65)).when(struck, (el) => el.line_through()).child(row.name))
    .when(Boolean(status), (el) => el.child(statusBadge(status, t)))
    .when(Boolean(trailing), (el) => el.child(trailing));
}

// The letter in its status's color (from theme ANSI/semantic palette when available, avoiding harsh neon hexes on dark themes).
export function statusBadge(letter, t = null) {
  let color;
  if (t) {
    if (letter === "A") color = t.ansi2 || STATUS.A;
    else if (letter === "D") color = t.ansi1 || STATUS.D;
    else if (letter === "R" || letter === "C") color = t.ansi4 || t.accent || STATUS.R;
    else color = t.ansi3 || t.blocked || STATUS.M;
  } else {
    color = STATUS[letter] ?? STATUS.M;
  }
  return div().h(16).min_w(16).px(3).flex_none().flex().items_center().justify_center().rounded(4).font_medium().text_size(10).text_color(color).bg(color + "1a").child(letter);
}
