import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { treeRows, pathEntries, sortEntries, treeList, treeRow, revealRow, statusBadge } from "./file-tree.js";
import { foldAllButton } from "./nav-column.js";
import { PANE, checkMark } from "./controls.js";
import { groupFiles } from "./rows.js";
import { categoryIcon, criticalMark } from "./groups.js";
import { fileMenuItems, agentFor, runCommon, wslMachine } from "./file-menu.js";
import { spaces, window as appWindow } from "herdr";

export const TREE = "review-files";

// The column's head, as T3's diff file tree's: `Files` and how many, then Collapse all / Expand all.
export function navHead(view, t) {
  treeOf(view);
  // The group shown's, as the tree lists them.
  const g = view.group(), count = g ? groupFiles(g).length + g.missing.length + g.children.reduce((n, c) => n + c.missing.length, 0) : 0;
  const dirs = view.treeOf.dirs, folded = dirs.some(path => !isOpen(view, path));
  return h_flex().flex_1().min_w(0).gap(4).items_center()
    // 8 in, where Files' search icon and the rows' chevrons start.
    .child(div().text_size(12).font_medium().child("Files"))
    .child(div().id("review-nav-count").flex_1().min_w(0).text_size(11).text_color(t.dim).child(String(count)))
    .when(dirs.length > 0, el => el.child(foldAllButton(t, `mods/${PANE}`, "review-fold-all", folded, (cx) => {
      for (const path of dirs) setOpen(view, path, folded);
      cx.notify();
    }, view)));
}

/**
 * The group shown in the panel's file tree (file-tree.js), open and in the diff's order: its folders and files, then its
 * subgroups'. The reviewed box leads every row, after the chevron, three-state on a folder or subgroup; a reviewed file is
 * struck through and dimmed. The file in front (`current`) is selected. Only the rows in view are drawn: a review runs to
 * thousands of files.
 */
export function fileTree(view, t) {
  const mod = `mods/${PANE}`;
  const rows = treeOf(view), dirFiles = view.treeOf.dirFiles;
  if (view.dirStats?.review !== view.review || view.dirStats.group !== view.groupKey || view.dirStats.marks !== view.marks || view.dirStats.closed !== view.dirsMoved) {
    const counts = new Map();
    for (const [key, paths] of dirFiles) {
      let total = 0, done = 0;
      for (let i = 0; i < paths.length; i++) {
        const f = view.fileAt(paths[i]);
        if (!f) continue;
        total++;
        if (f.reviewed) done++;
      }
      counts.set(key, { total, done });
    }
    view.dirStats = { review: view.review, group: view.groupKey, marks: view.marks, closed: view.dirsMoved, counts };
  }
  const counts = view.dirStats.counts;
  const checkbox = (id, getFiles, total, done, label) => {
    const state = !done ? "none" : done === total ? "all" : "some";
    return checkMark(t, state).id(id).role("check_box").accessibility_label(`${label}: ${done} of ${total} reviewed`)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click((_e, cx) => { cx.stop_propagation(); view.setReviewed(getFiles(), state !== "all", cx); });
  };
  const ringed = view.handle.is_focused() && view.focusPath ? rows.findIndex(r => r.path === view.focusPath) : -1;
  // The file in front, wherever the list or a key put it, shows in the tree.
  if (view.revealedCurrent !== view.current) { view.revealedCurrent = view.current; if (view.current) revealRow(view, TREE, view.current); }
  const draw = (row, i) => {
    const focused = i === ringed;
    if (row.group) {
      const g = row.group, critical = g.critical || g.children.some(c => c.critical);
      const stat = counts.get(`g:${g.key}`) ?? { total: 0, done: 0 };
      const getFiles = () => groupFiles(g).map(path => view.fileAt(path)).filter(Boolean);
      // As the app's DiffGroupNavItem, in one 24 row: its category icon, title, critical mark and how many files.
      return treeRow(t, mod, row, `tree-g-${g.key}`, { focused, icon: categoryIcon(t, g.category, true),
        leading: checkbox(`tree-gcheck-${g.key}`, getFiles, stat.total, stat.done, g.label),
        trailing: h_flex().flex_none().gap(6).items_center()
          .when(critical, el => el.child(criticalMark(t, 14)))
          .child(div().text_size(11).text_color(t.dim).child(String(stat.total))) })
        .on_click((_e, cx) => { view.focusPath = null; pickGroup(view, row, cx); });
    }
    if (row.dir) {
      const paths = dirFiles.get(row.path) ?? [];
      const stat = counts.get(row.path) ?? { total: 0, done: 0 };
      const getFiles = () => paths.map(path => view.fileAt(path)).filter(Boolean);
      return treeRow(t, mod, row, `tree-d-${row.path}`, { focused, leading: checkbox(`tree-dcheck-${row.path}`, getFiles, stat.total, stat.done, row.name) })
        .on_click((_e, cx) => { view.focusPath = null; toggleDir(view, row.path, cx); })
        .on_mouse_down("right", () => { view.menuFor = { path: row.real, files: getFiles().map(f => f.path), dir: true }; });
    }
    // A removed file has no box: its slot stays, so the icons line up.
    if (row.missing) return treeRow(t, mod, row, `tree-m-${row.path}`, { focused, dim: true, struck: true, leading: div().size(16).flex_none() });
    const f = view.fileAt(row.path);
    if (!f) return div().id(`tree-f-${row.path}`);
    return treeRow(t, mod, row, `tree-f-${row.path}`, { selected: view.current === row.path, focused, status: LETTER[f.status] ?? "M", dim: f.reviewed, struck: f.reviewed,
      leading: checkMark(t, f.changed ? "changed" : f.reviewed ? "all" : "none").id(`tree-check-${row.path}`).role("check_box")
        .accessibility_label(f.reviewed ? `${row.path}: reviewed` : `${row.path}: not reviewed`)
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click((_e, cx) => { cx.stop_propagation(); view.setReviewed(f, !f.reviewed, cx); }) })
      .on_click((_e, cx) => { view.focusPath = null; view.select(row.path, cx); })
      .on_mouse_down("right", () => { view.menuFor = { path: row.path, files: [row.path], dir: false }; });
  };
  return treeList(view, TREE, rows, draw);
}

/**
 * The tree's entries (file-tree.js's treeRows takes them) for one group: its own files at the top, then its subgroups (a
 * subgroup's path `group:<key>`, never joined to a folder), each with its files. A subgroup's folder's path is the subgroup's
 * and its own (`group:<key>/src`), as a folder can be in two; `real` is its own, `owner` the group whose files it holds.
 */
export function reviewEntries(top) {
  const kids = new Map([["", []]]);
  if (!top) return kids;
  const files = (at, g) => {
    const own = pathEntries([...g.files.map(path => ({ path })), ...g.missing.map(path => ({ path, missing: true }))]);
    // Files were ordered on read; only missing paths still need merging into that order.
    for (const [dir, list] of own) kids.set(at && dir ? `${at}/${dir}` : at || dir, (g.missing.length ? sortEntries(list) : list).map(e => e.dir ? { ...e, path: at ? `${at}/${e.path}` : e.path, real: e.path, owner: g } : e));
  };
  const group = (g, parent, at) => {
    kids.get(parent === top ? "" : `group:${parent.key}`).push({ name: g.label, dir: true, path: at, group: g, parent, flat: false });
    files(at, g);
    for (const child of g.children) group(child, g, `group:${child.key}`);
  };
  files("", top);
  for (const child of top.children) group(child, top, `group:${child.key}`);
  return kids;
}

// The tree's rows, made again only for another read or group, or a folder opened or closed.
export function treeOf(view) {
  if (view.treeOf?.review !== view.review || view.treeOf.group !== view.groupKey || view.treeOf.closed !== view.dirsMoved) {
    const top = view.group();
    const kids = reviewEntries(top);
    const dirFiles = new Map();
    const indexGroup = (g, prefix) => {
      if (!g) return;
      dirFiles.set(`g:${g.key}`, groupFiles(g));
      for (let i = 0; i < g.files.length; i++) {
        const p = g.files[i];
        for (let at = p.indexOf("/"); at > 0; at = p.indexOf("/", at + 1)) {
          const d = prefix ? `${prefix}/${p.slice(0, at)}` : p.slice(0, at);
          let arr = dirFiles.get(d);
          if (!arr) { arr = []; dirFiles.set(d, arr); }
          arr.push(p);
        }
      }
      for (let i = 0; i < g.children.length; i++) indexGroup(g.children[i], `group:${g.children[i].key}`);
    };
    if (top) indexGroup(top, "");
    view.treeOf = { review: view.review, group: view.groupKey, closed: view.dirsMoved, dirs: [...kids.keys()].filter(Boolean),
      dirFiles, rows: treeRows(rel => kids.get(rel) ?? [], path => isOpen(view, path)) };
  }
  return view.treeOf.rows;
}

// Folders start folded, as Files'; a subgroup's row (`group:<key>`) open. `flipped` holds the rows turned from that.
export const isOpen = (view, path) => (path.startsWith("group:") && path.indexOf("/", 6) === -1) !== view.flipped.has(path);
export function setOpen(view, path, open) {
  if (isOpen(view, path) === open) return false;
  view.flipped.has(path) ? view.flipped.delete(path) : view.flipped.add(path);
  view.dirsMoved = (view.dirsMoved ?? 0) + 1;
  return true;
}

export function toggleDir(view, path, cx) {
  setOpen(view, path, !isOpen(view, path));
  cx.notify();
}

/** A subgroup's row: opened, and its header brought to the diff's top. */
export function pickGroup(view, row, cx) {
  setOpen(view, row.path, true);
  const index = view.items().findIndex(item => item.key === `g:${row.group.key}`);
  if (index >= 0) view.scrollToTop(index, cx);
  cx.notify();
}

/** The groups list's row: that group shown, the diff and the tree from their tops. */
export function showGroup(view, key, cx) {
  if (key !== view.groupKey) { view.groupKey = key; view.version++; view.scrollTop = { ...view.scrollTop, [TREE]: 0 }; view.scrollToTop(0, cx); }
  cx.notify();
}

// The file's or folder's menu (file-menu.js), `target` as its row's right-click noted it: `path` from the repository's top,
// `files` the reviewed box's. Its relative path is from the space's folder where the repository holds it.
export function menuItems(view, target) {
  const abs = `${view.root}/${target.path}`, folder = spaces().find(s => s.id === view.space)?.folder?.replace(/\/$/, "");
  const rel = folder && abs.startsWith(`${folder}/`) ? abs.slice(folder.length + 1) : target.path;
  const files = target.files.map(path => view.fileAt(path)).filter(Boolean), reviewed = files.length > 0 && files.every(f => f.reviewed);
  const agent = agentFor(view.space), platform = appWindow()?.platform;
  return fileMenuItems({ page: "review", dir: target.dir, platform, agent, reviewed, wsl: platform === "windows" && wslMachine(null) }).map(it => ({ ...it,
    hint: it.id === "mention" ? agent.program?.name ?? "" : "",
    run: (cx) => {
      if (it.id === "review" || it.id === "unreview") view.setReviewed(files, it.id === "review", cx);
      else runCommon(it.id, { abs, rel, agent, platform }, cx);
    } }));
}

// The tree's folders and groups down to a file, opened: a jump to it shows it wherever it is.
export function openTo(view, path) {
  const owner = view.review.groups.flatMap(g => [g, ...g.children]).find(g => g.files.includes(path) || g.missing.includes(path));
  if (!owner) return;
  const sub = !view.review.groups.includes(owner), at = sub ? `group:${owner.key}/` : "";
  const parts = path.split("/").slice(0, -1).map((_, i, all) => at + all.slice(0, i + 1).join("/"));
  for (const p of [...(sub ? [`group:${owner.key}`] : []), ...parts]) setOpen(view, p, true);
}

// A change's letter, as the app's FileStatus.
const LETTER = { added: "A", removed: "D", modified: "M", renamed: "R", copied: "C" };
export const fileStatus = (status) => statusBadge(LETTER[status] ?? "M");
