// Lightweight, zero-dependency stateful syntax highlighter & intra-line word-diff annotator for t3-changes.
// Tracks multi-line block comments (/* */, <!-- -->) and multi-line strings (backticks, Python triple quotes)
// independently per diff side, producing semantic token kinds so theme switches recolor instantly.

const MAX_LINE_LEN = 500;
const MAX_SPANS = 80;

const JS_KW = new Set([
  "async", "await", "break", "case", "catch", "class", "const", "continue", "debugger", "default",
  "delete", "do", "else", "enum", "export", "extends", "finally", "for", "from", "function", "get",
  "if", "implements", "import", "in", "instanceof", "interface", "let", "new", "of", "package",
  "private", "protected", "public", "readonly", "return", "set", "static", "super", "switch",
  "this", "throw", "try", "type", "typeof", "var", "void", "while", "with", "yield", "as",
]);

const PY_KW = new Set([
  "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del", "elif",
  "else", "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda",
  "match", "nonlocal", "not", "or", "pass", "raise", "return", "try", "while", "with", "yield",
]);

const CLANG_KW = new Set([
  "abstract", "as", "async", "await", "auto", "bool", "break", "case", "catch", "char", "class",
  "const", "continue", "crate", "default", "defer", "do", "double", "dyn", "else", "enum", "extern",
  "fallthrough", "final", "float", "fn", "for", "func", "go", "goto", "if", "impl", "import", "in",
  "inline", "int", "interface", "let", "long", "loop", "map", "match", "mod", "move", "mut",
  "namespace", "new", "override", "package", "private", "protected", "pub", "public", "range",
  "ref", "return", "select", "self", "Self", "short", "signed", "sizeof", "static", "struct",
  "super", "switch", "template", "this", "throw", "trait", "try", "type", "typedef", "typename",
  "union", "unsafe", "unsigned", "use", "using", "val", "var", "virtual", "void", "volatile",
  "where", "while",
]);

const SH_KW = new Set([
  "case", "do", "done", "elif", "else", "esac", "export", "fi", "for", "function", "if", "in",
  "local", "readonly", "return", "select", "set", "shift", "then", "trap", "unset", "until",
  "while", "foreach", "param", "try", "catch", "finally", "switch", "break", "continue",
]);

const SQL_KW = new Set([
  "select", "from", "where", "insert", "into", "values", "update", "set", "delete", "create",
  "table", "alter", "drop", "index", "join", "inner", "left", "right", "outer", "on", "as",
  "and", "or", "not", "null", "is", "in", "like", "order", "by", "group", "having", "limit",
  "offset", "distinct", "union", "all", "case", "when", "then", "else", "end", "exists", "primary",
  "key", "foreign", "references", "default", "constraint", "view", "with", "asc", "desc",
]);

const CONSTANTS = new Set([
  "true", "false", "null", "undefined", "NaN", "Infinity", "None", "True", "False", "nil", "Some", "Ok", "Err",
]);

const PRIMITIVES = new Set([
  "string", "number", "boolean", "symbol", "bigint", "any", "unknown", "never", "object",
  "i8", "i16", "i32", "i64", "i128", "isize", "u8", "u16", "u32", "u64", "u128", "usize",
  "f32", "f64", "str", "int8", "int16", "int32", "int64", "uint", "uint8", "uint16", "uint32",
  "uint64", "float32", "float64", "byte", "rune", "error", "size_t",
]);

const EXT_LANG = new Map([
  ["js", "js"], ["jsx", "js"], ["mjs", "js"], ["cjs", "js"], ["ts", "js"], ["tsx", "js"], ["mts", "js"], ["cts", "js"],
  ["json", "json"], ["jsonc", "json"],
  ["py", "py"], ["pyi", "py"], ["rb", "py"], ["pl", "py"],
  ["sh", "sh"], ["bash", "sh"], ["zsh", "sh"], ["fish", "sh"], ["ps1", "sh"], ["psm1", "sh"], ["psd1", "sh"], ["env", "sh"], ["conf", "sh"], ["ini", "sh"], ["toml", "sh"], ["cfg", "sh"],
  ["yml", "yaml"], ["yaml", "yaml"],
  ["rs", "clang"], ["go", "clang"], ["c", "clang"], ["h", "clang"], ["cc", "clang"], ["cpp", "clang"], ["cxx", "clang"], ["hpp", "clang"],
  ["java", "clang"], ["kt", "clang"], ["kts", "clang"], ["swift", "clang"], ["cs", "clang"], ["dart", "clang"], ["zig", "clang"], ["php", "clang"],
  ["html", "html"], ["htm", "html"], ["xml", "html"], ["svg", "html"], ["vue", "html"], ["svelte", "html"],
  ["css", "css"], ["scss", "css"], ["sass", "css"], ["less", "css"],
  ["md", "md"], ["mdx", "md"], ["markdown", "md"],
  ["sql", "sql"],
]);

/** Detect language family from a repository-relative path or filename. */
export function languageFromPath(filePath) {
  if (!filePath) return "plain";
  const s = String(filePath);
  const a = s.lastIndexOf("/"), b = s.lastIndexOf("\\");
  const at = a > b ? a : b;
  const name = (at >= 0 ? s.slice(at + 1) : s).toLowerCase();
  if (!name) return "plain";
  if (name === "dockerfile" || name.startsWith("dockerfile.") || name === "makefile") return "sh";
  const dot = name.lastIndexOf(".");
  if (dot < 0) return "plain";
  return EXT_LANG.get(name.slice(dot + 1)) ?? "plain";
}

const HEX_RGB_RE = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i;
const LIGHT_HEX_CACHE = new Map();
export function isLightHex(hex) {
  const key = String(hex || "");
  let hit = LIGHT_HEX_CACHE.get(key);
  if (hit !== undefined) return hit;
  const m = HEX_RGB_RE.exec(key);
  if (!m) hit = false;
  else {
    const r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
    hit = (0.299 * r + 0.587 * g + 0.114 * b) > 140;
  }
  if (LIGHT_HEX_CACHE.size > 64) LIGHT_HEX_CACHE.clear();
  LIGHT_HEX_CACHE.set(key, hit);
  return hit;
}

const PALETTE_CACHE = new WeakMap();
/** Resolve theme tokens into a crisp, WCAG-friendly syntax palette for both dark and light themes. */
export function syntaxPalette(t) {
  if (t && typeof t === "object") {
    const cached = PALETTE_CACHE.get(t);
    if (cached && cached.bg === t.background && cached.fg === t.foreground && cached.a4 === t.ansi4 && cached.a12 === t.ansi12
      && cached.a9 === t.ansi9 && cached.a10 === t.ansi10 && cached.a11 === t.ansi11 && cached.a13 === t.ansi13 && cached.a14 === t.ansi14) return cached.pal;
  }
  const light = isLightHex(t?.background);
  // Dark themes render syntax from their bright half, so tokens read above the card surface.
  const d = !light;
  const pal = {
    plain: t?.foreground || "#d4d4d4",
    keyword: (d && t?.ansi13) || t?.ansi5 || t?.accent || "#a292a3",
    string: (d && t?.ansi10) || t?.ansi2 || "#8a9a7b",
    comment: t?.dim || "#848384",
    // Dark themes like omarchy deepen ansi4 for terminal blue backgrounds; prefer bright blue ansi12 on dark surfaces.
    function: (d && t?.ansi12) || t?.ansi4 || t?.accent || "#9bb4c0",
    type: (d && t?.ansi11) || t?.ansi3 || t?.blocked || "#c4b28a",
    number: (d && t?.ansi9) || t?.ansi1 || "#c4746e",
    constant: (d && t?.ansi14) || t?.ansi6 || "#8ea4a2",
    tag: (d && t?.ansi14) || t?.ansi6 || t?.ansi4 || "#8ea4a2",
  };
  if (t && typeof t === "object") PALETTE_CACHE.set(t, { bg: t.background, fg: t.foreground, a4: t.ansi4, a12: t.ansi12, a9: t.ansi9, a10: t.ansi10, a11: t.ansi11, a13: t.ansi13, a14: t.ansi14, pal });
  return pal;
}

function pushToken(out, text, kind) {
  if (!text) return;
  if (out.length >= MAX_SPANS) {
    const last = out[out.length - 1];
    if (last && last[1] === "plain") last[0] += text;
    else out.push([text, "plain"]);
    return;
  }
  const last = out[out.length - 1];
  if (last && last[1] === kind) last[0] += text;
  else out.push([text, kind]);
}

function readString(line, start, quote) {
  let i = start + 1;
  const len = line.length;
  const qCode = quote.charCodeAt(0);
  while (i < len) {
    const c = line.charCodeAt(i);
    if (c === 92 && i + 1 < len) { i += 2; continue; } // '\\'
    if (c === qCode) return { end: i + 1, closed: true };
    i++;
  }
  return { end: len, closed: false };
}

const MD_FENCE_RE = /^\s*```/;
const MD_HEAD_RE = /^\s*#{1,6}\s/;
const MD_QUOTE_RE = /^\s*>\s?/;
const MD_BOLD_Y = /\*\*[^*]+\*\*/y;
const MD_LINK_Y = /\[[^\]]+\]\([^)]+\)/y;

function tokenizeMarkdown(line, state) {
  if (MD_FENCE_RE.test(line)) {
    return { tokens: [[line, "type"]], state: state === "fence" ? null : "fence" };
  }
  if (state === "fence") return { tokens: [[line, "string"]], state: "fence" };
  if (MD_HEAD_RE.test(line)) return { tokens: [[line, "keyword"]], state: null };
  if (MD_QUOTE_RE.test(line)) return { tokens: [[line, "comment"]], state: null };
  const out = [];
  const len = line.length;
  let i = 0, plainStart = 0;
  const flushPlain = () => { if (i > plainStart) { pushToken(out, line.slice(plainStart, i), "plain"); plainStart = i; } };
  while (i < len) {
    const c = line.charCodeAt(i);
    if (c === 96) { // '`'
      const end = line.indexOf("`", i + 1);
      if (end > i) {
        flushPlain();
        pushToken(out, line.slice(i, end + 1), "string");
        i = end + 1; plainStart = i;
        continue;
      }
    } else if (c === 42 && line.charCodeAt(i + 1) === 42) { // '**'
      MD_BOLD_Y.lastIndex = i;
      const bold = MD_BOLD_Y.exec(line);
      if (bold) {
        flushPlain();
        pushToken(out, bold[0], "type");
        i += bold[0].length; plainStart = i;
        continue;
      }
    } else if (c === 91) { // '['
      MD_LINK_Y.lastIndex = i;
      const link = MD_LINK_Y.exec(line);
      if (link) {
        flushPlain();
        pushToken(out, link[0], "function");
        i += link[0].length; plainStart = i;
        continue;
      }
    }
    i++;
  }
  flushPlain();
  return { tokens: out, state: null };
}

const HTML_TAG_Y = /<\/?[A-Za-z_][\w:-]*/y;
const HTML_ATTR_Y = /([A-Za-z_:@-][\w:.-]*)(?==)/y;
const isHtmlAttrStart = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 58 || c === 64 || c === 45;

function tokenizeMarkup(line, state) {
  const out = [];
  const len = line.length;
  let i = 0;
  let nextState = state;
  if (nextState === "html-comment") {
    const end = line.indexOf("-->");
    if (end < 0) return { tokens: [[line, "comment"]], state: "html-comment" };
    pushToken(out, line.slice(0, end + 3), "comment");
    i = end + 3;
    nextState = null;
  }
  let plainStart = i;
  const flushPlain = () => { if (i > plainStart) { pushToken(out, line.slice(plainStart, i), "plain"); plainStart = i; } };
  while (i < len) {
    const c = line.charCodeAt(i);
    if (c === 60) { // '<'
      if (line.startsWith("<!--", i)) {
        flushPlain();
        const end = line.indexOf("-->", i + 4);
        if (end < 0) {
          pushToken(out, line.slice(i), "comment");
          return { tokens: out, state: "html-comment" };
        }
        pushToken(out, line.slice(i, end + 3), "comment");
        i = end + 3; plainStart = i;
        continue;
      }
      HTML_TAG_Y.lastIndex = i;
      const tagM = HTML_TAG_Y.exec(line);
      if (tagM) {
        flushPlain();
        pushToken(out, tagM[0], "tag");
        i += tagM[0].length; plainStart = i;
        continue;
      }
    } else if (c === 34 || c === 39) { // '"' or "'"
      flushPlain();
      const { end } = readString(line, i, line[i]);
      pushToken(out, line.slice(i, end), "string");
      i = end; plainStart = i;
      continue;
    } else if (isHtmlAttrStart(c)) {
      HTML_ATTR_Y.lastIndex = i;
      const attrM = HTML_ATTR_Y.exec(line);
      if (attrM) {
        flushPlain();
        pushToken(out, attrM[1], "type");
        i += attrM[1].length; plainStart = i;
        continue;
      }
    }
    i++;
  }
  flushPlain();
  return { tokens: out, state: nextState };
}

const YAML_KEY_RE = /^(\s*(?:-\s+)?)([A-Za-z0-9_.-]+)(\s*:)(.*)$/;

function tokenizeYaml(line) {
  const out = [];
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#")) return { tokens: [[line, "comment"]], state: null };
  const keyM = YAML_KEY_RE.exec(line);
  if (keyM) {
    if (keyM[1]) pushToken(out, keyM[1], "plain");
    pushToken(out, keyM[2], "type");
    pushToken(out, keyM[3], "plain");
    if (keyM[4]) {
      const sub = tokenizeCode(keyM[4], "sh", null);
      for (const tok of sub.tokens) pushToken(out, tok[0], tok[1]);
    }
    return { tokens: out, state: null };
  }
  return tokenizeCode(line, "sh", null);
}

const CSS_HEX_Y = /#[0-9a-fA-F]{3,8}\b/y;
const CSS_NUM_Y = /\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg)?\b/y;
const CSS_PROP_Y = /([a-z-]+)(?=\s*:)/y;
const CSS_AT_Y = /@[a-z-]+/y;

function tokenizeCss(line, state) {
  const out = [];
  const len = line.length;
  let i = 0;
  let nextState = state;
  if (nextState === "block-comment") {
    const end = line.indexOf("*/");
    if (end < 0) return { tokens: [[line, "comment"]], state: "block-comment" };
    pushToken(out, line.slice(0, end + 2), "comment");
    i = end + 2;
    nextState = null;
  }
  let plainStart = i;
  const flushPlain = () => { if (i > plainStart) { pushToken(out, line.slice(plainStart, i), "plain"); plainStart = i; } };
  while (i < len) {
    const c = line.charCodeAt(i);
    if (c === 47 && line.charCodeAt(i + 1) === 42) { // '/*'
      flushPlain();
      const end = line.indexOf("*/", i + 2);
      if (end < 0) {
        pushToken(out, line.slice(i), "comment");
        return { tokens: out, state: "block-comment" };
      }
      pushToken(out, line.slice(i, end + 2), "comment");
      i = end + 2; plainStart = i;
      continue;
    }
    if (c === 34 || c === 39) { // '"' or "'"
      flushPlain();
      const { end } = readString(line, i, line[i]);
      pushToken(out, line.slice(i, end), "string");
      i = end; plainStart = i;
      continue;
    }
    if (c === 35) { // '#'
      CSS_HEX_Y.lastIndex = i;
      const hex = CSS_HEX_Y.exec(line);
      if (hex) {
        flushPlain();
        pushToken(out, hex[0], "constant");
        i += hex[0].length; plainStart = i;
        continue;
      }
    } else if (c >= 48 && c <= 57) { // '0'..'9'
      CSS_NUM_Y.lastIndex = i;
      const num = CSS_NUM_Y.exec(line);
      if (num) {
        flushPlain();
        pushToken(out, num[0], "number");
        i += num[0].length; plainStart = i;
        continue;
      }
    } else if ((c >= 97 && c <= 122) || c === 45) { // 'a'..'z' or '-'
      CSS_PROP_Y.lastIndex = i;
      const prop = CSS_PROP_Y.exec(line);
      if (prop) {
        flushPlain();
        pushToken(out, prop[1], "type");
        i += prop[1].length; plainStart = i;
        continue;
      }
    } else if (c === 64) { // '@'
      CSS_AT_Y.lastIndex = i;
      const atRule = CSS_AT_Y.exec(line);
      if (atRule) {
        flushPlain();
        pushToken(out, atRule[0], "keyword");
        i += atRule[0].length; plainStart = i;
        continue;
      }
    }
    i++;
  }
  flushPlain();
  return { tokens: out, state: nextState };
}

const isIdentStart = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36;
const isIdentPart = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 95 || c === 36;
const JSON_COLON_Y = /\s*:/y;
const SH_VAR_Y = /\$(?:\{[^}]+\}|[A-Za-z_]\w*|\d+|\?)/y;
const DECORATOR_Y = /@[A-Za-z_]\w*/y;
const NUM_Y = /(?:0x[0-9a-fA-F_]+|0b[01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)/y;

function classifyUpperWord(word) {
  let hasLower = false;
  for (let k = 1; k < word.length; k++) {
    const c = word.charCodeAt(k);
    if (c >= 97 && c <= 122) hasLower = true;
    else if (!((c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 95)) return "plain";
  }
  return hasLower ? "type" : "constant";
}

function tokenizeCode(line, lang, state) {
  const out = [];
  const len = line.length;
  const isHashComment = lang === "py" || lang === "sh" || lang === "yaml";
  const isSlashComment = lang === "js" || lang === "clang" || lang === "json";
  const isSql = lang === "sql";
  const kwSet = lang === "js" ? JS_KW
    : lang === "py" ? PY_KW
    : lang === "clang" ? CLANG_KW
    : lang === "sh" || lang === "yaml" ? SH_KW
    : lang === "sql" ? SQL_KW
    : null;

  let i = 0;
  let nextState = state;

  // Continue open multi-line constructs from previous line
  if (nextState === "block-comment") {
    const end = line.indexOf("*/");
    if (end < 0) return { tokens: [[line, "comment"]], state: "block-comment" };
    pushToken(out, line.slice(0, end + 2), "comment");
    i = end + 2;
    nextState = null;
  } else if (nextState === "template") {
    const { end, closed } = readString(line, -1, "`");
    pushToken(out, line.slice(0, end), "string");
    if (!closed) return { tokens: out, state: "template" };
    i = end;
    nextState = null;
  } else if (nextState === "py-triple-dq" || nextState === "py-triple-sq") {
    const delim = nextState === "py-triple-dq" ? '"""' : "'''";
    const end = line.indexOf(delim);
    if (end < 0) return { tokens: [[line, "string"]], state: nextState };
    pushToken(out, line.slice(0, end + 3), "string");
    i = end + 3;
    nextState = null;
  }

  let plainStart = i;
  const flushPlain = () => { if (i > plainStart) { pushToken(out, line.slice(plainStart, i), "plain"); plainStart = i; } };

  while (i < len) {
    const c = line.charCodeAt(i);

    // Comments
    if (c === 47) { // '/'
      const c1 = line.charCodeAt(i + 1);
      if (isSlashComment && c1 === 47) {
        flushPlain();
        pushToken(out, line.slice(i), "comment");
        plainStart = len;
        break;
      }
      if ((isSlashComment || isSql) && c1 === 42) {
        flushPlain();
        const end = line.indexOf("*/", i + 2);
        if (end < 0) {
          pushToken(out, line.slice(i), "comment");
          return { tokens: out, state: "block-comment" };
        }
        pushToken(out, line.slice(i, end + 2), "comment");
        i = end + 2; plainStart = i;
        continue;
      }
    } else if (c === 35 && isHashComment) { // '#'
      flushPlain();
      pushToken(out, line.slice(i), "comment");
      plainStart = len;
      break;
    } else if (c === 45 && isSql && line.charCodeAt(i + 1) === 45) { // '--'
      flushPlain();
      pushToken(out, line.slice(i), "comment");
      plainStart = len;
      break;
    }

    // Python triple-quoted multi-line strings
    if (lang === "py" && (c === 34 || c === 39) && line.charCodeAt(i + 1) === c && line.charCodeAt(i + 2) === c) {
      flushPlain();
      const delim = c === 34 ? '"""' : "'''";
      const end = line.indexOf(delim, i + 3);
      if (end < 0) {
        pushToken(out, line.slice(i), "string");
        return { tokens: out, state: c === 34 ? "py-triple-dq" : "py-triple-sq" };
      }
      pushToken(out, line.slice(i, end + 3), "string");
      i = end + 3; plainStart = i;
      continue;
    }

    // Strings (including JS template literals and JSON keys `"foo":`)
    if (c === 34 || c === 39 || (c === 96 && (lang === "js" || lang === "sh"))) {
      flushPlain();
      const { end, closed } = readString(line, i, line[i]);
      const slice = line.slice(i, end);
      let isJsonKey = false;
      if (lang === "json" && c === 34) {
        JSON_COLON_Y.lastIndex = end;
        isJsonKey = JSON_COLON_Y.test(line);
      }
      pushToken(out, slice, isJsonKey ? "type" : "string");
      if (!closed && c === 96 && lang === "js") return { tokens: out, state: "template" };
      i = end; plainStart = i;
      continue;
    }

    // Shell / PowerShell variables ($FOO, ${BAR})
    if (c === 36 && lang === "sh") {
      SH_VAR_Y.lastIndex = i;
      const vm = SH_VAR_Y.exec(line);
      if (vm) {
        flushPlain();
        pushToken(out, vm[0], "constant");
        i += vm[0].length; plainStart = i;
        continue;
      }
    }

    // Decorators / annotations (@foo)
    if (c === 64 && (lang === "js" || lang === "py" || lang === "clang")) {
      DECORATOR_Y.lastIndex = i;
      const dm = DECORATOR_Y.exec(line);
      if (dm) {
        flushPlain();
        pushToken(out, dm[0], "type");
        i += dm[0].length; plainStart = i;
        continue;
      }
    }

    // Numbers
    if (c >= 48 && c <= 57 && (i === 0 || !isIdentPart(line.charCodeAt(i - 1)))) {
      NUM_Y.lastIndex = i;
      const nm = NUM_Y.exec(line);
      if (nm) {
        flushPlain();
        pushToken(out, nm[0], "number");
        i += nm[0].length; plainStart = i;
        continue;
      }
    }

    // Identifiers, keywords, functions, types, constants
    if (isIdentStart(c)) {
      let j = i + 1;
      while (j < len && isIdentPart(line.charCodeAt(j))) j++;
      const word = line.slice(i, j);
      let kind = "plain";
      if (kwSet && (isSql ? kwSet.has(word.toLowerCase()) : kwSet.has(word))) kind = "keyword";
      else if (CONSTANTS.has(word)) kind = "constant";
      else if (PRIMITIVES.has(word)) kind = "type";
      else if (line.charCodeAt(j) === 40) kind = "function"; // '('
      else if (c >= 65 && c <= 90 && word.length > 1) kind = classifyUpperWord(word);
      if (kind !== "plain") {
        flushPlain();
        pushToken(out, word, kind);
        plainStart = j;
      }
      i = j;
      continue;
    }

    i++;
  }
  flushPlain();
  return { tokens: out, state: nextState };
}

/** Stateful tokenizer returning `{ tokens, state }` for multi-line constructs. */
export function tokenizeLineStateful(text, lang = "plain", state = null) {
  if (!text) return { tokens: [[" ", "plain"]], state };
  const expanded = text.indexOf("\t") >= 0 ? text.replaceAll("\t", "    ") : text;
  if (lang === "plain" || expanded.length > MAX_LINE_LEN) return { tokens: [[expanded, "plain"]], state: null };
  if (lang === "md") return tokenizeMarkdown(expanded, state);
  if (lang === "html") return tokenizeMarkup(expanded, state);
  if (lang === "yaml") return tokenizeYaml(expanded);
  if (lang === "css") return tokenizeCss(expanded, state);
  return tokenizeCode(expanded, lang, state);
}

/** Stateless convenience wrapper returning `[[text, kind], ...]` pairs. */
export function tokenizeLine(text, lang = "plain") {
  return tokenizeLineStateful(text, lang, null).tokens;
}

/**
 * Compute changed character range `[start, end)` between an old line and a new line
 * using longest common prefix/suffix. Returns `null` if lines are identical or wholly different.
 */
export function lineChangeRange(a, b) {
  if (!a || !b || a === b) return null;
  let start = 0;
  const minLen = Math.min(a.length, b.length);
  while (start < minLen && a[start] === b[start]) start++;
  let endA = a.length, endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const common = start + (a.length - endA);
  if (common < 2) return null;
  return {
    oldRange: endA > start ? [start, endA] : null,
    newRange: endB > start ? [start, endB] : null,
  };
}

/**
 * Split `[text, kind]` tokens across an intra-line highlight range `[hiStart, hiEnd)`
 * and carry trailing spaces onto the next span (preventing monospace ligature misalignment).
 * Returns `Array<[text, kind, emph]>`.
 */
export function buildSpans(tokens, highlightRange = null) {
  const hasHi = Array.isArray(highlightRange) && highlightRange[1] > highlightRange[0];
  const out = [];
  let carry = "";

  const pushPlain = (text, kind) => {
    const merged = carry ? carry + text : text;
    const mLen = merged.length;
    let body = merged;
    if (mLen > 0 && merged.charCodeAt(mLen - 1) <= 32) {
      body = merged.trimEnd();
      carry = merged.slice(body.length);
    } else {
      carry = "";
    }
    if (!body) return;
    const last = out[out.length - 1];
    if (last && last[1] === kind && last[2] === false) last[0] += body;
    else out.push([body, kind, false]);
  };

  if (!hasHi) {
    for (let i = 0; i < tokens.length; i++) {
      const raw = tokens[i][0], kind = tokens[i][1];
      const text = raw.indexOf("\t") >= 0 ? raw.replaceAll("\t", "    ") : raw;
      pushPlain(text, kind);
    }
    if (carry && !out.length) out.push([carry, "plain", false]);
    return out;
  }

  const h0 = highlightRange[0], h1 = highlightRange[1];
  let pos = 0;
  const pushEmph = (text, kind) => {
    if (carry) {
      const last = out[out.length - 1];
      if (last && !last[2]) last[0] += carry;
      else out.push([carry, "plain", false]);
      carry = "";
    }
    const last = out[out.length - 1];
    if (last && last[1] === kind && last[2] === true) last[0] += text;
    else out.push([text, kind, true]);
  };

  for (let i = 0; i < tokens.length; i++) {
    const raw = tokens[i][0], kind = tokens[i][1];
    const text = raw.indexOf("\t") >= 0 ? raw.replaceAll("\t", "    ") : raw;
    const nextPos = pos + text.length;
    if (nextPos <= h0 || pos >= h1) {
      pushPlain(text, kind);
    } else {
      const s0 = h0 > pos ? h0 - pos : 0;
      const s1 = h1 < nextPos ? h1 - pos : text.length;
      if (s0 > 0) pushPlain(text.slice(0, s0), kind);
      if (s1 > s0) pushEmph(text.slice(s0, s1), kind);
      if (s1 < text.length) pushPlain(text.slice(s1), kind);
    }
    pos = nextPos;
  }
  if (carry && !out.length) out.push([carry, "plain", false]);
  return out;
}

/**
 * Enrich `diffRows` output with stateful syntax tokens (`spans`) and paired `-`/`+` intra-line highlights.
 * Tracks old-side and new-side multi-line comment/string state separately and resets on file/hunk boundaries.
 */
export function colorizeDiffRows(rows, filePath = "") {
  let lang = languageFromPath(filePath);
  const ranges = new Array(rows.length).fill(null);

  for (let i = 0; i < rows.length;) {
    if (rows[i].kind !== "-") { i++; continue; }
    let delEnd = i;
    while (delEnd < rows.length && rows[delEnd].kind === "-") delEnd++;
    let addEnd = delEnd;
    while (addEnd < rows.length && rows[addEnd].kind === "+") addEnd++;
    const delCount = delEnd - i, addCount = addEnd - delEnd;
    if (delCount > 0 && delCount === addCount && delCount <= 12) {
      for (let k = 0; k < delCount; k++) {
        const a = (rows[i + k].text || "").replaceAll("\t", "    ");
        const b = (rows[delEnd + k].text || "").replaceAll("\t", "    ");
        const r = lineChangeRange(a, b);
        if (r) {
          ranges[i + k] = r.oldRange;
          ranges[delEnd + k] = r.newRange;
        }
      }
    }
    i = addEnd;
  }

  let oldState = null, newState = null;
  return rows.map((row, idx) => {
    if (row.kind === "file") {
      const m = /^diff --git a\/.+ b\/(.+)$/.exec(row.text || "");
      if (m) lang = languageFromPath(m[1]);
      oldState = null;
      newState = null;
      return row;
    }
    if (row.kind === "@") {
      oldState = null;
      newState = null;
      return row;
    }
    if (row.kind === "-") {
      const res = tokenizeLineStateful(row.text || "", lang, oldState);
      oldState = res.state;
      return { ...row, spans: buildSpans(res.tokens, ranges[idx]) };
    }
    if (row.kind === "+") {
      const res = tokenizeLineStateful(row.text || "", lang, newState);
      newState = res.state;
      return { ...row, spans: buildSpans(res.tokens, ranges[idx]) };
    }
    if (row.kind === " ") {
      const res = tokenizeLineStateful(row.text || "", lang, newState ?? oldState);
      oldState = res.state;
      newState = res.state;
      return { ...row, spans: buildSpans(res.tokens, ranges[idx]) };
    }
    return row;
  });
}

/** Return true for East Asian Wide / Fullwidth / Emoji code points that occupy ~2 monospace columns. */
export function isWideCodePoint(cp) {
  if (cp < 0x1100) return false;
  return (
    (cp >= 0x1100 && cp <= 0x115f)
    || cp === 0x2329 || cp === 0x232a
    || (cp >= 0x2e80 && cp <= 0x303e)
    || (cp >= 0x3040 && cp <= 0x33ff)
    || (cp >= 0x3400 && cp <= 0x4dbf)
    || (cp >= 0x4e00 && cp <= 0xa4cf)
    || (cp >= 0xac00 && cp <= 0xd7a3)
    || (cp >= 0xf900 && cp <= 0xfaff)
    || (cp >= 0xfe10 && cp <= 0xfe19)
    || (cp >= 0xfe30 && cp <= 0xfe6f)
    || (cp >= 0xff01 && cp <= 0xff60)
    || (cp >= 0xffe0 && cp <= 0xffe6)
    || cp >= 0x1f300
  );
}

function charDisplayCols(cp, wideCols) {
  if ((cp >= 0x0300 && cp <= 0x036f) || cp === 0x200d || (cp >= 0xfe00 && cp <= 0xfe0f)) return 0;
  return isWideCodePoint(cp) ? wideCols : 1;
}

/**
 * Wrap syntax-highlighted spans (`Array<[text, kind, emph]>`) into visual lines of at most `maxCols` columns,
 * preserving syntax token kinds and intra-line word-diff emphasis across line breaks (CJK-aware).
 */
export function wrapSpans(spans, maxCols, wideCols = 2) {
  const limit = Math.max(8, Number(maxCols) || 8);
  const wide = Number.isFinite(wideCols) && wideCols > 0 ? wideCols : 2;
  if (!Array.isArray(spans) || !spans.length) return [[[" ", "plain", false]]];

  const nSpans = spans.length;
  // Fast path 0: if worst-case UTF-16 length * max(1, wide) already fits, no character scan needed.
  let rawLen = 0;
  for (let s = 0; s < nSpans; s++) rawLen += spans[s][0].length;
  if (rawLen * (wide > 1 ? wide : 1) <= limit) return [spans];

  // Single-pass lazy wrapping: scan without allocating until the first wrap point is actually hit.
  let lines = null;
  let curLine = null;
  let col = 0;
  for (let s = 0; s < nSpans; s++) {
    const sp = spans[s], seg = sp[0], kind = sp[1], emph = Boolean(sp[2]);
    const slen = seg.length;
    if (!slen) continue;
    let start = 0;
    for (let i = 0; i < slen;) {
      const c = seg.charCodeAt(i);
      let w, step;
      if (c < 0x0300) {
        w = 1; step = 1;
      } else {
        const cp = c < 0xd800 ? c : seg.codePointAt(i);
        w = charDisplayCols(cp, wide);
        step = cp > 0xffff ? 2 : 1;
      }
      if (col > 0 && col + w > limit) {
        if (!lines) {
          curLine = [];
          for (let p = 0; p < s; p++) {
            const prev = spans[p];
            if (prev[0]) curLine.push([prev[0], prev[1], Boolean(prev[2])]);
          }
          lines = [curLine];
        }
        if (i > start) curLine.push([seg.slice(start, i), kind, emph]);
        curLine = [];
        lines.push(curLine);
        start = i;
        col = 0;
      }
      col += w;
      i += step;
    }
    if (lines && slen > start) curLine.push([start === 0 ? seg : seg.slice(start), kind, emph]);
  }
  if (!lines) return [spans];
  if (!curLine.length && lines.length > 1) lines.pop();
  return lines;
}

/** Memoized row wrapper for `v_virtual_list` wrapped diff rendering. */
export function wrapRowLines(row, maxCols, wideCols = 2) {
  const wideKey = Math.round(wideCols * 100);
  if (row._wrapCols === maxCols && row._wrapWide === wideKey && row._wrappedLines) return row._wrappedLines;
  const baseSpans = row.spans && row.spans.length
    ? row.spans
    : [[(row.text || " ").indexOf("\t") >= 0 ? (row.text || " ").replaceAll("\t", "    ") : (row.text || " "), "plain", false]];
  const wrapped = wrapSpans(baseSpans, maxCols, wideCols);
  row._wrapCols = maxCols;
  row._wrapWide = wideKey;
  row._wrappedLines = wrapped;
  return wrapped;
}
