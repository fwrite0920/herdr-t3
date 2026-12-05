// Catppuccin's file and folder icons (catppuccin/vscode-icons), matched in VS Code's order: the name with its folder
// (`workflows/ci.yml`), the name, the longest extension, then the plain file. Case doesn't count. scripts/vendor.sh makes
// the data, dark icons/cat/ and light icons/cat-light/; scripts/sync.sh copies them to the mods that draw file icons.
// Each returns a path in the mod's own folder: draw it with image(`mods/<mod>/${fileIcon(...)}`).
import { FILE_NAMES, FILE_EXTENSIONS, FOLDER_NAMES } from "./file-icons-data.js";

const LIGHT_CACHE = new Map();
const THEME_LIGHT = new WeakMap();
const FILE_DARK = new Map();
const FILE_LIGHT = new Map();
const FILE_PAIR_DARK = new Map();
const FILE_PAIR_LIGHT = new Map();
const FOLDER_DC = new Map();
const FOLDER_DO = new Map();
const FOLDER_LC = new Map();
const FOLDER_LO = new Map();
const HEX_RE = /^#([0-9a-f]{6})/i;

function isLight(t) {
  if (!t) return false;
  const bg = t.background ?? "";
  const tc = THEME_LIGHT.get(t);
  if (tc && tc.bg === bg) return tc.light;
  let hit = LIGHT_CACHE.get(bg);
  if (hit === undefined) {
    const hex = HEX_RE.exec(bg);
    if (!hex) hit = false;
    else {
      const n = parseInt(hex[1], 16);
      hit = (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 >= 128;
    }
    if (LIGHT_CACHE.size > 64) LIGHT_CACHE.clear();
    LIGHT_CACHE.set(bg, hit);
  }
  THEME_LIGHT.set(t, { bg, light: hit });
  return hit;
}

const own = (table, key) => Object.hasOwn(table, key) ? table[key] : undefined;

/** @param {string} name a file's name, or its path @param {string} [path] its path, for the folder a match may name @param {any} [t] theme (picks light icons on light backgrounds) */
export function fileIcon(name, path = name, t = null) {
  const light = isLight(t);
  const same = name === path;
  const cache = same ? (light ? FILE_LIGHT : FILE_DARK) : (light ? FILE_PAIR_LIGHT : FILE_PAIR_DARK);
  const key = same ? name : `${name}\0${path}`;
  let cached = cache.get(key);
  if (cached !== undefined) return cached;

  const lastSlash = name.lastIndexOf("/");
  const base = (lastSlash >= 0 ? name.slice(lastSlash + 1) : name).toLowerCase();
  let parent = "";
  const pSlash = path.lastIndexOf("/");
  if (pSlash > 0) {
    const prevSlash = path.lastIndexOf("/", pSlash - 1);
    parent = path.slice(prevSlash + 1, pSlash).toLowerCase();
  }
  let icon = (parent ? own(FILE_NAMES, `${parent}/${base}`) : undefined) ?? own(FILE_NAMES, base);
  if (!icon) {
    for (let dot = base.indexOf("."); dot >= 0; dot = base.indexOf(".", dot + 1)) {
      const ext = base.slice(dot + 1);
      icon = (parent ? own(FILE_EXTENSIONS, `${parent}/${ext}`) : undefined) ?? own(FILE_EXTENSIONS, ext);
      if (icon) break;
    }
  }
  cached = `${light ? "icons/cat-light" : "icons/cat"}/${icon ?? "_file"}.svg`;
  if (cache.size > 8192) cache.clear();
  cache.set(key, cached);
  return cached;
}

// A chain of folders (`packages/cli/src`) is named by its last.
/** @param {string} name @param {boolean} [open] @param {any} [t] theme (picks light icons on light backgrounds) */
export function folderIcon(name, open = false, t = null) {
  const light = isLight(t);
  const cache = light ? (open ? FOLDER_LO : FOLDER_LC) : (open ? FOLDER_DO : FOLDER_DC);
  let cached = cache.get(name);
  if (cached !== undefined) return cached;

  const lastSlash = name.lastIndexOf("/");
  const base = (lastSlash >= 0 ? name.slice(lastSlash + 1) : name).toLowerCase();
  cached = `${light ? "icons/cat-light" : "icons/cat"}/${Object.hasOwn(FOLDER_NAMES, base) ? FOLDER_NAMES[base] : "_folder"}${open ? "_open" : ""}.svg`;
  if (cache.size > 4096) cache.clear();
  cache.set(name, cached);
  return cached;
}
