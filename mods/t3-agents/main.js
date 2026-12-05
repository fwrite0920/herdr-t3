// Agents in grouped or priority views; a parent reads with its sub-agents (tree.js).
// A viewed done agent stays in Done until left.

import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { agents, terminals, panes, spaces, focused, theme, layout, shared, setShared, setAgentOrder, settings, openOverlay, closeOverlay, props, nextCommand } from "herdr";
import { descendants, notNews, ownStatus, subAgents, treeStatus } from "./tree.js";
import { glow, tip } from "./tip.js";
import { stopsInit, stopsEnd, stop, focusRoot, enter, pressed, justClosed } from "./focus.js";
import { menuJump } from "./list.js";
import { MOTION, planMotion, flying, leavingRows } from "./motion.js";
import { agentEntries, agentStatus, STACK, RANK, SECTION } from "./rows.js";
import { sidebarParts } from "./sidebar.js";
import { KEY, migrateLocal } from "./store.js";
import { pinList, setPinned } from "./pins.js";
import { button, radiusOf } from "./button.js";
const SORTS = [
  { id: "priority", label: "Priority", icon: "clock" },
  { id: "grouped", label: "Grouped by space", icon: "layers" },
];
const sortOf = () => SORTS.find((s) => s.id === shared("agents.sort")) ?? SORTS[0];

const SORT_WIDTH = 200;

export default class Agents extends View {
  async close() {
    if (props()?.sortMenu) setShared("t3-agents.sortClosed", Date.now());
    stopsEnd(this);
  }

  init(_props, cx) {
    if (props()?.sortMenu) {
      // It takes the keyboard, as the shipped menu does. As T3's menus: nothing's lit until a key or the pointer arrives, and it fades in.
      this.at = -1;
      this.keys = cx.focus_handle();
      this.keys.focus();
      cx.timer.after(16, (cx) => { this.shown = true; cx.notify(); });
      return;
    }
    stopsInit(this, cx);
    // pane.go onto this list (mod.json's "focusable"): the keyboard starts at the heading's button.
    cx.spawn(async (cx) => {
      for (;;) if (await nextCommand() === "focus") enter(this, cx, "ag-sort");
    });
    this.folded = JSON.parse(localStorage.getItem("folded") ?? "{}");
    // Each agent's last state and when it changed (ms), kept across restarts.
    migrateLocal([["changed", "changes"]]);
    this.changed = JSON.parse(localStorage.getItem("changes") ?? "{}");
    cx.timer.every(1000, () => this.compute());
    cx.timer.every(30000, (cx) => cx.notify()); // The rows' times move with nothing else changing.
    // Older installs kept pins in this list's storage; move them over once, before the inbox writes any.
    if (shared(KEY.pins) == null && localStorage.getItem("pins")) setPinned(JSON.parse(localStorage.getItem("pins")));
  }

  // Shared with the inbox (t3-inbox) and the tab bar: one set of pins (pins.js).
  get pins() {
    return pinList();
  }

  isFolded(id, initial = true) {
    return this.folded[id] ?? initial;
  }

  toggleFold(id, cx, initial = true) {
    this.folded[id] = !this.isFolded(id, initial);
    localStorage.setItem("folded", JSON.stringify(this.folded));
    cx.notify();
  }

  // Stamps agents whose state changed. Done and idle count as one: looking at a
  // finished agent turns done into idle, and looking isn't the agent doing anything.
  track(list, now) {
    let dirty = false;
    // As the tab has it: this list doesn't draw while the Inbox shows, so a frame's time would be when it came back.
    const changedAt = new Map(spaces().flatMap((s) => s.tabs ?? []).map((c) => [c.id, c.changed_at]));
    for (const a of list) {
      const s = a.status === "done" ? "idle" : a.status;
      if (this.changed[a.address]?.s === s) continue;
      this.changed[a.address] = { s, at: changedAt.get(a.tab) ?? now };
      dirty = true;
    }
    if (!dirty) return;
    // Gone and old: the list alone is empty right after a start.
    const listed = new Set(list.map((a) => a.address));
    for (const [k, c] of Object.entries(this.changed)) if (!listed.has(k) && now - c.at > 30 * 86400000) delete this.changed[k];
    localStorage.setItem("changes", JSON.stringify(this.changed));
  }

  // Drops pins and fold choices of agents that ended. Only for machines the list has heard from:
  // right after a start, or while a machine connects, its agents aren't listed yet.
  prune(all) {
    const machine = (addr) => (addr.includes("/") ? addr.split("/")[0] : "");
    const heard = new Set(all.map((k) => machine(k.address)));
    const live = new Set(all.filter((k) => k.state === "live").map((k) => k.address));
    const kept = this.pins.filter((p) => !heard.has(machine(p)) || live.has(p));
    if (kept.length !== this.pins.length) setPinned(kept);
    // Group headers (sp-…, sec-…, pinned) fold under the same store; only agents' entries end.
    const ended = Object.keys(this.folded).filter((k) => !/^(sp-|sec-|pinned$)/.test(k) && heard.has(machine(k)) && !live.has(k));
    for (const k of ended) delete this.folded[k];
    if (ended.length) localStorage.setItem("folded", JSON.stringify(this.folded));
  }

  since(a) {
    return this.changed[a.address]?.at ?? 0;
  }

  // Looking at a done agent makes it idle; it stays with Done until you leave
  // it rather than drop away under you. Any other change moves it at once.
  hold(list) {
    const cur = list.find((a) => a.focused);
    const same = cur && cur.address === this.held?.address;
    // Arriving, or any change but done turning idle, sets what it was.
    if (!same || cur.status !== "idle") this.held = cur ? { address: cur.address, rank: RANK[cur.status] ?? 0 } : null;
  }

  word(a) {
    const sawDone = a.address === this.held?.address && this.held.rank === RANK.done && a.status === "idle";
    return sawDone ? "done" : a.status;
  }

  sortMenu(t) {
    const on = sortOf().id;
    const choose = (s) => {
      setShared("agents.sort", s.id);
      closeOverlay(props().overlay);
    };
    return v_flex()
      .id("sort-menu")
      .w_full()
      .p(4)
      .bg(t.popover)
      .text_size(14)
      .opacity(this.shown ? 1 : 0).transition("opacity", MOTION)
      .track_focus(this.keys).on_key_down((e, cx) => {
        if (e.key === "enter") { if (this.at >= 0) choose(SORTS[this.at]); }
        else if (e.key === "escape") closeOverlay(props().overlay);
        else {
          const to = menuJump(this, e, SORTS.map((s) => s.label), this.at);
          if (to < 0) return;
          this.at = to;
        }
        cx.stop_propagation();
        cx.notify();
      })
      .child(div().px(8).py(6).text_size(12).line_height("16px").font_medium().text_color(t.muted).child("Sort agents"))
      .children(SORTS.map((s, i) => h_flex()
        .id(`sort-${s.id}`)
        .h(28)
        .px(8)
        .gap(8)
        .rounded(4)
        .items_center()
        .text_color(t.foreground)
        .role("button").accessibility_label(s.label)
        .when(i === this.at, el => el.bg(t.selected))
        .on_hover((over, cx) => { if (over && this.at !== i) { this.at = i; cx.notify(); } })
        .on_click(() => choose(s))
        .child(svg(`mods/t3-agents/icons/${s.icon}.svg`).size(16).mx(-2).flex_none().text_color(t.muted))
        .child(div().flex_1().child(s.label))
        .when(s.id === on, (el) => el.child(svg("mods/t3-agents/icons/check.svg").size(14).flex_none().text_color(t.foreground)))));
  }

  status(t, a, note = "", id) {
    return agentStatus(this, t, a, note, id);
  }

  compute(forRender = false) {
    const sort = sortOf();
    let list = agents();
    this.listed = new Map(list.map((a) => [a.address, a.status]));
    const all = terminals();
    // A mod pane has no agent of its own, and Herdr's is then the chosen one, else the first of all: it counts only in that tab, as in the inbox.
    const f = focused();
    const shown = f?.pane && !f.terminal && !list.some((a) => a.tab === f.tab && a.address === f.agent) ? null : f?.agent;
    const ps = forRender ? panes() : null;
    const now = Date.now();
    // A kept sub-agent (one with a pane) is in agents() too: under its parent it gets no row of its own, unless pinned, as Herdr's list (#539).
    const nested = new Set();
    for (let i = 0; i < list.length; i++) {
      const desc = descendants(all, list[i].address);
      for (let j = 0; j < desc.length; j++) nested.add(desc[j].address);
    }
    const pins = this.pins;
    const pinSet = new Set(pins);
    const top = new Set();
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (pinSet.has(a.address) || !nested.has(a.address)) top.add(a.address);
    }
    const byAddress = new Map();
    for (let i = 0; i < all.length; i++) byAddress.set(all[i].address, all[i]);
    // A sub-agent folded away from view lights its nearest listed ancestor, as T3's resolveSidebarRowThreadId does.
    const ancestor = (() => {
      const seen = new Set();
      let k = byAddress.get(shown);
      while (k && !top.has(k.address) && !seen.has(k.address)) { seen.add(k.address); k = byAddress.get(k.parent); }
      return k && top.has(k.address) ? k.address : null;
    })();
    const viewing = (a) => a.focused || (a.address === ancestor && this.isFolded(a.address));
    this.track(list, now);
    this.hold(list);
    const every = list;
    list = list.filter((a) => top.has(a.address));
    const byPriority = sort.id === "priority";
    // A kept sub-agent's word is still agents()' for its parent's tree.
    const under = subAgents(every, all);
    const kidsOf = new Map(list.map((a) => [a.address, under(a.address)]));
    // As shown: its own word with its sub-agents'. Sorted, a viewed done agent keeps Done.
    const own = (a) => ownStatus(a.status, a.address, all);
    // Settled or snoozed only drops the done dot, as tabs and pane headers do: hiding work is the Inbox's (docs/adr/0002).
    const shownStatus = (a) => {
      const ow = own(a), ks = kidsOf.get(a.address);
      const s = treeStatus(ow, ks);
      return s === "done" && notNews(byAddress.get(a.address), ow, ks) ? "idle" : s;
    };
    const urgency = new Map(list.map((a) => {
      const ks = kidsOf.get(a.address);
      const s = treeStatus(ownStatus(this.word(a), a.address, all), ks);
      const eff = s === "done" && notNews(byAddress.get(a.address), own(a), ks) ? "idle" : s;
      return [a.address, RANK[eff] ?? 0];
    }));
    const rankOf = (a) => urgency.get(a.address);
    if (byPriority) list = [...list].sort((x, y) => rankOf(y) - rankOf(x) || this.since(y) - this.since(x) || y.seq - x.seq);
    this.prune(all);
    const listByAddr = new Map();
    for (let i = 0; i < list.length; i++) listByAddr.set(list[i].address, list[i]);
    const pinned = [];
    for (let i = 0; i < pins.length; i++) {
      const hit = listByAddr.get(pins[i]);
      if (hit) pinned.push(hit);
    }
    const rest = list.filter((a) => !pinSet.has(a.address));
    list = [...pinned, ...rest];
    const groups = /** @type {any[]} */ (pinned.length ? [{ id: "pinned", label: "Pinned", status: null, members: pinned }] : []);
    for (const a of rest) {
      const r = rankOf(a) || RANK.idle;
      const id = byPriority ? `sec-${r}` : `sp-${a.space}`;
      if (groups.at(-1)?.id === id) groups.at(-1).members.push(a);
      else groups.push({ id, label: byPriority ? SECTION[r] : a.space_name || "", space: byPriority ? null : a.space, members: [a] });
    }
    // Every top-level agent, in its group or not. A sub-agent with no pane can only open as a peek, a popup over the work. A folded group
    // counts: Idle folds by default, and leaving a row there would take it off the walk, with no key back.
    const order = [...new Set(groups.flatMap(g => g.members.map(a => a.address)))];
    const view = order.includes(ancestor) ? ancestor : null;
    if (sidebarParts(layout()).stack?.active !== "inbox") {
      const drawn = { order, view };
      if (JSON.stringify(drawn) !== JSON.stringify(shared(KEY.agentsRows) ?? null)) setShared(KEY.agentsRows, drawn);
      const addresses = list.map(a => a.address), key = JSON.stringify(addresses);
      if (key !== this.agentOrder || shared(KEY.agentOrder) !== "lists") {
        this.agentOrder = key;
        setAgentOrder(addresses);
        if (shared(KEY.agentOrder) !== "lists") setShared(KEY.agentOrder, "lists");
      }
    } else this.agentOrder = null;
    return { sort, list, all, shown, ps, now, viewing, byPriority, own, shownStatus, pinned, pinSet, groups };
  }

  render(cx) {
    const t = theme();
    if (props()?.sortMenu) return this.sortMenu(t);
    const data = this.compute(true);
    const { sort, list } = data;
    const entries = agentEntries(this, t, data);

    // The list's motion, as t3-inbox's and T3's (Sidebar.motion.ts). Folds and the sort play it too: T3 skips only a bottom shelf's
    // opening (Sidebar.tsx), and this list starts at the top.
    planMotion(this, entries, cx);
    // A row no longer drawn has no hover listener, so it never reports the pointer leaving it: forget it, or its card comes back with it.
    const gone = this.hovered;
    if (gone && !entries.some((e) => e.key === gone)) {
      this.hovered = this.hot = null;
      /** @type {any} */ (this).detailsWait?.cancel();
      if (this.details === gone) this.details = null;
      if (this.detailsOut === gone) this.detailsOut = null;
    }
    const rows = entries.map((e) => flying(this, e.key, e.el));
    let blockedCount = 0, workingCount = 0;
    for (const a of list) {
      const s = data.shownStatus(a);
      if (s === "blocked") blockedCount++;
      else if (s === "working") workingCount++;
    }

    return focusRoot(this, v_flex()
      .id("t3-agents-root")
      .size_full()
      .min_h(0)
      .bg(t.chrome)
      .border_t(1)
      .border_color(t.border)
      .text_size(14)
      .child(
          h_flex()
            .id("agents-heading")
            .pl(18).pr(8)
            .h(31)
            .flex_none()
            .items_center()
            .justify_between()
            .child(h_flex().gap(6).items_center().text_color(t.muted)
              .child(svg("mods/t3-agents/icons/bot.svg").size(14).flex_none().text_color(t.muted))
              .child(div().text_size(12).font_medium().text_color(t.muted).child("Agents"))
              .when(blockedCount > 0, (el) => el.child(h_flex().h(16).px(4).gap(3).rounded(4).bg(t.blocked + "22").items_center().text_size(10).font_semibold().text_color(t.blocked)
                .child(svg("mods/t3-agents/icons/alert-circle.svg").size(10).flex_none().text_color(t.blocked))
                .child(String(blockedCount))))
              .when(workingCount > 0, (el) => el.child(h_flex().h(16).px(4).gap(3).rounded(4).bg(t.working + "1a").items_center().text_size(10).font_semibold().text_color(t.working)
                .child(svg("mods/t3-agents/icons/working.svg").size(10).flex_none().text_color(t.working).spin(1100))
                .child(String(workingCount)))))
            .child(
              tip(this, t, "ag-sort", `Sort agents: ${sort.label}`, stop(this, t, "ag-sort", button(t, "ag-sort", { icon: `mods/t3-agents/icons/${sort.icon}.svg`, label: "Sort agents", size: "sm", hot: this.hot === "ag-sort" })
                .on_hover(glow(this, "ag-sort"))
                .on_mouse_down("left", (e) => { pressed(this); this.sortFrom = e.bounds; })
                .on_click((_e, cx) => {
                  if (justClosed(this, "t3-agents.sortClosed")) { this.sortFrom = null; return; }
                  this.hot = null; // The menu covers it, before the pointer can report leaving it.
                  // Hung from the button, right edges together, as T3's menus. No press (the keyboard), the app's default.
                  const b = this.sortFrom, z = Number(settings()?.zoom) || 1;
                  this.sortFrom = null;
                  openOverlay({ mod: "t3-agents", kind: "popup", width: SORT_WIDTH, height: 140, ...(b ? { at: { x: b.x + b.width - SORT_WIDTH * z, y: b.y + b.height + 4 * z } } : {}), props: { sortMenu: true } });
                  cx.notify();
                }), radiusOf("sm"))),
            ),
      )
      .when(list.length === 0, (el) =>
        el.child(v_flex().mx(12).my(16).px(14).py(18).gap(8).items_center().rounded(8).border(1).border_color(t.border).bg(t.raised)
          .child(h_flex().size(28).rounded(6).bg(t.raised).items_center().justify_center()
            .child(svg("mods/t3-agents/icons/bot.svg").size(15).text_color(t.muted)))
          .child(div().text_size(12).font_medium().text_color(t.muted).child("No active agents"))
          .child(div().text_center().text_size(11).line_height("15px").text_color(t.dim).child("Agents appear here when they report status."))),
      )
      .child(v_flex().id("ag-list").flex_1().min_h(0).px(8).pb(8).overflow_y_scroll()
        // The rows in one box that scrolls, so the leaving ones placed in it scroll with them.
        .child(v_flex().id("ag-content").relative().w_full().flex_none().gap(STACK).children(leavingRows(this)).children(rows))));
  }
}
