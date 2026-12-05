// The Files page's logic outside Herdr: git's answers, ignored marks, the tree's rows, the search, sorting, file kinds, the
// icons' order and files, and the shell scripts it runs, for real, in a throwaway repo.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const load = (file) => fs.readFileSync(path.join(__dirname, file), "utf8")
  .replace(/^import [^;]*;\r?\n/gm, "").replace(/^export (async function|function|const) /gm, "$1 ").replace(/^export \{[\s\S]*?\};?\s*$/m, "");
const context = vm.createContext({});
vm.runInContext([load("vendor/ufuzzy.js"), load("file-icons-data.js"), load("file-icons.js"), load("file-tree.js"), load("model.js"),
  "globalThis.m = { join, placeOf, resolveRoot, uFuzzy, fileIcon, folderIcon, FILE_NAMES, FILE_EXTENSIONS, FOLDER_NAMES, LIST, IGNORED, PROBE, REMOTE_SEARCH, RANKED, ancestors, parseListing, parseStatus, parseIgnored, markIgnored, folderEntries, treeRows, terms, narrows, filterPaths, rank, extOf, kindOf, isSvg, isJson, isHtml, formatBytes, imageDimensions, svgDimensions, ZOOM_STEPS, defaultImageMode, computeImageLayout, stepImageZoom, formatJsonPreview, resolveRelPath, describeFileKind, languageOf, readProblem, failedRead, ticket, parseQueryLocation, lineRange, parseRgJson };"].join("\n"), context);
const m = context.m;
const plain = (v) => JSON.parse(JSON.stringify(v));

// A fake `herdr` element tree, and finding in it.
function element(...made) {
  const node = { key: undefined, items: [], handlers: {}, calls: {}, made };
  const proxy = new Proxy(node, { get(target, key) {
    if (key in target) return target[key];
    return (...args) => {
      if (key === "when") { if (args[0]) args[1](proxy); }
      else if (key === "child") node.items.push(args[0]);
      else if (key === "children") node.items.push(...args[0]);
      else if (key === "id") node.key = args[0];
      else if (String(key).startsWith("on_")) node.handlers[typeof args[0] === "string" ? `${key}:${args[0]}` : key] = args.at(-1);
      else node.calls[key] = args;
      return proxy;
    };
  } });
  return proxy;
}
const walk = (node, out = []) => { if (node && typeof node === "object" && node.items) { out.push(node); node.items.forEach((c) => walk(c, out)); } return out; };
const find = (root, id) => walk(root).find((n) => n.key === id) ?? null;
const labels = (root) => walk(root).map((n) => n.calls.accessibility_label?.[0]).filter(Boolean);
const space = (id, folder, active = false, machine = null) => ({ id, folder, machine, active, tabs: [] });

// The page, started in a fake `herdr`: the panel on `page` with Review installed too, every folder holding a.js (changed) and
// b.js. Each folder is in Git but `/n…`. `w` is the world: what ran, what's watched, the editors made, reads held back.
function makePage({ page = "files", spaces = [space("s1", "/r", true)], zeroWrite = false, platform = "macos", distro = null, appDir = "/tmp/none" } = {}) {
  const w = { spaces, windowActive: true, ran: [], read: [], watchers: [], made: [], hold: null, held: [], stall: null, stalled: [], files: ["a.js", "b.js"], notified: 0, unlinked: [], wroteFiles: new Map(), texts: {}, probe: null };
  const shared = { "t3.wrap": false, "t3.navWidth": 300 }, wrote = [], store = new Map(), timers = [], everies = [], failed = [];
  const commands = [];
  let wake = null, running = null;
  // Minimal valid 2x3 PNG base64 for image tests.
  const pngBytes = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x02, 0x00, 0x00, 0x00, 0x03,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]);
  const exec = async (cmd, args, o = {}) => {
    const line = [cmd, ...args].join(" "), cwd = o.cwd ?? (cmd === "sh" ? args[3] : "") ?? "";
    w.ran.push({ line, cwd, on: o.on ?? null });
    if (w.stall?.(line)) await new Promise((r) => w.stalled.push(r));
    if (cmd === "wslpath" && args[1] === "-u") return { code: 0, stdout: args[2].replace(/^C:/, "/mnt/c").replace(/\\/g, "/") + "\n" };
    if (line.includes("rev-parse")) return cwd.startsWith("/n") ? { code: 128, stdout: "" } : { code: 0, stdout: `${cwd}\n\n` };
    if (cmd === "pwd") return { code: 0, stdout: `${cwd}\n` };
    if (line.includes(" status ")) return { code: 0, stdout: "1 .M N... 100644 100644 100644 h1 h2 a.js\0" };
    if (line.includes("ls-files")) return { code: 0, stdout: w.files.map((f) => `${f}\0`).join("") };
    if (cmd === "sh" && args[1] === m.LIST) return { code: 0, stdout: cwd.endsWith("/src") ? "d\0d\0" : "f\0a.js\0f\0b.js\0" };
    if (cmd === "sh" && args[1] === m.PROBE) return { code: 0, stdout: w.probe ? w.probe(args[3]) : "12 0\n" };
    if (cmd === "base64") return { code: 0, stdout: pngBytes.toString("base64") + "\n" };
    if (cmd === "sh" && args[1]?.startsWith("head -c ")) return { code: 0, stdout: "line1\nline2\npartial" };
    return { code: 0, stdout: "" };
  };
  const task = () => ({ cancelled: false, done: false, cancel() { this.cancelled = true; }, is_done() { return this.done || this.cancelled; } });
  // As Herdr's: cancelling a task stops nothing already awaited (a watch, an exec); it only says it's done.
  const cx = {
    notify() { w.notified++; }, stop_propagation() {}, write_to_clipboard() {}, open_url() {}, focus_handle: () => ({ focus() {}, is_focused: () => false }),
    spawn(f) {
      const t = task();
      Promise.resolve().then(() => { running = t; try { return f(cx); } finally { running = null; } }).then(() => { t.done = true; }, (e) => failed.push(e));
      return t;
    },
    sleep: async () => {},
    timer: { every(ms, f) { everies.push([ms, f]); return task(); }, after(ms, f) { timers.push([ms, f]); return task(); } },
  };
  const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); if (failed.length) throw failed[0]; };
  const fire = async (ms) => { for (const [at, f] of timers.splice(0)) if (at <= ms) f(cx); else timers.push([at, f]); await settle(); };
  // A second of Herdr's clock: what runs on the page's repeating timers, hidden or not.
  const tick = async () => { for (const [, f] of everies) f(cx); await settle(); await fire(0); };
  const body = { id: "panel-body", active: page, children: [{ id: "files" }, { id: "review" }] };
  const layout = { id: "root", children: [{ id: "work" }, { id: "panel", children: [body] }] };
  const ctx = vm.createContext({
    View: class {}, div: element, svg: element, image: element, h_flex: element, v_flex: element,
    Input: { new: element }, Editor: { new: element }, TextView: { markdown: element, html: element },
    InputState: { new: () => { let v = ""; return { on() {}, value: () => v, set_value(x) { v = x; } }; } },
    EditorState: { new: (o) => { const e = { wrap: o.soft_wrap, text: o.value, released: false, selected: null, focused: false, set_selected_range(r) { this.selected = r; }, focus() { this.focused = true; }, release() { this.released = true; return true; } }; w.made.push(e); return e; } },
    spaces: () => w.spaces, panes: () => [], focused: () => null, agents: () => [], layout: () => layout,
    theme: () => ({}), settings: () => ({ zoom: 1, font_family: "mono", wsl: distro }), window: () => ({ active: w.windowActive, platform }), home: () => "/Users/test", appHome: () => appDir,
    shared: (k) => shared[k], setShared: (k, v) => { wrote.push(k); shared[k] = v; },
    run() {}, notify() {}, exec,
    readTextFile: async (p) => {
      w.read.push(p);
      if (p in w.texts) {
        const val = w.texts[p];
        if (val instanceof Error) throw val;
        return val;
      }
      return w.hold && p.startsWith(w.hold) ? new Promise((r) => w.held.push(() => r("held\n"))) : "const a = 1;\n";
    },
    watchFolder: (p) => {
      let finish;
      const wait = new Promise((resolve, reject) => {
        const entry = { path: p, task: running, resolve: (paths) => { w.watchers.splice(w.watchers.indexOf(entry) >>> 0, 1); resolve(paths); }, reject };
        w.watchers.push(entry); finish = entry.resolve;
      });
      wait.cancel = () => finish([]);
      return wait;
    },
    nextCommand: () => commands.length ? Promise.resolve(commands.shift()) : new Promise((r) => { wake = r; }),
    fs: {
      unlink: async (p) => { w.unlinked.push(p); w.wroteFiles.delete(p); },
      mkdir: async () => {},
      writeFile: async (p, c) => { w.wroteFiles.set(p, zeroWrite && typeof c !== "string" ? new Uint8Array(0) : c); },
      readFile: async (p, enc) => {
        const v = w.wroteFiles.get(p);
        if (v === undefined) return enc ? '<svg width="32" height="16"></svg>' : pngBytes;
        return enc ? String(v) : v;
      },
    },
    localStorage: { getItem: (k) => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    Buffer, Date, Promise, Math, Number, String, Boolean, Map, Set, Object, Array, JSON, RegExp, Error, Uint8Array,
  });
  const files = ["vendor/ufuzzy.js", "store.js", "list.js", "panel.js", "file-icons-data.js", "file-icons.js", "file-tree.js", "nav-column.js", "workspace.js", "file-menu.js", "panel-states.js", "model.js", "main.js"];
  const buttons = "const drawButton = (() => {\n" + load("button.js") + "\nreturn button;\n})();\n";
  vm.runInContext((buttons + files.map(load).join("\n")).replace("export default class", "globalThis.Mod = class"), ctx);
  const send = (c) => { if (wake) { const x = wake; wake = null; x(c); } else commands.push(c); };
  const view = new ctx.Mod();
  view.init({}, cx);
  const show = (p) => { body.active = p; };
  const activate = (id) => { w.spaces = w.spaces.map((s) => ({ ...s, active: s.id === id })); };
  return { view, cx, w, settle, fire, tick, send, shared, wrote, store, show, activate };
}

async function page() {
  const { view, cx, settle, fire, send, shared, wrote, store } = makePage();
  // Its own choices start from the ones both pages used to share; after that, they're this page's.
  assert.equal(store.get("lines.wrap"), "false", "the old shared wrap is this page's first");
  assert.equal(store.get("nav.width"), "300", "the old shared width is this page's first");
  let root = view.render(cx);
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "row-a.js") && find(root, "row-b.js"), "the folder's files in the tree");
  assert.ok(find(root, "t3-files-nav-full"), "with no file open, the tree fills the full height");

  // A file Review also has opens here alone: no Open in Review in the toolbar or the menu, nothing asked of Review.
  send("open:a.js");
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "t3-files-vsplit"), "opening a file switches to top-bottom split");
  assert.ok(find(root, "t3-files-code"), "the file shows");
  assert.equal(find(root, "t3-files-tabs"), null, "one open file needs no tab strip");
  assert.equal(find(root, "t3-files-review"), null, "no Open in Review button");
  assert.ok(!labels(root).includes("Open in Review"));
  find(root, "row-a.js").handlers["on_mouse_down:right"]();
  root.handlers["on_mouse_down:right"]({ local_position: { x: 10, y: 10 } }, cx);
  root = view.render(cx);
  const items = walk(find(root, "file-menu")).map((n) => n.key).filter((k) => k?.startsWith("file-menu-"));
  assert.ok(items.includes("file-menu-copy-path"), "the row's menu opens");
  assert.ok(!items.some((k) => /open-review|open-files/.test(k)), `no cross-page items: ${items}`);
  find(root, "file-menu-backdrop").handlers["on_mouse_down:left"]({}, cx);

  // Review's old ask to show a file here is left alone.
  shared["t3-files.reveal"] = { space: "s1", file: "b.js", n: Date.now() + 60000 };
  view.render(cx);
  await fire(0);
  root = view.render(cx);
  assert.ok(find(root, "crumb-a.js") && !find(root, "crumb-b.js"), "still on a.js");

  // Wrap is this page's: the button writes nothing both pages share.
  find(root, "t3-files-wrap").handlers.on_click({}, cx);
  assert.equal(store.get("lines.wrap"), "true");
  assert.equal(shared["t3.wrap"], false, "the old shared wrap is left as it was");
  root = view.render(cx);
  await fire(0);
  assert.equal(view.current().view.code.wrap, true, "the editor made again, wrapped");

  // The code keeps the width it was laid out at while its room moves, cut off; the new one once it holds 300 ms.
  const code = () => find(view.render(cx), "t3-files-code");
  const editorWidth = () => code().items[0].calls.w?.[0];
  assert.ok(code().calls.overflow_hidden, "cut off, not scrolled");
  code().handlers.on_size_change({ width: 600, height: 400 }, cx);
  assert.equal(editorWidth(), 600, "the first width at once");
  code().handlers.on_size_change({ width: 640, height: 400 }, cx);
  assert.equal(editorWidth(), 600, "held while it moves");
  await fire(299);
  assert.equal(editorWidth(), 600);
  await fire(300);
  assert.equal(editorWidth(), 640, "the room held: its width");

  // Search and the keyboard's command still work; neither page wrote a request to the other.
  send("search:b");
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "found-0"), "search finds it");
  assert.deepEqual(wrote.filter((k) => /reveal/.test(k)), [], "no cross-page request");

  // Opening a second file shows the recent-files tab strip; closing falls back to the previous file, then full-height tree.
  send("open:b.js");
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "t3-files-tabs"), "2+ open files show quick-switch tabs");
  find(root, "t3-files-close-file").handlers.on_click({ stop_propagation() {} }, cx);
  await settle();
  root = view.render(cx);
  assert.equal(view.current().file, "a.js", "closing b.js returns to a.js");
  assert.equal(find(root, "t3-files-tabs"), null, "back to 1 open file hides tab strip");
  find(root, "t3-files-close-file").handlers.on_click({ stop_propagation() {} }, cx);
  await settle();
  root = view.render(cx);
  assert.equal(view.current().file, null, "closing the last file clears preview");
  assert.ok(find(root, "t3-files-nav-full"), "no open file returns to full-height tree");
}

// It works only for what shows: the Files page, open, in the window in front, for the active space; nothing is watched, so
// nothing runs behind it. The last 3 spaces shown keep all they read; older ones keep their file and open folders, and read
// again when back. A space closed lets go of all of it.
async function resources() {
  const { view, cx, w, tick, settle, show, activate, send } = makePage({ page: "review", spaces: [space("s1", "/r1", true)] });
  const ran = () => w.ran.splice(0).map((r) => r.line);
  const st = (id) => view.states.get(id);
  const full = () => [...view.states.values()].filter((s) => s.entries.size).map((s) => s.id);
  await settle(); ran();

  // Hidden: drawn or not, a while on, nothing read.
  view.render(cx); await tick(); await tick();
  assert.deepEqual(ran(), [], "hidden: no I/O");
  // Shown: read at once.
  show("files"); await tick();
  let lines = ran();
  assert.ok(lines.some((l) => l.includes("rev-parse")) && lines.some((l) => l.includes(" status ")) && lines.some((l) => l.includes(m.LIST)), `read: ${lines}`);
  assert.ok(view.render(cx) && st("s1").entries.has(""));
  // While it shows, asked again every 5 s here; a refresh that took long asks less often (10 times as long), a minute at most.
  await tick();
  assert.deepEqual(ran(), [], "not again within 5 s");
  st("s1").refreshed -= 5000; await tick();
  assert.ok(ran().some((l) => l.includes(" status ")), "again after 5 s");
  st("s1").refreshed -= 5000; st("s1").took = 1000; await tick();
  assert.deepEqual(ran(), [], "a 1 s refresh: not again for 10 s");
  st("s1").refreshed -= 5000; await tick();
  assert.ok(ran().some((l) => l.includes(" status ")), "again after 10 s");
  st("s1").refreshed -= 59000; st("s1").took = 60000; await tick();
  assert.deepEqual(ran(), []);
  st("s1").refreshed -= 1000; await tick();
  assert.ok(ran().some((l) => l.includes(" status ")), "a minute at most");
  st("s1").took = 0;

  // A search showing is found again with each refresh: a file gone leaves it, a new one joins, the lit one stays lit.
  send("search:js"); await settle();
  const paths = () => plain(st("s1").results.map((r) => r.path).sort());
  const lit = () => st("s1").results[st("s1").at].path;
  assert.deepEqual(paths(), ["a.js", "b.js"]);
  st("s1").at = st("s1").results.findIndex((r) => r.path === "b.js");
  w.files = ["0.js", "b.js", "c.js"]; st("s1").refreshed -= 5000; await tick();
  assert.deepEqual(paths(), ["0.js", "b.js", "c.js"], "refreshed: a.js gone, 0.js and c.js in");
  assert.equal(lit(), "b.js", "the lit result stays lit");
  assert.ok(st("s1").at > 0, "lit where it now is, not the first");
  w.files = ["c.js", "d.js", "e.js"]; st("s1").refreshed -= 5000; await tick();
  assert.deepEqual(paths(), ["c.js", "d.js", "e.js"]);
  assert.equal(st("s1").at, 0, "the lit one gone: the first");
  send("search:"); await settle(); w.files = ["a.js", "b.js"];

  // An image shown is copied once: a refresh leaves it be (picking it again reads it again).
  send("open:p.png"); await settle();
  assert.ok(ran().includes("cp /r1/p.png " + st("s1").view.image.replace("cache/", "/tmp/none/cache/")), "the image copied");
  st("s1").refreshed -= 5000; await tick();
  assert.ok(!ran().some((l) => l.startsWith("cp ")), "a refresh copies it no more");

  // Hidden while a folder opens (`src` holds just `d`, which would open with it) or a path is revealed, before the timer
  // has seen it: what comes back is dropped, nothing more is asked, nothing drawn.
  const hiddenMid = async (start, what) => {
    w.stall = (l) => l.includes(m.LIST) && l.endsWith("/r1/src"); start(); await settle();
    assert.equal(w.stalled.length, 1, `${what}: listing src`);
    ran(); show("review"); const notified = w.notified;
    w.stall = null; w.stalled.splice(0).forEach((r) => r()); await settle();
    assert.deepEqual(ran(), [], `${what}: nothing asked after`);
    assert.equal(w.notified, notified, `${what}: nothing drawn`);
    assert.ok(!st("s1").entries.has("src"), `${what}: the answer dropped`);
    show("files"); await tick(); ran();
  };
  await hiddenMid(() => view.toggle(st("s1"), "src", cx), "a folder opening");
  st("s1").expanded.clear(); st("s1").entries.delete("src");
  await hiddenMid(() => view.reveal(st("s1"), "src/d/x.js", cx), "a path revealed");
  st("s1").expanded.clear(); st("s1").entries.delete("src");

  // Hidden mid-read: what comes back is dropped, and nothing more is asked, the open file not read again.
  send("open:a.js"); await settle();
  st("s1").refreshed -= 5000; w.stall = (l) => l.includes(" status "); await tick();
  show("review"); await tick();
  const version = st("s1").version, refreshed = st("s1").refreshed, notified = w.notified;
  ran(); w.read.length = 0; w.stall = null; w.stalled.splice(0).forEach((r) => r()); await settle();
  assert.deepEqual([st("s1").refreshed, w.notified], [refreshed, notified], "hidden: a late refresh notes and draws nothing");
  await tick(); st("s1").refreshed -= 60000; await tick();
  assert.deepEqual(ran(), [], "hidden: a late answer asks nothing more, and no poll");
  assert.deepEqual(w.read, [], "hidden: the file not read again");
  assert.equal(st("s1").version, version, "hidden: a late answer is dropped");
  // The window behind: the same.
  show("files"); await tick(); ran();
  w.windowActive = false; st("s1").refreshed -= 60000; await tick();
  assert.deepEqual(ran(), [], "window behind: no I/O");
  w.windowActive = true; await tick();
  assert.ok(ran().some((l) => l.includes(" status ")), "in front again: read at once");

  // Outside Git and on another machine: listed, asked again while shown (another machine every 10 s).
  w.spaces = [...w.spaces, space("n", "/n"), space("v", "/x", false, "vps")];
  // Hidden while it asks Git where it is: nothing asked after.
  w.stall = (l) => l.includes("rev-parse"); activate("n"); await tick(); show("review");
  w.stall = null; w.stalled.splice(0).forEach((r) => r()); await settle();
  assert.deepEqual(ran(), ["git rev-parse --show-toplevel --show-prefix"], "hidden mid-load: nothing more");
  assert.equal(st("n").git, undefined, "hidden mid-load: Git's answer dropped, so it loads again when back");
  show("files"); await tick();
  assert.ok(ran().some((l) => l.includes(m.LIST)), "outside Git: listed");
  activate("v"); await tick();
  assert.ok(w.ran.filter((r) => r.line.includes(m.LIST)).every((r) => r.on === "vps") && w.ran.some((r) => r.on === "vps"), "another machine's, there");
  ran();
  assert.ok(view.render(cx) && st("v").entries.has(""), "another machine's tree");
  st("v").refreshed -= 5000; await tick();
  assert.deepEqual(ran(), [], "another machine: not within 10 s");
  st("v").refreshed -= 5000; await tick();
  assert.ok(ran().some((l) => l.includes(" status ")), "another machine: again after 10 s");
  // Hidden while another machine's file is checked: it isn't read after.
  w.stall = (l) => l.includes(m.PROBE); view.open(st("v"), "a.js", cx); await settle();
  assert.equal(w.stalled.length, 1, "probing");
  w.read.length = 0; ran(); w.windowActive = false;
  w.stall = null; w.stalled.splice(0).forEach((r) => r()); await settle();
  assert.deepEqual([ran(), w.read], [[], []], "hidden mid-probe: not read");
  w.windowActive = true; await tick();
  assert.ok(w.read.includes("/x/a.js"), "back: read");
  ran();
  assert.ok(w.watchers.length <= 1, "at most one active watch for the shown local space");

  // Four spaces, a file open in each: the oldest lets go of what it read, its editor released, and keeps its file and folders.
  w.spaces = ["s1", "s2", "s3", "s4"].map((id, i) => space(id, `/r${i + 1}`, id === "s1"));
  await tick();
  assert.ok(!view.states.has("n") && !view.states.has("v"), "closed spaces dropped");
  st("s1").expanded.add("src");
  for (const id of ["s1", "s2", "s3", "s4"]) {
    activate(id); await tick(); send("open:a.js"); await settle();
    if (id === "s1") { send("search:b"); await settle(); }
    view.render(cx);
  }
  const old = st("s1");
  assert.equal(st("s1").file, "a.js");
  assert.deepEqual([st("s1").query, st("s1").results], ["b", null], "its search's words kept, not its results");
  assert.deepEqual(full(), ["s2", "s3", "s4"], "three spaces keep all they read");
  assert.equal(old.view, null, "s1's view let go");
  assert.ok(w.made.filter((e) => e.text).length >= 4 && w.made.every((e) => e === st("s2").view?.code || e === st("s3").view?.code || e === st("s4").view?.code || e.released), "every other editor released");
  // Back: read again, its file too.
  w.read.length = 0; ran();
  activate("s1"); await tick();
  assert.ok(ran().some((l) => l.includes(" status ")) && w.read.includes("/r1/a.js"), "back: read again");
  assert.ok(st("s1").view?.code && !st("s1").view.code.released, "its file in an editor again");
  assert.ok(st("s1").expanded.has("src"), "its folders as they were");
  assert.deepEqual(plain(st("s1").results.map((r) => r.path)), ["b.js"], "its search found again");
  assert.deepEqual(full(), ["s3", "s4", "s1"]);

  // A read still under way when its space lets go comes back to nothing: no editor made, nothing kept.
  w.hold = "/r2"; activate("s2"); await tick();
  assert.equal(w.held.length, 1, "s2's file being read");
  for (const id of ["s3", "s4", "s1"]) { activate(id); await tick(); }
  assert.deepEqual(full(), ["s3", "s4", "s1"], "s2 let go");
  const made = w.made.length;
  w.held.splice(0).forEach((r) => r()); await settle();
  assert.equal(w.made.length, made, "a stale read makes no editor");
  assert.equal(st("s2").view, null, "and leaves nothing behind");
  w.hold = null;

  // A space closed: all of it let go.
  const gone = st("s3").view.code;
  w.spaces = w.spaces.filter((s) => s.id !== "s3"); await tick();
  assert.ok(!view.states.has("s3") && gone.released, "a closed space's editor released");
}

(async () => {
  // A listing in the tree's order: folders first, then names as people read them (shared/check-file-tree.cjs has the order).
  assert.deepEqual(plain(m.parseListing("f\0file10\0f\0file2\0")).map((e) => e.name), ["file2", "file10"]);
  assert.deepEqual(plain(m.parseListing("f\0b.txt\0d\0src\0f\0a b.md\0")), [{ name: "src", dir: true }, { name: "a b.md", dir: false }, { name: "b.txt", dir: false }]);
  assert.deepEqual(plain(m.ancestors("a/b/c.js")), ["a", "a/b"]);
  assert.deepEqual([m.join("", "a"), m.join("a", ""), m.join("/r/", "a"), m.join("/", "a")], ["a", "a", "/r/a", "/a"]);

  // Root resolution (1B): anchor to sp.folder inside a project tree, follow pane cwd when sp.folder is home or pane left it.
  {
    const mkSp = (folder, machine = null) => ({ id: "s1", folder, machine, tabs: [{ id: "t1", active: true }] });
    const mkPs = (cwd) => [{ pane: "p1", tab: "t1", cwd }];
    const mkFocus = (cwd) => ({ space: "s1", tab: "t1", pane: "p1", cwd });
    // Default home space -> cd to another drive or subfolder follows pane cwd.
    assert.equal(m.resolveRoot(mkSp("C:\\Users\\w.feng"), mkPs("D:\\"), mkFocus("D:\\"), "C:\\Users\\w.feng"), "D:/");
    assert.equal(m.resolveRoot(mkSp("C:\\Users\\w.feng"), mkPs("C:\\Users\\w.feng\\Desktop"), mkFocus("C:\\Users\\w.feng\\Desktop"), "C:\\Users\\w.feng"), "C:/Users/w.feng/Desktop");
    // Specific project space -> cd into subdirectory stays anchored to sp.folder (case-insensitive on Windows).
    assert.equal(m.resolveRoot(mkSp("D:\\Code\\Work\\Vi-Link"), mkPs("d:\\code\\work\\vi-link\\src\\ui"), mkFocus("d:\\code\\work\\vi-link\\src\\ui"), "C:\\Users\\w.feng"), "D:/Code/Work/Vi-Link");
    // Specific project space -> cd to sibling prefix-colliding folder or different drive follows pane cwd.
    assert.equal(m.resolveRoot(mkSp("D:\\Code\\app"), mkPs("D:\\Code\\app-v2"), mkFocus("D:\\Code\\app-v2"), "C:\\Users\\w.feng"), "D:/Code/app-v2");
    assert.equal(m.resolveRoot(mkSp("D:\\Code\\Work\\Vi-Link"), mkPs("D:\\Code\\Personal\\herdr-t3"), mkFocus("D:\\Code\\Personal\\herdr-t3"), "C:\\Users\\w.feng"), "D:/Code/Personal/herdr-t3");
    // Empty sp.folder -> follows pane cwd; no pane cwd -> keeps sp.folder.
    assert.equal(m.resolveRoot(mkSp(""), mkPs("D:\\"), mkFocus("D:\\"), "C:\\Users\\w.feng"), "D:/");
    assert.equal(m.resolveRoot(mkSp("D:\\Code\\Work\\Vi-Link"), [], null, "C:\\Users\\w.feng"), "D:/Code/Work/Vi-Link");
    // Remote space does not compare against local Windows homeDir.
    assert.equal(m.resolveRoot(mkSp("/home/u/proj", "ubuntu"), mkPs("/home/u/proj/sub"), mkFocus("/home/u/proj/sub"), "C:\\Users\\w.feng"), "/home/u/proj");
    assert.equal(m.resolveRoot(mkSp("/home/u/proj", "ubuntu"), mkPs("/tmp/other"), mkFocus("/tmp/other"), "C:\\Users\\w.feng"), "/tmp/other");
  }

  // Porcelain v2: ordinary, renamed (its origin follows), conflicted, untracked; a path with spaces; outside the folder left out.
  const status = [
    "# branch.oid abc", "1 .M N... 100644 100644 100644 h1 h2 sub/src/a b.js", "1 A. N... 000000 100644 100644 h0 h1 sub/new.js",
    "1 .D N... 100644 100644 000000 h1 h1 sub/gone/x.js", "1 MD N... 100644 100644 000000 h1 h2 sub/md.js",
    "2 R. N... 100644 100644 100644 h1 h1 R100 sub/to.js", "sub/from.js", "u UU N... 100644 100644 100644 100644 h1 h2 h3 sub/conf.txt",
    "? sub/untracked dir/f.txt", "1 .M N... 100644 100644 100644 h1 h2 other/z.js", "",
  ].join("\0");
  const s = m.parseStatus(status, "sub/");
  assert.deepEqual(Object.fromEntries(s.marks), { "src/a b.js": "M", "new.js": "A", "gone/x.js": "D", "md.js": "D", "to.js": "R", "conf.txt": "M", "untracked dir/f.txt": "A" });
  assert.deepEqual(plain([...s.dirs].sort()), ["gone", "src", "untracked dir"]);
  assert.equal(m.parseStatus(status, "").marks.get("other/z.js"), "M", "no prefix: the whole repo");
  assert.equal(m.parseStatus(status, "").marks.has("sub/from.js"), false, "a rename's origin isn't a change of its own");

  // Ignored: what Git names now, the rest cleared; the tree dims all under an ignored folder, and shows a deleted file.
  const ignored = new Set(["dist", "old.log"]);
  m.markIgnored(ignored, "", [{ name: "dist", dir: true }, { name: "old.log", dir: false }, { name: "src", dir: true }], m.parseIgnored("dist/\0"));
  assert.deepEqual(plain([...ignored]), ["dist"]);
  const tree = { entries: new Map([["", [{ name: "dist", dir: true }, { name: "src", dir: true }, { name: "a.md", dir: false }]], ["dist", [{ name: "x.js", dir: false }]], ["src", [{ name: "b.js", dir: false }]]]),
    expanded: new Set(["dist", "src"]), ignored, marks: new Map([["src/c.js", "D"], ["src/b.js", "M"]]) };
  const rows = (st) => m.treeRows(m.folderEntries(st), (p) => st.expanded.has(p));
  assert.deepEqual(plain(rows(tree)).map((r) => [r.path, r.depth, r.ignored, r.gone]),
    [["dist", 0, true, false], ["dist/x.js", 1, true, false], ["src", 0, false, false], ["src/b.js", 1, false, false], ["src/c.js", 1, false, true], ["a.md", 0, false, false]]);
  tree.expanded.delete("src");
  assert.equal(rows(tree).some((r) => r.path.startsWith("src/")), false, "a closed folder's rows go");
  // A folder holding just a folder is one row with it once open, ignored as its last folder is.
  const chain = { entries: new Map([["", [{ name: "a", dir: true }]], ["a", [{ name: "b", dir: true }]], ["a/b", [{ name: "c.js", dir: false }]]]),
    expanded: new Set(["a", "a/b"]), ignored: new Set(["a/b"]), marks: new Map() };
  assert.deepEqual(plain(rows(chain)).map((r) => [r.path, r.name, r.ignored]), [["a/b", "a / b", true], ["a/b/c.js", "c.js", true]]);

  // Search: every term, case aside; a longer query starts from the last one's matches; it pauses every 5000, and stops
  // when a newer query comes.
  assert.deepEqual(plain(m.terms("  Review  DIFF ")), ["review", "diff"]);
  assert.equal(m.narrows("review d", "review"), true);
  assert.equal(m.narrows("revie", "review"), false);
  const paths = Array.from({ length: 12000 }, (_, i) => `packages/pkg-${i % 7}/src/Component-${i}.tsx`), lower = paths.map((p) => p.toLowerCase());
  let pauses = 0;
  const pause = async () => { pauses++; };
  const all = await m.filterPaths(lower, m.terms("PKG-3 component-1"), null, pause);
  assert.equal(pauses, 2, "12000 paths: two pauses");
  assert.ok(all.length > 0 && all.every((i) => paths[i].includes("pkg-3") && paths[i].includes("Component-1")));
  const narrower = await m.filterPaths(lower, m.terms("pkg-3 component-11"), all, pause);
  assert.deepEqual(plain(narrower), plain(await m.filterPaths(lower, m.terms("pkg-3 component-11"), null, pause)), "from the last matches, the same as from all");
  let calls = 0;
  assert.equal(await m.filterPaths(lower, ["src"], null, pause, () => ++calls < 1), null, "a newer query stops it");

  // Ranking: uFuzzy's best first with the letters it matched; what it can't match (terms out of order) after; at most `limit`.
  const uf = new m.uFuzzy();
  const ranked = plain(m.rank(uf, ["docs/review/notes.md", "extras/mods/review/diff.js", "diff/review.js"], "review diff", 10));
  assert.equal(ranked.length, 3);
  assert.equal(ranked[0].path, "extras/mods/review/diff.js");
  assert.deepEqual(ranked[0].ranges.map(([a, b]) => "extras/mods/review/diff.js".slice(a, b)).join("|"), "review|diff");
  assert.deepEqual(ranked.find((r) => r.path === "diff/review.js").ranges, [], "out of order: kept, unmarked");
  assert.equal(m.rank(uf, paths.slice(0, 50), "src", 20).length, 20);

  // Kinds and the Editor's languages.
  assert.equal(m.kindOf("a/Logo.PNG"), "image");
  assert.equal(m.kindOf("README.md"), "markdown");
  assert.equal(m.kindOf("Makefile"), "text");
  for (const [name, lang] of [["a.tsx", "js"], ["a.jsonc", "json"], ["a.yml", "yaml"], ["a.rs", "rust"], ["Makefile", "makefile"], ["GNUmakefile", "makefile"], ["a.hpp", "cpp"], ["a.toml", undefined], ["a.md", undefined], ["Dockerfile", undefined]])
    assert.equal(m.languageOf(name), lang, name);
  assert.match(m.readProblem(new Error("Text file exceeds 1 MiB")), /larger than 1 MB/);
  assert.deepEqual([m.failedRead("This file can't be read."), m.failedRead("This image can't be read."), m.failedRead("This is a binary file, so there's no text to show."), m.failedRead("This file was deleted.")], [true, true, false, false], "a failed read is retried from the error bar; what a file is, said on the page");
  assert.match(m.readProblem("stream did not contain valid UTF-8"), /binary/);
  assert.match(m.readProblem("Is a directory (os error 21)"), /can't be read/);

  // A newer request of the same kind makes the older one's answer stale; another kind's doesn't.
  const st = {};
  const first = m.ticket(st, "file"), list = m.ticket(st, "list:"), second = m.ticket(st, "file");
  assert.equal(first(), false);
  assert.equal(second(), true);
  assert.equal(list(), true);

  // Icons, in VS Code's order: the name with its folder, the name, the longest extension, the plain file; case aside.
  assert.equal(m.fileIcon("index.D.ts"), "icons/cat/typescript-def.svg");
  assert.equal(m.fileIcon("src/app.ts"), "icons/cat/typescript.svg", "a path: its name");
  assert.equal(m.fileIcon("PACKAGE.json"), `icons/cat/${m.FILE_NAMES["package.json"]}.svg`);
  assert.equal(m.fileIcon("ci.yml", ".github/workflows/ci.yml"), `icons/cat/${m.FILE_EXTENSIONS["workflows/yml"]}.svg`);
  assert.notEqual(m.FILE_EXTENSIONS["workflows/yml"], m.FILE_EXTENSIONS.yml);
  assert.equal(m.fileIcon("no-such.thing"), "icons/cat/_file.svg");
  assert.equal(m.fileIcon("constructor"), "icons/cat/_file.svg", "not Object's");
  assert.equal(m.folderIcon("packages/cli/SRC", true), "icons/cat/folder_src_open.svg");
  assert.equal(m.folderIcon("whatever"), "icons/cat/_folder.svg");
  // Every icon the data names is in this mod's icons/cat: a missing one draws nothing.
  const names = new Set(["_file", "_folder", "_folder_open", ...Object.values(m.FILE_NAMES), ...Object.values(m.FILE_EXTENSIONS), ...Object.values(m.FOLDER_NAMES).flatMap((f) => [f, `${f}_open`])]);
  for (const n of names) assert.ok(fs.existsSync(path.join(__dirname, "icons/cat", `${n}.svg`)), `icons/cat/${n}.svg`);

  // The shell scripts, run: listing, ignored, the remote probe and search, in a repo with awkward names.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "t3-files-check-"));
  const shBin = (() => {
    try { execFileSync("sh", ["-c", "exit 0"]); return "sh"; }
    catch {
      const gitSh = "C:\\Program Files\\Git\\bin\\sh.exe";
      if (fs.existsSync(gitSh)) return gitSh;
      return "sh";
    }
  })();
  try {
    const sh = (script, args, cwd = dir) => execFileSync(shBin, ["-c", script, "t3-files", ...args], { cwd, encoding: "latin1", stdio: ["ignore", "pipe", "ignore"] });
    const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir });
    git("init", "-q");
    fs.mkdirSync(path.join(dir, "src/deep"), { recursive: true });
    fs.mkdirSync(path.join(dir, "node_modules/pkg"), { recursive: true });
    fs.writeFileSync(path.join(dir, ".gitignore"), "node_modules/\n*.log\n");
    fs.writeFileSync(path.join(dir, "src/Read Me.md"), "# hi\n");
    fs.writeFileSync(path.join(dir, "src/deep/Main.TS"), "x\n");
    fs.writeFileSync(path.join(dir, ".env"), "A=1\n");
    fs.writeFileSync(path.join(dir, "app.log"), "log\n");
    fs.writeFileSync(path.join(dir, "node_modules/pkg/i.js"), "\n");
    fs.writeFileSync(path.join(dir, "bin.dat"), Buffer.from([1, 0, 2, 3]));
    git("add", "-A");
    git("commit", "-qm", "x");
    assert.deepEqual(plain(m.parseListing(sh(m.LIST, [dir]))).map((e) => `${e.dir ? "d" : "f"}:${e.name}`),
      ["d:node_modules", "d:src", "f:.env", "f:.gitignore", "f:app.log", "f:bin.dat"], ".git left out, dotfiles in");
    assert.throws(() => sh(m.LIST, [path.join(dir, "nope")]), "a folder that's gone fails");
    assert.deepEqual(plain([...m.parseIgnored(sh(m.IGNORED, [dir, ""]))].sort()), ["app.log", "node_modules"]);
    assert.deepEqual(plain([...m.parseIgnored(sh(m.IGNORED, [path.join(dir, "src"), "src/"]))]), [], "nothing ignored: no failure");
    assert.equal(sh(m.PROBE, [path.join(dir, "bin.dat")]).trim(), "4 1");
    assert.equal(sh(m.PROBE, [path.join(dir, "src/Read Me.md")]).trim(), "5 0");
    assert.throws(() => sh(m.PROBE, [path.join(dir, "nope")]));
    const search = (q) => sh(m.REMOTE_SEARCH, [q]).split("\n").filter(Boolean).sort();
    assert.deepEqual(search("main src"), ["src/deep/Main.TS"]);
    assert.deepEqual(search("read me"), ["src/Read Me.md"]);
    assert.deepEqual(search("'\\\"$(x)"), [], "the query is data");
    assert.deepEqual(search("pkg"), [], "ignored files aren't searched");
    fs.rmSync(path.join(dir, ".git"), { recursive: true });
    assert.deepEqual(search("pkg"), ["node_modules/pkg/i.js"], "outside Git: find");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  await page();
  await resources();
  await previews();
  await nativeWslPreviews();
  console.log("t3-files checks passed");
})().catch((e) => { console.error(e); process.exit(1); });

async function previews() {
  // Unit checks: image dimension parsers (PNG, GIF, BMP, ICO, WebP VP8/VP8L/VP8X, JPEG), SVG dims, zoom layout, JSON, links.
  assert.equal(m.kindOf("icon.ico"), "image");
  assert.equal(m.kindOf("photo.BMP"), "image");
  assert.equal(m.kindOf("hero.avif"), "image");
  assert.equal(m.isSvg("logo.SVG"), true);
  assert.equal(m.isJson("data.json"), true);
  assert.equal(m.isHtml("index.HTML"), true);
  assert.deepEqual([m.formatBytes(512), m.formatBytes(1536), m.formatBytes(458803), m.formatBytes(2.5 * 1024 * 1024)], ["512 B", "1.5 KB", "448 KB", "2.5 MB"]);
  assert.equal(m.describeFileKind("report.pdf"), "PDF document");
  assert.equal(m.describeFileKind("unknown.bin"), "Binary file");

  // PNG 390x5195
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  png[18] = 0x01; png[19] = 0x86; png[22] = 0x14; png[23] = 0x4b;
  assert.deepEqual(plain(m.imageDimensions(png)), { width: 390, height: 5195 });

  // GIF 320x240
  const gif = Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x40, 0x01, 0xf0, 0x00]);
  assert.deepEqual(plain(m.imageDimensions(gif)), { width: 320, height: 240 });

  // BMP 640x480 (negative top-down height)
  const bmp = Buffer.alloc(26);
  bmp.write("BM", 0); bmp.writeInt32LE(640, 18); bmp.writeInt32LE(-480, 22);
  assert.deepEqual(plain(m.imageDimensions(bmp)), { width: 640, height: 480 });

  // ICO with 16x16 and 256x256 (0 encodes 256)
  const ico = Buffer.alloc(6 + 32);
  ico[2] = 1; ico[4] = 2; ico[6] = 16; ico[7] = 16; ico[22] = 0; ico[23] = 0;
  assert.deepEqual(plain(m.imageDimensions(ico)), { width: 256, height: 256 });

  // JPEG SOF0 800x600
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x02, 0x58, 0x03, 0x20, 0x01, 0x01, 0x11, 0x00]);
  assert.deepEqual(plain(m.imageDimensions(jpg)), { width: 800, height: 600 });

  // WebP VP8X 1200x800
  const webp = Buffer.alloc(30);
  webp.write("RIFF", 0); webp.write("WEBP", 8); webp.write("VP8X", 12);
  const w1 = 1199, h1 = 799;
  webp[24] = w1 & 255; webp[25] = (w1 >> 8) & 255; webp[26] = (w1 >> 16) & 255;
  webp[27] = h1 & 255; webp[28] = (h1 >> 8) & 255; webp[29] = (h1 >> 16) & 255;
  assert.deepEqual(plain(m.imageDimensions(webp)), { width: 1200, height: 800 });

  // SVG dimensions from width/height and viewBox
  assert.deepEqual(plain(m.svgDimensions('<svg width="48px" height="24px"></svg>')), { width: 48, height: 24 });
  assert.deepEqual(plain(m.svgDimensions('<svg viewBox="0 0 120 60"></svg>')), { width: 120, height: 60 });

  // Tall screenshot defaults to Fit Width; small icon does not upscale in Fit mode
  assert.equal(m.defaultImageMode({ width: 390, height: 5195 }, { width: 500, height: 400 }), "width");
  assert.equal(m.defaultImageMode({ width: 800, height: 600 }, { width: 500, height: 400 }), "fit");
  assert.deepEqual(plain(m.computeImageLayout({ width: 24, height: 24 }, { width: 500, height: 400 }, "fit", 1)), { width: 24, height: 24, scale: 1 });
  assert.deepEqual(plain(m.computeImageLayout({ width: 390, height: 5195 }, { width: 500, height: 400 }, "width", 1)), { width: 390, height: 5195, scale: 1 });
  assert.equal(m.stepImageZoom(1, 1), 1.25);
  assert.equal(m.stepImageZoom(1, -1), 0.75);

  // Minified JSON auto-pretty + relative Markdown link resolution
  const minified = JSON.stringify({ alpha: "x".repeat(120), beta: "y".repeat(120) });
  const fmt = m.formatJsonPreview(minified);
  assert.ok(fmt && fmt.minified && fmt.pretty.includes("\n"));
  assert.equal(m.resolveRelPath("docs/user/guide.md", "../adr/0001.md#top"), "docs/adr/0001.md");
  assert.equal(m.resolveRelPath("README.md", "https://example.com"), null);
  assert.equal(m.resolveRelPath("README.md", "../../etc/passwd"), null);

  // Page integration: remote image 0-byte fs.writeFile fallback (Herdr 0.1.16 workaround) + large remote text head preview + SVG/JSON/HTML/binary views.
  const { view, cx, w, settle, send } = makePage({ spaces: [space("v", "/x", true, "ubuntu")], zeroWrite: true, platform: "windows" });
  w.probe = (p) => p.endsWith("big.log") ? "2097152 0\n" : p.endsWith("app.pdf") ? "4096 12\n" : "32 0\n";
  w.texts["/x/min.json"] = minified;
  w.texts["/x/logo.svg"] = '<svg width="32" height="16"></svg>';
  w.texts["/x/page.html"] = "<h1>Hello</h1>";
  view.render(cx);
  await settle();

  // Remote PNG with zeroWrite=true must trigger .b64 fallback + PowerShell decode and clean up .b64.
  send("open:shot.png");
  await settle();
  let root = view.render(cx);
  assert.ok(find(root, "t3-files-image"), "remote image renders viewer");
  assert.deepEqual(plain(view.current().view.dims), { width: 2, height: 3 }, "parsed PNG dimensions");
  assert.ok(w.ran.some((r) => r.line.includes("FromBase64String")), "0-byte Uint8Array writeFile fell back to PowerShell base64 decode");
  assert.ok(w.unlinked.some((p) => p.endsWith(".b64")), "temporary .b64 cleaned up");
  const firstImg = view.current().view.image;

  // Switching away uncached previous image (fixes cache leak).
  send("open:big.log");
  await settle();
  root = view.render(cx);
  assert.ok(w.unlinked.some((p) => p.endsWith(firstImg)), "switching files uncaches old image");
  assert.ok(find(root, "t3-files-truncated"), "large >1MB text file shows truncated head preview banner");
  assert.ok(find(root, "t3-files-code"), "large >1MB text file renders head in code viewer");

  // Binary file gets actionable binary card.
  send("open:app.pdf");
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "t3-files-binary"), "binary file renders rich info card");

  // Minified JSON auto-prettifies and toggles back to Raw.
  send("open:min.json");
  await settle();
  root = view.render(cx);
  assert.equal(view.current().view.jsonMode, "pretty", "minified JSON defaults to Pretty");
  assert.ok(find(root, "t3-files-json-raw"), "JSON Raw toggle shown");
  find(root, "t3-files-json-raw").handlers.on_click({}, cx);
  assert.equal(view.current().view.jsonMode, "raw");

  // SVG toggles Preview / Code; HTML toggles Code / Preview.
  send("open:logo.svg");
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "t3-files-image") && find(root, "t3-files-svg-code"), "SVG defaults to image Preview with Code toggle");
  find(root, "t3-files-svg-code").handlers.on_click({}, cx);
  root = view.render(cx);
  assert.ok(find(root, "t3-files-code"), "SVG Code mode renders editor");

  send("open:page.html");
  await settle();
  root = view.render(cx);
  assert.ok(find(root, "t3-files-code") && find(root, "t3-files-html-preview"), "HTML defaults to Code with Preview toggle");
  find(root, "t3-files-html-preview").handlers.on_click({}, cx);
  root = view.render(cx);
  assert.ok(find(root, "t3-files-html"), "HTML Preview mode renders TextView.html");

  // Line/column query parsing, UTF-16 lineRange, and rg --json parsing (including CJK byte->UTF-16 offsets)
  assert.deepEqual(plain(m.parseQueryLocation("src/main.js:42:7")), { query: "src/main.js", line: 42, col: 7 });
  assert.deepEqual(plain(m.parseQueryLocation(":15")), { query: "", line: 15, col: null });
  assert.deepEqual(plain(m.parseQueryLocation("plain.js")), { query: "plain.js", line: null, col: null });
  const lr = m.lineRange("first\nsecond line\nthird", 2, 8, 4);
  assert.equal(lr.line, 2);
  assert.equal("first\nsecond line\nthird".slice(lr.start, lr.end), "line");
  const cjkLine = "  // 你好 target here\n";
  const byteStart = Buffer.byteLength("  // 你好 ", "utf8");
  const byteEnd = byteStart + Buffer.byteLength("target", "utf8");
  const rgCjk = JSON.stringify({
    type: "match",
    data: { path: { text: ".\\src\\hi.js" }, lines: { text: cjkLine }, line_number: 12, submatches: [{ start: byteStart, end: byteEnd }] },
  });
  const parsedRg = m.parseRgJson(rgCjk + "\n", 10);
  assert.equal(parsedRg.matches.length, 1);
  assert.equal(parsedRg.matches[0].path, "src/hi.js");
  assert.equal(parsedRg.matches[0].line, 12);
  const [r0, r1] = parsedRg.matches[0].ranges[0];
  assert.equal(parsedRg.matches[0].snippet.slice(r0, r1), "target", "CJK UTF-8 byte offsets map to exact UTF-16 snippet range");

  // Page integration: opening with :line jumps & highlights in EditorState, and `t3.filesOpen` shared request works outside render().
  const jumpPage = makePage({ spaces: [space("j1", "/j", true)] });
  jumpPage.w.texts["/j/a.js"] = "line one\nline two target\nline three\n";
  jumpPage.view.render(jumpPage.cx);
  await jumpPage.settle();
  jumpPage.send("open:a.js:2");
  await jumpPage.settle();
  await jumpPage.fire(16);
  const ed = jumpPage.view.current().view.code;
  assert.equal(jumpPage.view.current().jumpLine, 2);
  assert.equal(ed.text.slice(ed.selected.start, ed.selected.end), "line two target", "open:file:line selects target line");
}

async function nativeWslPreviews() {
  const { view, cx, w, settle, send } = makePage({
    spaces: [space("wsl-local", "/home/dev/项目", true)], platform: "windows", distro: "Ubuntu-24.04", appDir: "C:/Users/test/.config/herdr-app",
  });
  view.render(cx);
  await settle();
  assert.equal(view.current().entries.get("")[0].name, "a.js", "native WSL lists its Linux folder through the guest");
  assert.ok(view.menuItems(view.current(), "a.js").some(item => item.id === "copy-windows-path"));

  w.texts["/home/dev/项目/big.log"] = new Error("File exceeds 1 MiB");
  w.probe = () => "2097152 0\n";
  send("open:big.log");
  await settle();
  assert.equal(view.current().view.text, "line1\nline2\n");
  send("open:预览 image.png");
  await settle();
  assert.ok(view.current().view.image, "guest image is copied to the app cache");
  assert.ok(w.ran.some(r => r.line.startsWith("cp /home/dev/项目/预览 image.png /mnt/c/Users/test/.config/herdr-app/cache/t3-files/")));
  assert.ok(!w.ran.some(r => r.line.includes("Get-ChildItem") || r.line.includes("[IO.File]::OpenRead")));
}
