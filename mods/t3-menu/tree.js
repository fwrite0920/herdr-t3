// An agent with the sub-agents it started, one reading for Inbox cards, the agents list, tabs and pane headers:
// one stuck anywhere in it needs the person; then its own unread reply; an agent waiting on working sub-agents
// is still at work.
// A copy lives in each mod that uses it (scripts/sync.sh), as name.js does.

const BY_ADDR = new WeakMap();
const BY_PARENT = new WeakMap();

export function addrMap(all) {
  if (!Array.isArray(all)) return null;
  const len = all.length;
  let entry = BY_ADDR.get(all);
  if (!entry || entry.len !== len || entry.first !== all[0] || entry.last !== all[len - 1]) {
    const map = new Map();
    for (let i = 0; i < len; i++) {
      const k = all[i];
      if (!map.has(k.address)) map.set(k.address, k);
    }
    entry = { len, first: all[0], last: all[len - 1], map };
    BY_ADDR.set(all, entry);
  }
  return entry.map;
}

function parentMap(all) {
  if (!Array.isArray(all)) return null;
  const len = all.length;
  let entry = BY_PARENT.get(all);
  if (!entry || entry.len !== len || entry.first !== all[0] || entry.last !== all[len - 1]) {
    const map = new Map();
    for (let i = 0; i < len; i++) {
      const k = all[i];
      const p = k.parent;
      if (p == null) continue;
      let list = map.get(p);
      if (!list) { list = []; map.set(p, list); }
      list.push(k);
    }
    entry = { len, first: all[0], last: all[len - 1], map };
    BY_PARENT.set(all, entry);
  }
  return entry.map;
}

// A turn that failed needs the person as a question does. Programs report it as `error`; agents() has no such
// word, so it's read from the terminal's own (terminals()).
export const ownStatus = (word, address, all) => {
  const m = addrMap(all);
  const k = m ? m.get(address) : all.find((x) => x.address === address);
  if (k && k.address === address) return k.status === "error" ? "blocked" : word;
  return all.find((x) => x.address === address)?.status === "error" ? "blocked" : word;
};

// A sub-agent's own word: a sub-agent without a pane isn't in agents(), so its raw word, error counting as
// blocked. It's never done: it reports to its parent, and the parent's done is the news.
export const kidStatus = (k, listed) => {
  const s = k.status === "error" ? "error" : listed.get(k.address) ?? k.status;
  return s === "error" ? "blocked" : s === "done" ? "idle" : s;
};

// An agent, as agents() has them: its program reports a status, or the program table says it's one (before its first
// report). A shell an agent started to run a command (`hc run --bg`) is a child terminal, not a sub-agent.
export const isAgent = (k) => k.status != null || Boolean(k.program?.agent);

function collectKids(byParent, addr, seen, out) {
  const direct = byParent.get(addr);
  if (!direct) return;
  for (let i = 0; i < direct.length; i++) {
    const k = direct[i];
    if (k.state !== "live" || k.parent !== addr || seen.has(k.address)) continue;
    if (isAgent(k)) out.push(k);
    else { seen.add(k.address); collectKids(byParent, k.address, seen, out); }
  }
}

// The live sub-agents a level under `addr`: a shell between isn't one, and what it started stands where it would have.
// `seen` stops a loop in the parents.
export function agentKids(all, addr, seen = new Set()) {
  const byParent = parentMap(all);
  const out = Array.isArray(all) ? all.slice(0, 0) : [];
  if (byParent) {
    if (!byParent.has(addr)) return out;
    collectKids(byParent, addr, seen, out);
    return out;
  }
  for (let i = 0; i < all.length; i++) {
    const k = all[i];
    if (k.parent !== addr || k.state !== "live" || seen.has(k.address)) continue;
    if (isAgent(k)) out.push(k);
    else { seen.add(k.address); out.push(...agentKids(all, k.address, seen)); }
  }
  return out;
}

function collectDescendants(byParent, addr, seen, out) {
  if (seen.has(addr)) return;
  seen.add(addr);
  const direct = byParent.get(addr);
  if (!direct) return;
  for (let i = 0; i < direct.length; i++) {
    const k = direct[i];
    if (k.state !== "live" || k.parent !== addr || seen.has(k.address)) continue;
    if (isAgent(k)) {
      out.push(k);
      if (byParent.has(k.address)) collectDescendants(byParent, k.address, seen, out);
      else seen.add(k.address);
    } else {
      collectDescendants(byParent, k.address, seen, out);
    }
  }
}

function collectSubStatuses(byParent, addr, seen, listed, out) {
  if (seen.has(addr)) return;
  seen.add(addr);
  const direct = byParent.get(addr);
  if (!direct) return;
  for (let i = 0; i < direct.length; i++) {
    const k = direct[i];
    if (k.state !== "live" || k.parent !== addr || seen.has(k.address)) continue;
    if (isAgent(k)) {
      out.push(kidStatus(k, listed));
      if (byParent.has(k.address)) collectSubStatuses(byParent, k.address, seen, listed, out);
      else seen.add(k.address);
    } else {
      collectSubStatuses(byParent, k.address, seen, listed, out);
    }
  }
}

// Live sub-agents of `addr`, all the way down.
export function descendants(all, addr, seen = new Set()) {
  const out = Array.isArray(all) ? all.slice(0, 0) : [];
  if (seen.has(addr)) return out;
  const byParent = parentMap(all);
  if (byParent) {
    if (!byParent.has(addr)) { seen.add(addr); return out; }
    collectDescendants(byParent, addr, seen, out);
    return out;
  }
  seen.add(addr);
  const kids = agentKids(all, addr, seen);
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    out.push(k);
    out.push(...descendants(all, k.address, seen));
  }
  return out;
}

// Its own word with what's under it: needing the person first, then any working sub-agents/tasks it is still
// waiting on, else its own. No word of its own: no agent, whatever it started.
export function treeStatus(own, kids) {
  if (own == null) return own;
  if (own === "blocked" || kids.includes("blocked")) return "blocked";
  if (kids.includes("working")) return "working";
  return own;
}

// A settled agent stays settled until new work: busy now, or a turn ended since. Label removal can still be in flight,
// or the Inbox not started, so the label alone isn't enough. `k` is its terminal.
export function stillSettled(k, word, kids) {
  const label = k?.labels?.settled;
  if (!label) return false;
  if (word === "working" || word === "blocked") return false;
  for (let i = 0; i < kids.length; i++) {
    if (kids[i] === "working" || kids[i] === "blocked") return false;
  }
  const colon = label.indexOf(":");
  return (k.turn ?? 0) <= Number(colon >= 0 ? label.slice(colon + 1) : NaN);
}

// Settled or snoozed (until it wakes) isn't news in either sidebar.
export function notNews(k, word, kids) {
  return stillSettled(k, word, kids) || Number(k?.labels?.snoozed) > Date.now();
}

const EMPTY_SUBS = [];

// Snapshot once per render, like namer(): what's under each address, as words.
export function subAgents(agentList, all) {
  const listed = new Map();
  for (let i = 0; i < agentList.length; i++) listed.set(agentList[i].address, agentList[i].status);
  const byParent = parentMap(all);
  const cache = new Map();
  const seen = new Set();
  return (addr) => {
    let hit = cache.get(addr);
    if (hit !== undefined) return hit;
    if (byParent) {
      if (!byParent.has(addr)) { cache.set(addr, EMPTY_SUBS); return EMPTY_SUBS; }
      seen.clear();
      const out = [];
      collectSubStatuses(byParent, addr, seen, listed, out);
      hit = out.length ? out : EMPTY_SUBS;
    } else {
      hit = descendants(all, addr).map((k) => kidStatus(k, listed));
    }
    cache.set(addr, hit);
    return hit;
  };
}
