// What a terminal is on, one rule for Inbox cards, the agents list, tabs and pane headers:
// its Pi session while Pi runs, then (agents only) a tab someone named, then a telling terminal title, else the program.
// A tab's name is its one agent's: with two in the tab, or for a sub-agent, it would name them alike, as Herdr's agents list stopped doing.
// A terminal with no title of its own reports its address (t9) as one: that tells nothing.
import { terminals, spaces, shared, agents } from "herdr";
import { KEY } from "./store.js";

const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
// Windows consoles/ConPTY prepend "Administrator: " / "管理员: " (sometimes repeated) to the executable path or title.
const WIN_ADMIN = /^(?:(?:Administrator|管理员):\s*)+/i;
// Agents' own title marks, by program (the key their status report names): Pi/OMP's "π - <session> - <folder>" / "π > <session>" / "π <session>",
// OpenCode's "OC | <session>". Only theirs come off: another agent's title that happens to look alike stays.
const MARK = { pi: /^π\s*(?:-\s*|>\s*)?/u, omp: /^π\s*(?:-\s*|>\s*)?/u, opencode: /^OC \| / };
const MARK_LIST = Object.values(MARK);
const PATH_LIKE = /^[~/]|^[A-Za-z]:[\\/]/;
const EMAIL_LIKE = /^\S+@\S+/;
const TRAIL_SLASH = /[\\/]+$/;
const stripPi = (s, folder) => {
  s = s.replace(MARK.pi, "").trim();
  return folder && s.endsWith(` - ${folder}`) ? s.slice(0, -folder.length - 3) : s;
};
const OWN = {
  pi: stripPi,
  omp: stripPi,
  opencode: (s) => s.replace(MARK.opencode, ""),
  codex: (s) => s.replace(/\s+\|\s+[^|]+$/, ""),
};

// What a pane runs, for its icon: its program, or for a mod pane what its mod gives in shared("<mod>.program") ({ icon, tint }).
export const programOf = (x) => x.mod ? shared(`${x.mod}.program`) ?? null : x.program;

// What a mod pane reports of its tab in shared("<mod>.status"), as the word an agent would.
export const modStatus = (x) => shared(`${x.mod}.status`)?.[x.tab] ?? null;

function lastSegment(cwd) {
  if (!cwd) return "";
  const s = TRAIL_SLASH.test(cwd) ? cwd.replace(TRAIL_SLASH, "") : cwd;
  const a = s.lastIndexOf("/"), b = s.lastIndexOf("\\");
  const at = a > b ? a : b;
  return at >= 0 ? s.slice(at + 1) : s;
}

// Snapshot once per render; the returned function takes an agent or a pane (status set = an agent).
export function namer(ts, ss, as) {
  const termList = ts ?? terminals();
  const spaceList = ss ?? spaces();
  const agentList = as ?? agents();
  const term = new Map();
  for (let i = 0; i < termList.length; i++) term.set(termList[i].address, termList[i]);
  const tabs = new Map();
  for (let i = 0; i < spaceList.length; i++) {
    const s = spaceList[i], stabs = s.tabs;
    if (!stabs) continue;
    for (let j = 0; j < stabs.length; j++) {
      const c = stabs[j];
      tabs.set(c.id, { ...c, space: s.name });
    }
  }
  const sub = (address) => {
    const p = term.get(address)?.parent;
    return p != null && term.get(p)?.state === "live";
  };
  const leads = new Map();
  for (let i = 0; i < agentList.length; i++) {
    const a = agentList[i];
    if (!sub(a.address)) leads.set(a.tab, (leads.get(a.tab) ?? 0) + 1);
  }
  const resolvedTitles = shared(KEY.agentTitles);
  let modTitleCache = null;
  return (x) => {
    // A mod pane goes by the title its mod gives it in shared("<mod>.titles"), keyed by its tab; else its folder name.
    if (x.mod) {
      if (!modTitleCache) modTitleCache = new Map();
      let titles = modTitleCache.get(x.mod);
      if (titles === undefined) {
        titles = shared(`${x.mod}.titles`) ?? null;
        modTitleCache.set(x.mod, titles);
      }
      return titles?.[x.tab] || x.title;
    }
    const address = x.address ?? x.terminal;
    const tInfo = term.get(address);
    const tab = tabs.get(x.tab);
    const prog = x.program;
    // Fast path: Pi session label or named single-agent tab still need no title regexes.
    if (prog?.key === "pi") {
      const piSess = tInfo?.labels?.["pi.session"];
      if (piSess) return piSess;
    }
    if (x.status != null && tab?.named && !sub(address) && (leads.get(x.tab) ?? 0) < 2 && tab.name) {
      return tab.name;
    }
    // A title that only names the folder (Codex's project, Pi with no session) says what the space already does.
    const folder = lastSegment(tInfo?.cwd ?? x.cwd ?? "");
    const own = OWN[prog?.key];
    const titleStr = x.title ?? "";
    const trimmed = titleStr.trim().replace(WIN_ADMIN, "");
    const pathLike = PATH_LIKE.test(trimmed);
    const cleaned = pathLike ? "" : clean(titleStr);
    // An agent's session and title outlive it: lazygit, started after Pi in the same shell, sets no title and
    // would read as Pi's session. Not an agent and in an agent's marks, the title is one left behind.
    let left = false;
    if (!pathLike && !prog?.agent && cleaned) {
      for (let i = 0; i < MARK_LIST.length; i++) {
        if (MARK_LIST[i].test(cleaned)) { left = true; break; }
      }
    }
    const raw = left || pathLike ? "" : own ? own(cleaned, folder) : cleaned;
    let live = raw ? raw.replace(WIN_ADMIN, "") : "";
    const spaceName = x.space_name ?? tab?.space;
    if (live) {
      if (folder && live.length > folder.length + 3 && live.endsWith(` | ${folder}`)) {
        live = live.slice(0, -folder.length - 3).trim();
      } else if (spaceName && live.length > spaceName.length + 3 && live.endsWith(` | ${spaceName}`)) {
        live = live.slice(0, -spaceName.length - 3).trim();
      }
    }
    const telling = live && live !== prog?.name && live.toLowerCase() !== prog?.key
      && !PATH_LIKE.test(live) && !EMAIL_LIKE.test(live) && live !== address
      && live !== folder && live !== spaceName;
    return (telling && live) || resolvedTitles?.[address] || prog?.name || address || "shell";
  };
}
