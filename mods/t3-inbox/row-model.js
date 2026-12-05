import { kidStatus, descendants, ownStatus, treeStatus, addrMap } from "./tree.js";

// The settled tail opens on this many, then grows by MORE.
export const FIRST = 10, MORE = 25;
// A run that stops stays on the Working shelf this long (ms), as in T3: a quick continuation doesn't move it twice.
const GRACE = 2000;
const BUSY = new Set(["working", "blocked"]);
// The last word when times tie, so the order doesn't follow the order the data came in.
const byAddress = (x, y) => x.address.localeCompare(y.address);
export const byRecent = (x, y) => y.since - x.since || byAddress(x, y);
// The cards: one waiting on the person first, however long it has waited; the rest by when each came back.
export const byCard = (x, y) => Number(y.blocked) - Number(x.blocked) || byRecent(x, y);

// Takes each agent's state as working, blocked or idle (done counts as idle: looking at it isn't news).
// A run's place in Working is when it started, as T3's is the person's message: a pause for them, or a stop
// that goes on within the grace, is the same run. Pinned and settled ones skip the grace, as in T3: their
// place doesn't hang on it. A turn ended while we weren't watching is news too. Hidden, nothing draws, so it goes by
// `changed`, when it really changed; a time no later than the last we saw is about something else, so then it's now.
export function trackInboxRows(previous, list, all, now) {
  let changes = previous;
  const waits = [];
  let dirty = false;
  const mut = () => { if (changes === previous) changes = { ...previous }; return changes; };
  for (let i = 0; i < list.length; i++) {
    const { address, s, turn, excluded, first, changed, returned } = list[i];
    if (returned) {
      mut()[address] = { s, at: now, turn, start: null };
      dirty = true;
      continue;
    }
    let was = changes[address];
    // The grace ran out: back with the person as of then, so it lands on top, and the run is over.
    if (was?.s === "idle" && was.start != null && (excluded || now - was.at >= GRACE)) {
      was = mut()[address] = { s: "idle", at: excluded ? now : was.at + GRACE, turn: was.turn };
      dirty = true;
    }
    if (was?.s === s && (s !== "idle" || turn <= (was.turn ?? turn))) continue;
    const when = changed > (was?.at ?? 0) ? changed : now;
    const grace = was?.s === "working" && s === "idle" && !excluded && now - when < GRACE;
    if (grace) waits.push(GRACE - (now - when));
    mut()[address] = !was ? { s, at: first ?? 0, turn } // First sight says nothing about when it changed.
      : s === "working" ? { s, at: was.start ?? when, turn }
      // A pause for the person, stuck or replying while its sub-agents work: the run keeps its start.
      : s === "blocked" || s === "done" ? { s, at: when, turn, start: was.s === "working" ? was.at : was.start }
      : grace ? { s, at: when, turn, start: was.at } // Stopped: the grace begins.
      : was.start != null && was.s === "idle" ? { ...was, turn } // The turn's end arriving within it.
      : { s, at: when, turn };
    dirty = true;
  }
  if (!dirty) return { changes, waits, dirty };
  // Only ended agents lose their record: one missing from the list for a moment comes back to its place.
  const listed = new Set(list.map((a) => a.address));
  const ended = new Set(all.filter((k) => k.state !== "live").map((k) => k.address));
  for (const [k, c] of Object.entries(changes)) if (!listed.has(k) && (ended.has(k) || k.startsWith("pane:") || now - c.at > 30 * 86400000)) delete changes[k];
  return { changes, waits, dirty };
}

export function inboxInView(every, all, f) {
  // The row in view: the focused agent's, or for a sub-agent with no row of its own (shown in a block, a peek), its
  // nearest listed ancestor's, as T3's resolveSidebarRowThreadId lights the parent of an open sub-agent.
  const eLen = every.length;
  for (let i = 0; i < eLen; i++) if (every[i].mod && every[i].pane === f?.pane) return every[i].address;
  for (let i = 0; i < eLen; i++) if (every[i].focused) return every[i].address;
  // A mod pane has no agent of its own: it stands for the one beside it in its tab, if any. Herdr's agent is the
  // chosen one, else the first of all, so it counts only there, or for an agent block, which has no pane.
  if (f?.pane && !f.terminal) {
    let firstHere = null;
    for (let i = 0; i < eLen; i++) {
      const a = every[i];
      if (a.tab !== f.tab) continue;
      if (a.address === f.agent) return a.address;
      if (!firstHere) firstHere = a.address;
    }
    return firstHere;
  }
  const target = f?.pane ? f.terminal : f?.agent ?? f?.terminal;
  if (!target) return null;
  const everySet = new Set();
  for (let i = 0; i < eLen; i++) everySet.add(every[i].address);
  const byAddress = addrMap(all) ?? new Map(all.map((k) => [k.address, k]));
  const seen = new Set();
  let k = byAddress.get(target);
  while (k && !everySet.has(k.address) && !seen.has(k.address)) { seen.add(k.address); k = byAddress.get(k.parent); }
  return k && everySet.has(k.address) ? k.address : null;
}

// All fields read the same snapshot; labels, focus and run records stay live for handlers drawn from it.
export function inboxFields({ every, all, term, pending, changed, now, inView }) {
  // Read live on the agent itself, so a key or click right after focus moves goes by where it is now.
  let cardInView = false, anyFocused = false;
  const listed = new Map();
  for (let i = 0; i < every.length; i++) {
    const a = every[i];
    listed.set(a.address, a.status);
    if (a.mod && a.address === inView) cardInView = true;
    if (a.focused) anyFocused = true;
  }
  const stoodIn = inView !== null && !anyFocused;
  const viewing = (a) => cardInView ? a.address === inView : a.focused || (stoodIn && a.address === inView);

  const kids = new Map();
  const stateMap = new Map();
  const busyMap = new Map();
  const descMap = new Map();
  for (let i = 0; i < every.length; i++) {
    const a = every[i], addr = a.address;
    const desc = descendants(all, addr);
    descMap.set(addr, desc);
    const kStatuses = new Array(desc.length);
    let kidBusy = false;
    for (let j = 0; j < desc.length; j++) {
      const ks = kidStatus(desc[j], listed);
      kStatuses[j] = ks;
      if (ks === "working" || ks === "blocked") kidBusy = true;
    }
    kids.set(addr, kStatuses);
    const tInfo = term.get(addr);
    const own = tInfo?.status === "error" ? "blocked" : a.status;
    const st = treeStatus(own, kStatuses);
    stateMap.set(addr, st);
    busyMap.set(addr, BUSY.has(own) || kidBusy);
  }

  const settledAt = (a) => {
    const v = pending.settled[a.address] ?? term.get(a.address)?.labels?.settled;
    if (!v) return null;
    const colon = v.indexOf(":");
    return colon >= 0 ? [Number(v.slice(0, colon)), Number(v.slice(colon + 1))] : v.split(":").map(Number);
  };
  const busy = (a) => busyMap.get(a.address) ?? (BUSY.has(ownStatus(a.status, a.address, all)) || (kids.get(a.address)?.some((s) => BUSY.has(s)) ?? false));
  const state = (a) => stateMap.has(a.address) ? stateMap.get(a.address) : treeStatus(ownStatus(a.status, a.address, all), kids.get(a.address) ?? []);
  const running = (a) => state(a) === "working";
  // When a snooze ends (0: none). Past it, the label stays as "woke, not looked at yet".
  const napUntil = (a) => Number(pending.snoozed[a.address] ?? term.get(a.address)?.labels?.snoozed) || 0;
  // Out of sight until then, unless it needs the person.
  const hidden = (a) => !settledAt(a) && napUntil(a) > now && state(a) !== "blocked";
  const woke = (a) => napUntil(a) > 0 && napUntil(a) <= now;
  const mark = (a) => changed[a.address];
  // Seen changing, then; before that, the core's time of its last change. terminals() only has that as of
  // the app's start (status_ms isn't updated live), so it serves only until we see a change ourselves.
  const since = (a) => mark(a)?.at || term.get(a.address)?.status_ms || 0;
  // Just stopped: it shows its state now but keeps its Working place until the grace is out.
  const lingering = (a) => mark(a)?.s === "idle" && mark(a).start != null;
  // T3's Working shelf.
  const working = (a) => running(a) || lingering(a);
  const begun = (a) => (lingering(a) ? mark(a).start || term.get(a.address)?.status_ms || 0 : since(a));
  // Working since: seen set going; before that, its own report, or for a parent waiting on sub-agents the
  // longest-working one's.
  const started = (a) => {
    const mAt = mark(a)?.at;
    if (mAt) return mAt;
    if (a.status === "working") return term.get(a.address)?.status_ms;
    const desc = descMap.get(a.address) ?? descendants(all, a.address);
    const ks = kids.get(a.address);
    let min = Infinity;
    for (let j = 0; j < desc.length; j++) {
      const k = desc[j];
      const st = ks ? ks[j] : kidStatus(k, listed);
      if (st === "working" && k.status_ms && k.status_ms < min) min = k.status_ms;
    }
    return min;
  };

  return { viewing, settledAt, kids, busy, state, running, napUntil, hidden, woke, since, working, begun, started };
}

// Plain row facts in; ordered sections, visible pages and the next wake out. No storage, commands or timers.
/** @returns {any} */
export function inboxSections(every, { scope, pins, workOpen, napOpen, open, limit }) {
  const scopeSet = scope.length ? new Set(scope) : null;
  const pinSet = pins.length ? new Set(pins) : null;
  const list = scopeSet ? every.filter((x) => scopeSet.has(x.a.space)) : every;
  let pinned = [];
  if (pinSet) {
    const byAddr = new Map();
    for (let i = 0; i < list.length; i++) byAddr.set(list[i].address, list[i]);
    for (let i = 0; i < pins.length; i++) {
      const hit = byAddr.get(pins[i]);
      if (hit && !hit.hidden) pinned.push(hit);
    }
  }
  const out = [], work = [], nap = [], put = [];
  for (let i = 0; i < list.length; i++) {
    const x = list[i];
    if (x.hidden) { nap.push(x); continue; }
    if (pinSet && pinSet.has(x.address)) continue;
    if (x.settledAt) put.push(x);
    else if (x.working) work.push(x);
    else out.push(x);
  }
  // Active as byCard; Working by when its run started.
  out.sort(byCard);
  work.sort((x, y) => y.begun - x.begun || byAddress(x, y));
  // Soonest back first; pinned ones too: they wake back to their pin.
  nap.sort((x, y) => x.napUntil - y.napUntil || byAddress(x, y));
  put.sort((x, y) => y.settledAt[0] - x.settledAt[0] || byAddress(x, y));
  // Shelves fold by default on this screen; the one in view stays out even folded or past the page, so it's never lost.
  const busyRows = workOpen ? work : work.filter((x) => x.viewing);
  const napRows = napOpen ? nap : nap.filter((x) => x.viewing);
  const page = open ? put.slice(0, limit) : [];
  const pageSet = page.length ? new Set(page) : null;
  const rows = page.slice();
  for (let i = 0; i < put.length; i++) {
    const x = put[i];
    if (x.viewing && (!pageSet || !pageSet.has(x))) rows.push(x);
  }
  let next = Infinity;
  for (let i = 0; i < every.length; i++) {
    const x = every[i];
    if (x.hidden && x.napUntil < next) next = x.napUntil;
  }
  const unwrap = (xs) => xs.map((x) => x.a);
  return {
    next,
    list: unwrap(list), pinned: unwrap(pinned), out: unwrap(out), work: unwrap(work),
    nap: unwrap(nap), put: unwrap(put), busyRows: unwrap(busyRows), napRows: unwrap(napRows), rows: unwrap(rows),
  };
}
