import { View, div, svg } from "gpui-kit";
import { h_flex, Popup } from "gpui-base";
import { spaces, panes, agents, terminals, run, openOverlay, focused, notify, theme, window, layout, settings, props, shared, setShared, nextCommand, exec, home, appHome } from "herdr";
import { modStatus, namer, programOf } from "./name.js";
import { notNews, ownStatus, stillSettled, subAgents, treeStatus } from "./tree.js";
import { tip, glow } from "./tip.js";
import { detailsFor, detailsAt, detailsWatch } from "./details.js";
import { programIcon } from "./program.js";
import { focusAgent, focusPane } from "./zoom.js";
import { stopsInit, stopsEnd, stop, focusRoot, within, pressed, justClosed } from "./focus.js";
import { sidebarParts } from "./sidebar.js";
import { navigation } from "./navigation.js";
import { newTab } from "./project.js";
import { KEY, migrate } from "./store.js";
import { pinList, pin, unpin, putBack } from "./pins.js";
import { writeLabel } from "./labels.js";
import { openMenu } from "./menu.js";
import { panelState, togglePanel, hidePanel, syncPanel, restorePanel } from "./panel.js";
import { button as drawButton, radiusOf } from "./button.js";
import { pathForWorkspace } from "./workspace.js";

const inboxShown = () => sidebarParts(layout()).stack?.active === "inbox";
// The tab bar's row, as layouts/herdr-t3.json has it.
const ROW_PX = 40;
// A Review bar with `toggle` in its props draws the panel's toggle as its last part, beside its counts: one control, not two.
const reviewToggle = (node) => Boolean(node?.content?.mod === "pulls-review" && node.content.props?.toggle) || (node?.children ?? []).some(reviewToggle);
const findNode = (node, id) => node?.id === id ? node : (node?.children ?? []).reduce((found, c) => found ?? findNode(c, id), undefined);

// What the hidden sidebar's toggle counts, as the selected sidebar shows it. In the Inbox an agent settled there isn't news
// while it stays settled, and a snoozed one, until it wakes, isn't news either, working or done; while it or what's under it
// needs the person it shows there, so it counts here too. In Lists either only loses its done dot.
function awake(st, under, inbox) {
  const now = Date.now(), byAddress = new Map(terminals().map((k) => [k.address, k]));
  return agents().filter((a) => {
    const k = byAddress.get(a.address), s = st(a);
    if (!inbox) return !(s === "done" && notNews(k, a.status, under(a.address)));
    return s === "blocked" || (!stillSettled(k, a.status, under(a.address)) && !(Number(k?.labels?.snoozed) > now));
  });
}

// "Needs you", drawn as the agents list and pane headers draw it.
const blockedMark = (t) => div().size(14).flex_none().rounded(4).bg(t.blocked + "26").text_size(11).font_bold().text_color(t.blocked).flex().items_center().justify_center().child("!");
const mark = (t, s) => s === "working" ? svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900)
  : s === "blocked" ? blockedMark(t)
  : div().size(6).flex_none().rounded_full().bg(t.done);

const WORDS = { working: "Working", blocked: "Needs you", done: "Done" };
const TAB_GAP = 4;
// A tab's name gives way to T3's 144px at most, the active one's to 240px; past that the strip scrolls.
// Unlike T3's, a tab is 96px at least: a short name (`Pi`) left one too small to aim at.
const TAB_FLOOR = 144, TAB_ACTIVE = 240, TAB_MIN = 96;
// A tab around its name: 2px border + 8px left + 16px icon/close slot + 6px gap + 10px right = 42px; a status mark adds 6px + 16px.
const TAB_CHROME = 42, SNUG_CHROME = 42, STATUS_SLOT = 22;
// A zoomed tab's pane segment around its name: pl(6) + pr(8) + 16px icon slot + 2px gap = 32px. The rule between the Inbox's groups.
const SEG_CHROME = 32, RULE_W = 9;
// With the Inbox showing, the breadcrumb shows whole while it can: the strip beside it gives way first, down to
// nothing (it scrolls), and the names shorten only when the breadcrumb alone is wider than the row; under NARROW, a parent's
// name turns to `…`.
const NARROW = 360;

// The panes you were in, the one you're in first, for Go to's order (T3's recent threads): kept by the `keys` copy, as it
// always shows, so every way of moving counts. A closed pane leaves it.
const RECENT = 30;
function keepRecent() {
  const here = focused()?.pane, open = new Set(panes().map(p => p.pane)), was = shared(KEY.recent) ?? [];
  const next = [...(here ? [here] : []), ...was.filter(p => p !== here)].filter(p => open.has(p)).slice(0, RECENT);
  if (next.length !== was.length || next.some((p, i) => p !== was[i])) setShared(KEY.recent, next);
}

// The widest a tab may be for `wants` to fill `room`: the shorter keep all they want, the longest share what's left.
function fairCap(wants, room) {
  const sorted = [...wants].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    const share = room / (sorted.length - i);
    if (sorted[i] > share) return share;
    room -= sorted[i];
  }
  return Infinity;
}

// One navigation for every copy: where the person has been (navigation.js) is one memory, so what the strip draws and what the
// keys do can't disagree. The `keys` copy, a floating block over the whole window that draws nothing, shows whatever else is
// hidden (the sidebar, `work` under a wide panel): it answers every t3-tabs command and lays the window out. The strip tracks
// it too before drawing, so it never draws a frame behind; tracking twice a frame changes nothing (check-navigation.cjs).
let brain = null;
const nav = () => brain ??= navigation();

// A tab nobody named reads as its lead pane: the agent in it, else the focused one.
const leadOf = (mine) => mine.find(p => p.status != null) ?? mine.find(p => p.focused) ?? mine[0];
const nameOf = (c, lead, name) => c.named ? c.name : lead ? name(lead) : "Terminal";

export default class Tabs extends View {
  init(_props, cx) {
    // Always in the layout: keys under old names move here, before anything is written (docs/internals/storage.md).
    migrate();
    this.pressed = null;
    this.over = null;
    this.strip = 0;
    this.nameW = {};
    this.dragKeys = cx.focus_handle();
    const part = props()?.part;
    if (part !== "measure" && part !== "keys") stopsInit(this, cx);
    // A close may ask first: the dialog covers the strip, and nothing reports the pointer's leaving until it moves, so the
    // strip, which hears the commands too, clears its hover then. Herdr's own wait, so a reload ends it.
    if (!part) cx.spawn(async (cx) => {
      for (;;) {
        if (!(await nextCommand()).startsWith("close-")) continue;
        this.overTab = this.hot = null;
        detailsFor(this, null, cx);
        cx.notify();
      }
    });
    if (part !== "keys") return;
    nav().arrive = (space) => { this.fitRow(window()); restorePanel(this, space); };
    this.agySig = ""; this.agyAt = 0; this.agyBusy = false;
    cx.timer.every(3000, (cx) => this.syncAgyTitles(cx));
    cx.timer.after(400, (cx) => this.syncAgyTitles(cx));
    // Only this copy answers: every other copy would open its own dialog.
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        // One at a time: a second press finds the first's pane gone.
        if (command === "sidebar") run("layout.select", { stack: "sidebar-lists", child: inboxShown() ? "lists" : "inbox" });
        else if (command === "settle") await this.settle(cx);
        // The space panel (docs/adr/0011), keyed as VS Code's: a page opens on it, or closes the panel already showing it; `panel` keeps the last page.
        else if (command === "files" || command === "review") togglePanel(command);
        else if (command === "panel") togglePanel();
        else if (command === "panel-close") hidePanel();
        // An agent's menu (t3-menu): Settle, Un-settle or Wake the agent it was opened on, in view or not.
        else if (command.startsWith("settle:")) await this.settle(cx, command.slice("settle:".length));
        else if (command.startsWith("wake:")) await writeLabel(command.slice("wake:".length), "snoozed", "");
        else if (command.startsWith("unpin:")) this.unpin(command.slice("unpin:".length), cx);
        // The Inbox breadcrumb title's menu (t3-menu).
        else if (command.startsWith("pin:")) pin(command.slice("pin:".length));
        else if (command.startsWith("snooze:")) await this.snooze(command.slice("snooze:".length), cx);
        else if (command === "undo") await this.undo();
        else await this.navigation.handle(command, cx);
      }
    });
  }

  get navigation() { return nav(); }

  // Resolves real conversation titles for local Antigravity (`agy`) agents that do not emit OSC terminal titles.
  // Runs only when at least one local Antigravity agent is live and its fingerprint changed (or it still lacks a title).
  syncAgyTitles(cx) {
    if (window()?.active === false || this.agyBusy || typeof appHome !== "function" || typeof home !== "function") return;
    const all = terminals(), ps = panes();
    const liveSet = new Set(all.map((k) => k.address));
    const current = shared(KEY.agentTitles) ?? {};
    const agys = agents().filter((a) => !a.address.includes("/") && /^(antigravity|agy)$/i.test(String(a.program?.key ?? "")));
    if (!agys.length) {
      const pruned = Object.fromEntries(Object.entries(current).filter(([addr]) => liveSet.has(addr)));
      if (Object.keys(pruned).length !== Object.keys(current).length) setShared(KEY.agentTitles, pruned);
      this.agySig = "";
      return;
    }
    const targets = agys.map((a) => {
      const k = all.find((x) => x.address === a.address);
      const p = ps.find((x) => x.pane === a.pane || x.terminal === a.address);
      return { address: a.address, cwd: p?.cwd || k?.cwd || "", status: a.status, turn: k?.turn ?? 0 };
    });
    const sig = JSON.stringify(targets);
    const missing = targets.some((t) => !current[t.address]);
    if (sig === this.agySig && (!missing || Date.now() - this.agyAt < 5000)) return;
    this.agySig = sig;
    this.agyAt = Date.now();
    this.agyBusy = true;
    cx.spawn(async () => {
      try {
        const script = await pathForWorkspace(`${appHome()}/mods/t3-tabs/resolve-agy-titles.cjs`);
        const r = await exec("node", [script, home(), JSON.stringify(targets)], { timeout: 4000 }).catch(() => null);
        if (r?.code !== 0 || !r.stdout) return;
        const found = JSON.parse(r.stdout);
        const nowLive = new Set(terminals().map((k) => k.address));
        const prev = shared(KEY.agentTitles) ?? {};
        const next = Object.fromEntries(Object.entries({ ...prev, ...found }).filter(([addr, val]) => nowLive.has(addr) && Boolean(val)));
        if (JSON.stringify(next) !== JSON.stringify(prev)) setShared(KEY.agentTitles, next);
      } catch {} finally {
        this.agyBusy = false;
      }
    });
  }

  // `given`: an agent's menu names it; the key takes the agent in view.
  async settle(cx, given = null) {
    // Settle is the Inbox's: Lists has no Settled to put it in (docs/adr/0002).
    if (this.navigation.atHome || sidebarParts(layout()).stack?.active === "lists") return;
    const f = { ...focused() }, ps = panes(), p = ps.find(p => p.pane === f.pane), every = agents(), all = terminals();
    if (!given && p?.mod && programOf(p)?.inbox) {
      if (!["working", "blocked"].includes(modStatus(p))) await this.navigation.handle(`close-pane-now:${p.pane}`, cx);
      return;
    }
    const byAddress = new Map(all.map(k => [k.address, k]));
    let address = given ?? (f?.pane && !f.terminal ? (every.find(a => a.tab === f.tab && a.address === f.agent) ?? every.find(a => a.tab === f.tab))?.address
      : f?.terminal ?? f?.agent ?? every.find(a => a.focused)?.address);
    // One settled from its menu in the background moves nothing, as its card's Settle.
    const inView = !given || f.terminal === given || every.find(a => a.focused)?.address === given;
    const seen = new Set();
    while (address && !every.some(a => a.address === address) && !seen.has(address)) { seen.add(address); address = byAddress.get(address)?.parent; }
    const a = every.find(a => a.address === address), k = byAddress.get(address);
    if (!a) return;
    const kids = subAgents(every, all)(address), own = ownStatus(a.status, address, all);
    if ([own, ...kids].some(s => s === "working" || s === "blocked")) return;
    if (stillSettled(k, own, kids)) {
      if (await writeLabel(address, "settled", "")) {
        // Kept for live terminals only, so the record doesn't grow with every agent ever brought back.
        const unsettled = Object.fromEntries(Object.entries(shared(KEY.unsettled) ?? {}).filter(([at]) => all.some(t => t.address === at)));
        setShared(KEY.unsettled, { ...unsettled, [address]: Math.max(Date.now(), (unsettled[address] ?? 0) + 1) });
      }
      return;
    }
    const snoozed = k?.labels?.snoozed ?? "";
    if (!await writeLabel(address, "settled", `${Date.now()}:${k?.turn ?? 0}`)) return;
    if (snoozed) await writeLabel(address, "snoozed", "");
    const pins = pinList();
    unpin([address]);
    this.remember("Settled", { address, snoozed, pins }, cx);
    const current = focused();
    if (inView && ["space", "tab", "pane", "terminal", "agent"].every(key => current?.[key] === f[key]) && !this.navigation.nextCard(address)) run("t3-tabs.home");
  }

  // `<address>:<wake ms>`, as an Inbox card's Snooze: the label, an Undo that wakes it, and the agent in view put away as Settle
  // puts it. Snooze is the Inbox's (docs/adr/0002). A time gone by is refused, as the card refuses it.
  async snooze(arg, cx) {
    const i = arg.lastIndexOf(":"), address = arg.slice(0, i), at = Number(arg.slice(i + 1));
    if (!(at > Date.now())) return notify({ title: "Couldn't snooze the agent", body: "That time has passed. Choose another.", level: "warning" });
    if (this.navigation.atHome || sidebarParts(layout()).stack?.active === "lists") return;
    const f = { ...focused() }, was = terminals().find(k => k.address === address)?.labels?.snoozed ?? "";
    const inView = f.terminal === address || agents().find(a => a.focused)?.address === address;
    if (!await writeLabel(address, "snoozed", String(at))) return;
    this.remember("Snoozed", { address, snoozed: was }, cx);
    const current = focused();
    if (inView && ["space", "tab", "pane", "terminal", "agent"].every(key => current?.[key] === f[key]) && !this.navigation.nextCard(address)) run("t3-tabs.home");
  }

  unpin(address, cx) {
    const pins = pinList();
    if (!pins.includes(address)) return;
    unpin([address]);
    this.remember("Unpinned", { address, pins }, cx);
  }

  remember(action, undo, cx) {
    const old = shared(KEY.notice), now = Date.now();
    const joined = old?.owner === "tabs" && old.action === action && old.live && now - old.at < 5000;
    const n = { owner: "tabs", action, count: (joined ? old.count : 0) + 1, gen: (old?.gen ?? 0) + 1,
      live: true, shown: joined, at: now, undos: [...(joined ? old.undos : []), undo] };
    setShared(KEY.notice, n);
    const update = (change) => {
      const current = shared(KEY.notice);
      if (current?.owner === "tabs" && current.gen === n.gen && current.at === n.at) setShared(KEY.notice, change && { ...current, ...change });
    };
    if (!joined) cx.timer.after(16, () => update({ shown: true }));
    cx.timer.after(5000, () => update({ live: false, shown: false }));
    cx.timer.after(5250, () => update(null));
  }

  async undo() {
    const n = shared(KEY.notice);
    if (!n?.live || Date.now() - n.at >= 5000) return;
    if (n.owner !== "tabs") {
      setShared(KEY.undo, { gen: n.gen, at: n.at, requestedAt: Date.now(), request: (shared(KEY.undo)?.request ?? 0) + 1 });
      return;
    }
    // Gone while the writes run, so a second press can't repeat them; back with what failed, so it can be tried again.
    setShared(KEY.notice, null);
    let back;
    const failed = [];
    for (const u of [...n.undos].reverse()) {
      // A snooze undone wakes it: the label back as it was.
      if (n.action === "Snoozed") {
        if (await writeLabel(u.address, "snoozed", u.snoozed)) back = u.address;
        else failed.unshift(u);
        continue;
      }
      if (n.action !== "Unpinned") {
        if (!await writeLabel(u.address, "settled", "")) { failed.unshift(u); continue; }
        back = u.address;
        if (Number(u.snoozed) > Date.now()) await writeLabel(u.address, "snoozed", u.snoozed);
      }
      putBack(u.pins, [u.address]);
    }
    if (failed.length) setShared(KEY.notice, { ...n, count: failed.length, undos: failed });
    if (back && this.navigation.atHome) focusAgent(back);
  }

  // Each tab's width: its whole name while the room allows, else the longest names give way first.
  tabWidths(shown, want) {
    const room = (this.room ?? 0) - TAB_GAP * (shown.length - 1), active = shown.find(c => c.active);
    let cap = fairCap(shown.map(want), room), held = active && want(active);
    if (active && held > cap) {
      held = Math.min(held, Math.max(cap, TAB_ACTIVE));
      cap = fairCap(shown.filter(c => c !== active).map(want), room - held);
    }
    return new Map(shown.map(c => [c.id, c === active ? held : Math.min(want(c), Math.max(cap, TAB_FLOOR))]));
  }

  // Where the tab strip sits: the active tab in view with the least move, as T3's scrollIntoView({ inline: "nearest" }).
  // Herdr's scroll areas can't be moved from a script, so the strip is a clipped row this offsets itself.
  // Only when the active tab or the room changes: a swipe to another tab isn't pulled back.
  stripAt(shown, widths) {
    const total = shown.reduce((sum, c) => sum + widths.get(c.id) + TAB_GAP, -TAB_GAP), over = Math.max(0, total - (this.room ?? 0));
    // The tab the keyboard's on, else the active one: a stop off the strip's end can't be seen.
    const walked = shown.findIndex(c => within(this, [`tab-${c.id}`, `close-${c.id}`]));
    const room = this.room ?? 0, i = walked >= 0 ? walked : shown.findIndex(c => c.active), width = (c) => widths.get(c.id);
    const key = `${shown[i]?.id}:${i}:${room}:${i >= 0 ? width(shown[i]) : 0}`;
    // A rule or a zoomed tab's panes has no name of its own to wait for.
    if (i >= 0 && room > 0 && key !== this.revealed && shown.every(c => c.rule || c.group || this.nameW[c.id])) {
      this.revealed = key;
      const left = shown.slice(0, i).reduce((sum, c) => sum + width(c) + TAB_GAP, 0), right = left + width(shown[i]);
      if (left < this.strip) this.strip = left;
      // Wider than the room, its start shows: that's where its icon and the name begin.
      else if (right > this.strip + room) this.strip = Math.min(left, right - room);
    }
    this.strip = Math.max(0, Math.min(this.strip, over));
    return this.strip;
  }

  // With the sidebar hidden, its toggle also says how the agents are doing, with the sidebar's own marks.
  // Idle agents aren't counted: nothing to look at. The counts are 12, the tab bar's, in the 28px button's 14.
  sidebarToggle(t, stopPress, live, st) {
    const counts = ["blocked", "working", "done"].map(s => [s, live.filter(a => st(a) === s).length]).filter(([, n]) => n > 0);
    const words = { blocked: "needing you", working: "working", done: "done" };
    const summary = counts.map(([s, n]) => `${n} ${words[s]}`).join(" · ");
    return tip(this, t, "sidebar-toggle", "Show sidebar", stop(this, t, "sidebar-toggle", drawButton(t, "sidebar-toggle", {
      size: "sm", wide: counts.length > 0, icon: "mods/t3-tabs/icons/panel-left.svg", label: summary ? `Show sidebar, ${summary}` : "Show sidebar", hot: this.hot === "sidebar-toggle" })
      .mr(8).on_hover(glow(this, "sidebar-toggle"))
      // It goes when the sidebar shows, before the pointer can report leaving it.
      .on_mouse_down("left", stopPress).on_click(() => { this.hot = null; run("layout.toggle", { id: "sidebar" }); })
      .children(counts.map(([s, n]) => h_flex().id(`agents-${s}`).gap(4).items_center().child(mark(t, s)).child(div().text_size(12).text_color(t.muted).child(String(n))))), radiusOf("sm")), { action: "layout.toggle:sidebar", below: true });
  }

  // With props.block, sizes that block to `size`: layout.resize, which Herdr keeps with the layout's clicks.
  // on_size_change reports zoomed pixels; a layout's are logical.
  fit(size) {
    const id = props()?.block, px = Math.ceil(size.width / (Number(settings()?.zoom) || 1));
    if (!id || px === this.fitted) return;
    this.fitted = px;
    run("layout.resize", { id, px });
  }

  // At Home the bar has nothing to show, so its row folds to the panes' 8px gap and Home's mod takes the height. Not with the
  // sidebar hidden (the row holds its toggle and the macOS window buttons) nor with window buttons of the bar's own. A layout
  // click, so it reads the row's size and corrects it whatever left it so (a quit at Home, another layout). Home's pane shows in
  // `home-main`, the same frame with no header: a blank header still took its 28px, a strip over Home's terminal.
  fitRow(w) {
    const root = layout(), row = findNode(root, "tabs-row"), work = findNode(root, "work-main");
    const child = this.navigation.atHome ? "home-main" : "main";
    if (work && work.active !== child) run("layout.select", { stack: "work-main", child });
    if (!row) return;
    const px = this.navigation.atHome && !sidebarParts(root).rail?.hidden && !w?.buttons ? 8 : ROW_PX;
    if (row.size?.px !== px) run("layout.resize", { id: "tabs-row", px });
  }

  // Another layout's bar shouldn't stay compact because this one was narrow when it went.
  async close() {
    stopsEnd(this);
    if (props()?.part === "measure") setShared(KEY.compact, false);
    // Another layout starts its own memory.
    if (props()?.part === "keys") brain = null;
  }

  endDrag() {
    const moved = this.over !== null;
    this.pressed = this.over = null;
    const back = moved ? focused() : null;
    if (back?.pane) run("pane.focus", { pane: back.pane });
    else if (back?.terminal) run("pane.focus", { terminal: back.terminal });
  }

  render() {
    // The work column's width, in a strip the bar's controls can't change: measured in the bar, their collapsing would undo itself.
    // on_size_change reports zoomed pixels. Past T3's 768 for the same controls: here they share the row with the tabs.
    if (props()?.part === "measure") return div().id("bar-measure").size_full()
      .on_size_change((size) => {
        const next = size.width / (Number(settings()?.zoom) || 1) < 1024;
        if (next !== this._lastCompact) { this._lastCompact = next; setShared(KEY.compact, next); }
      });
    const t = theme(), w = window();
    if (props()?.part === "keys") {
      syncPanel(this);
      keepRecent();
      this.navigation.trackOnly();
      this.fitRow(w);
      const mouseHistory = (e, cx) => {
        const m = e.modifiers;
        if (!m?.alt || m.shift || m.control || m.platform || m.function) return;
        if (e.button !== "back" && e.button !== "forward") return;
        cx.stop_propagation();
        run(e.button === "back" ? "t3-tabs.back" : "t3-tabs.forward");
      };
      return div().on_mouse_down_out(mouseHistory).on_mouse_down("back", mouseHistory).on_mouse_down("forward", mouseHistory);
    }
    const stopPress = (_e, cx) => cx.stop_propagation();
    // 24 as T3's tab bar +; the window's own buttons 28, as its titlebar controls.
    /** @param {"xs" | "sm"} [size] */
    const button = (id, icon, label, action, key, size = "xs", glyph = undefined) => tip(this, t, id, label, stop(this, t, id,
      drawButton(t, id, { icon, label, size, hot: this.hot === id, on: id === "panel-toggle" && panelState().open })
        .on_hover(glow(this, id)).on_mouse_down("left", stopPress).on_click(action)
        .when(Boolean(glyph), el => el.child(glyph)), radiusOf(size)), { action: key, below: true });
    // The bar's end, a block of its own after the controls other mods put in the bar (Actions, Review): + keeps its spot
    // however wide they are, and the window's own buttons stay last.
    // Its last control's box ends 12 from the window's edge, over the pane headers' last button, so its icon stands as far in
    // from the window's corner as the sidebar's from its edge; the window's own buttons (Windows) 2. Review's toggle before
    // it ends 2 in itself, so 6 first, the boxes 8 apart. With nothing to draw, 10 after that toggle, so it ends at 12 the
    // same way; with no toggle either, none, and Actions keeps its own 8.
    const rootEnd = layout(), panelSt = panelState(), revTog = reviewToggle(rootEnd);
    const newTabShown = !this.navigation.atHome, toggleShown = panelSt.pages.length > 0 && !revTog;
    const endShown = newTabShown || toggleShown || w?.buttons;
    if (props()?.part === "end") return focusRoot(this, h_flex().size_full().items_center().justify_end().bg(t.chrome)
      .child(h_flex().id("tabs-end").flex_none().pl(endShown && revTog ? 6 : 0).pr(w?.buttons ? 2 : endShown ? 12 : revTog ? 10 : 0).gap(4).items_center().on_size_change((size) => this.fit(size))
        .when(newTabShown, el => el.child(button("tab-new", "mods/t3-tabs/icons/plus.svg", "New tab", () => newTab(spaces().find(s => s.active)), "t3-tabs.new")))
        // The space panel's toggle, last before the window's buttons, over where it opens: the sidebar's panel-left, mirrored.
        // It opens on the page last shown; the panel's head picks the page. Lit while open.
        .when(toggleShown, el => el.child(button("panel-toggle", "mods/t3-tabs/icons/panel-right.svg",
          panelSt.open ? "Hide panel" : "Show panel", () => togglePanel(), "t3-tabs.panel")))
        .when(w?.buttons, el => el.child(button("minimize", w.platform === "windows" ? "mods/t3-tabs/icons/win-min.svg" : undefined, "Minimize", () => run("window.minimize"), undefined, "sm", w.platform === "windows" ? undefined : "−"))
          .child(button("maximize", w.platform === "windows" ? `mods/t3-tabs/icons/${w.maximized ? "win-restore" : "win-max"}.svg` : undefined, w.maximized ? "Restore" : "Maximize", () => run("window.maximize"), undefined, "sm", w.platform === "windows" ? undefined : "□"))
          .child(button("close-window", w.platform === "windows" ? "mods/t3-tabs/icons/win-close.svg" : "mods/t3-tabs/icons/x.svg", "Close window", () => run("window.close"), undefined, "sm")))));
    const spList = spaces(), space = spList.find(p => p.active);
    // At Home, none: the brand bar's lit mark tells where this is.
    const { tabs: shown, context: ctx } = this.navigation.frame(!props()?.part), inbox = inboxShown();
    // With the Inbox, the breadcrumb holds the tab in view and the parent's: the strip has the rest.
    const strip = ctx ? [...ctx.kin, ...ctx.programs] : shown;
    const closable = ctx ? [...strip, ...(ctx.agentTabs ?? [])] : strip;
    // A tab that goes under the pointer reports no leaving, and a lit × would keep every tab's card away.
    if (this.hot?.startsWith("close-") && !closable.some(c => this.hot === `close-${c.id}`)) this.hot = null;
    // Each agent with its sub-agents (tree.js).
    const every = agents(), all = terminals(), under = subAgents(every, all);
    const termByAddr = new Map(all.map((k) => [k.address, k]));
    const st = (a) => treeStatus(ownStatus(a.status, a.address, all), under(a.address));
    const ps = panes(), tabName = namer(all, spList, every);
    const panesByTab = new Map();
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      let arr = panesByTab.get(p.tab);
      if (!arr) { arr = []; panesByTab.set(p.tab, arr); }
      arr.push(p);
    }
    const agentsByTab = new Map();
    for (let i = 0; i < every.length; i++) {
      const a = every[i];
      let arr = agentsByTab.get(a.tab);
      if (!arr) { arr = []; agentsByTab.set(a.tab, arr); }
      arr.push(a);
    }
    // The tab's most urgent agent, ranked as the app ranks tabs; a done one only while it's still news.
    const statusCache = new Map();
    const statusOf = (c) => {
      let cached = statusCache.get(c.id);
      if (cached !== undefined) return cached;
      let hasBlocked = false, hasDone = false, hasWorking = false;
      const tabAgents = agentsByTab.get(c.id);
      if (tabAgents) {
        for (let i = 0; i < tabAgents.length; i++) {
          const a = tabAgents[i];
          const ks = under(a.address);
          let s = treeStatus(ownStatus(a.status, a.address, all), ks);
          if (s === "done" && notNews(termByAddr.get(a.address), a.status, ks)) s = "idle";
          if (s === "blocked") { hasBlocked = true; break; }
          if (s === "done") hasDone = true;
          else if (s === "working") hasWorking = true;
        }
      }
      if (!hasBlocked) {
        const tabPanes = panesByTab.get(c.id);
        if (tabPanes) {
          for (let i = 0; i < tabPanes.length; i++) {
            const p = tabPanes[i];
            if (!p.mod) continue;
            const ms = modStatus(p);
            if (ms === "blocked") { hasBlocked = true; break; }
            if (ms === "done") hasDone = true;
            else if (ms === "working") hasWorking = true;
          }
        }
      }
      cached = hasBlocked ? "blocked" : hasDone ? "done" : hasWorking ? "working" : null;
      statusCache.set(c.id, cached);
      return cached;
    };
    // A zoomed tab with more than one pane shows them, a segment each (paneGroup): in Lists the tab in view; with the Inbox a
    // program tab in view, or beside the agents in view the panes that aren't theirs, as its agents are in the breadcrumb.
    const zoomedIn = (tab) => {
      const mine = panesByTab.get(tab) ?? [], z = mine.find(p => p.zoomed);
      return mine.length > 1 && z ? { mine, z } : null;
    };
    /** @type {any[]} Tabs, zoomed tabs' panes and rules. */
    const entries = strip.map(c => {
      const zi = c.active && zoomedIn(c.id);
      // In Lists it keeps the tab's status mark, as the tab did.
      return { id: c.id, active: c.active, c, group: zi && { panes: zi.mine, z: zi.z, status: inbox ? null : statusOf(c) } };
    });
    const work = ctx?.tab && !ctx.away ? zoomedIn(ctx.tab) : null;
    if (ctx) {
      // With the Inbox, a rule between what's the work's (a zoomed tab's other panes, its sub-agents' tabs) and the space's programs.
      const tools = work ? work.mine.filter(p => !every.some(a => a.address === p.terminal)) : [], rule = (n) => ({ id: `rule-${n}`, rule: true });
      if (ctx.kin.length && ctx.programs.length) entries.splice(ctx.kin.length, 0, rule(2));
      if (tools.length) entries.unshift({ id: `tools-${ctx.tab}`, active: tools.includes(work.z), group: { panes: tools, z: work.z } }, ...(entries.length ? [rule(1)] : []));
    }
    const segWant = (p, on) => Math.min(on ? TAB_ACTIVE : TAB_FLOOR, this.nameW[`seg-${p.pane}`] ? Math.ceil(this.nameW[`seg-${p.pane}`]) + SEG_CHROME : TAB_FLOOR);
    const want = (e) => e.rule ? RULE_W
      : e.group ? e.group.panes.reduce((sum, p) => sum + segWant(p, p === e.group.z), 2 + (e.group.status ? 16 : 0))
      : this.nameW[e.id] ? (ctx ? Math.ceil(this.nameW[e.id]) + SNUG_CHROME : Math.max(TAB_MIN, Math.ceil(this.nameW[e.id]) + TAB_CHROME + (!inbox && statusOf(e.c) ? STATUS_SLOT : 0))) : TAB_FLOOR;
    if (entries.length === 0) this.stripW = null;
    // With the Inbox the strip asks for what its tabs want and gets what the breadcrumb leaves (measured: stripW); in Lists, the row.
    const area = this.area ?? 0, stripWant = Math.max(0, entries.reduce((sum, e) => sum + want(e) + TAB_GAP, -TAB_GAP));
    this.room = ctx ? (this.stripW > 0 ? this.stripW : Math.min(stripWant, area)) : area;
    const widths = this.tabWidths(entries, want), at = this.stripAt(entries, widths);
    const over = Math.max(0, entries.reduce((sum, e) => sum + widths.get(e.id) + TAB_GAP, -TAB_GAP) - (this.room ?? 0));
    const fade = (id, start) => h_flex().id(id).absolute().top(0).bottom(0).w(16).when(start, el => el.left(0)).when(!start, el => el.right(0))
      .children((start ? ["ff", "bf", "80", "40"] : ["40", "80", "bf", "ff"]).map(a => div().w(4).h_full().bg(/** @type {any} */ (t.chrome + a))));
    // With the Inbox showing, agents' tabs hold their place at the front: only the rest drag, among themselves.
    const loose = (c) => !inbox || !every.some(a => a.tab === c.id);
    // A press holds a tab's id: an agent starting or a tab closing can change the bar under it.
    const pressedAt = strip.findIndex(c => c.id === this.pressed);
    const item = (c, i) => {
      const lead = leadOf(ps.filter(p => p.tab === c.id));
      const program = lead && programOf(lead);
      const name = nameOf(c, lead, tabName);
      // With the Inbox showing, what needs the person is the sidebar's to say, shown or hidden.
      const status = inbox ? null : statusOf(c), label = name;
      // As T3's panel tabs: 24px, 12px words. Unlike T3's, the icon stays: it tells tabs apart, so hovering puts × over the status mark instead.
      const tabId = `tab-${c.id}`, closeId = `close-${c.id}`;
      const over = this.overTab === c.id || within(this, [tabId, closeId]);
      // On active tabs hovering anywhere reveals ×; on inactive tabs only arm × when hovering/focusing the icon slot so switching tabs can't accidentally close them.
      const closeOver = c.active ? over : (this.hot === closeId || within(this, [closeId]));
      const iconColor = c.active || over ? t.foreground : t.dim;
      const glyph = programIcon(program, 12, iconColor) ?? svg("mods/t3-tabs/icons/terminal.svg").size(12).text_color(iconColor);
      // Its whole name, in a hover label's quiet style: the project, branch and program are already in the sidebar and the pane's header.
      // A Popup hanging from a 1px anchor at the tab's bottom, with an Inbox row's timing; the label's words start where the tab's name does
      // (the tab's 6px padding, 16px icon slot and 2px gap, less the label's 1px border and 8px padding). Up from the hover on: a Popup must
      // have measured its anchor before the frame a label starts to fade in. It says the status too, as × covers the mark while it shows.
      // Only what the tab isn't showing: a name cut short or that status. Not yet measured counts as cut.
      const says = status || !(widths.get(c.id) >= Math.ceil(this.nameW[c.id]) + (ctx ? SNUG_CHROME : TAB_CHROME + (status ? STATUS_SLOT : 0)));
      const cardShown = /** @type {any} */ (this).details === c.id && /** @type {any} */ (this).detailsIn && !this.hot, cardFade = /** @type {const} */ ({ duration: 150, easing: "ease-out" });
      const details = Popup.new(`details-${c.id}`, div()).absolute().bottom(0).left(8 + 16 + 6 - (1 + 8)).size(1)
        .when((/** @type {any} */ (this).details === c.id && this.pressed === null) || /** @type {any} */ (this).detailsOut === c.id, pop => pop.content(div().id(`details-card-${c.id}`)
          .mt(4).max_w(320).px(8).py(4).rounded(6).border(1).border_color(t.border).bg(t.chrome).shadow_md().text_size(12).text_color(t.foreground)
          .opacity(cardShown ? 1 : 0).top(cardShown ? 0 : -4).transition("opacity", cardFade).transition("top", cardFade)
          .child(status ? `${name} · ${WORDS[status]}` : name)));
      // Its label waits longer than a card's 150ms, so a straight click never meets it. Its key closes the active tab only.
      const close = tip(this, t, closeId, "Close tab", drawButton(t, closeId, {
        size: "tiny", surface: "tab", icon: closeOver ? "mods/t3-tabs/icons/x.svg" : undefined, label: `Close ${name}`, hot: closeOver })
        .on_hover(glow(this, closeId))
        .on_mouse_down("left", stopPress).on_click((_e, cx) => { cx.stop_propagation(); run(`t3-tabs.close-tab:${c.id}`); })
        .when(!closeOver, el => el.child(glyph))
        .when(closeOver, el => stop(this, t, closeId, el, radiusOf("tiny"))), { action: c.active ? "t3-tabs.close-tab" : undefined, below: true, delay: 500 });
      const tab = h_flex().id(tabId).relative().h(28).w(widths.get(c.id)).pl(8).pr(10).gap(6).rounded(6).items_center().flex_none().text_size(12)
        .border_1().border_color(c.active ? t.foreground + "1a" : t.chrome)
        .bg(c.active ? t.raised : t.chrome).text_color(c.active || over ? t.foreground : t.dim)
        .when(c.active, el => el.font_medium())
        .role("button").accessibility_label(name)
        .on_hover((on, cx) => {
          if (on) { this.overTab = c.id; detailsWatch(this, c.id, cx); }
          else if (this.overTab === c.id) { this.overTab = null; detailsFor(this, null, cx); }
          cx.notify();
        })
        .when(!c.active, el => el.hover(s => s.bg(t.hover).border_color(t.hover)))
        // Dragged as a space is: the source fades, a line shows where it lands. `over` is null until the drag starts.
        .when(pressedAt === i && this.over !== null && this.over !== c.id, el => el.opacity(0.5))
        .when(pressedAt >= 0 && this.over === c.id && pressedAt !== i, el => el.child(
          div().absolute().top(0).bottom(0).w(2).bg(t.accent)
            .when(pressedAt < i, line => line.right(0))
            .when(pressedAt > i, line => line.left(0)),
        ))
        .on_mouse_down("left", (e, cx) => {
          cx.stop_propagation(); detailsFor(this, null, cx);
          if (e.click_count === 2) { this.pressed = this.over = null; run("tab.rename", { id: c.id }); return; }
          this.pressed = c.id; this.over = null; this.dragFrom = e.position;
        })
        .on_mouse_move((e, cx) => {
          detailsAt(this, c.id, e);
          const held = strip.find(x => x.id === this.pressed);
          if (!held || this.over === c.id || !loose(held) || !loose(c)) return;
          // As T3's tabs: a drag starts 6px from the press, so a click's wobble only selects.
          if (this.over === null && Math.hypot(e.position.x - this.dragFrom.x, e.position.y - this.dragFrom.y) < 6 * settings().zoom) return;
          if (this.over === null) this.dragKeys.focus();
          this.over = c.id;
          cx.notify();
        })
        .on_mouse_up("left", (_e, cx) => {
          const from = this.pressed, to = this.over;
          if (from === null) return;
          this.endDrag();
          // To the line it shows: past a tab that can't take a drop, the last one that can.
          if (from !== to && strip.some(x => x.id === from) && strip.some(x => x.id === to)) run("tab.move", { id: from, index: space.tabs.findIndex(x => x.id === to) + 1 });
          // Short of a drag it was a click on the pressed tab, wherever the release lands. A tab gone from the bar took its press along.
          else if (strip.some(x => x.id === from)) run("tab.select", { id: from });
          cx.notify();
        })
        .on_mouse_down("middle", (_e, cx) => { cx.stop_propagation(); run(`t3-tabs.close-tab:${c.id}`); })
        .on_mouse_down("right", (_e, cx) => { detailsFor(this, null, cx); openMenu(this, "tab", { id: c.id, space: space.id }, cx); })
        // Its name's whole width, whatever the tab's: clipped to nothing, it only measures.
        .child(div().id(`name-${c.id}`).absolute().top(0).left(0).h(0).overflow_hidden().whitespace_nowrap().child(label)
          .on_size_change((size, cx) => { const w = size.width / (settings().zoom || 1); if (Math.abs(w - (this.nameW[c.id] ?? 0)) > 0.5) { this.nameW[c.id] = w; cx.notify(); } }))
        // The card belongs to the icon and name, as T3's and Zed's: on the way to the × it goes.
        .child(h_flex().id(`label-${c.id}`).flex_1().min_w(0).h_full().gap(6).items_center()
          .on_hover((on, cx) => { detailsFor(this, on && says ? c.id : null, cx, 350); cx.notify(); })
          .child(close)
          .child(div().flex_1().min_w(0).truncate().child(label)))
        .when(status != null, el => el.child(div().size(16).flex_none().flex().items_center().justify_center().child(mark(t, status))))
        .when([this.overTab, /** @type {any} */ (this).details, /** @type {any} */ (this).detailsOut].includes(c.id), el => el.child(details));
      // A tab goes by its mouse-up, which a key isn't.
      return stop(this, t, tabId, tab, 6, { enter: () => run("tab.select", { id: c.id }) });
    };
    const root = layout(), { rail: sidebar } = sidebarParts(root);
    // Old saved rails and a dragged-narrow sidebar can be smaller than the window buttons.
    // Hidden, leave room for the window controls before the sidebar toggle's padded 28px button.
    const lights = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen && root?.traffic_lights;
    const lightsPadding = sidebar?.hidden ? (lights ? (root.traffic_lights[0] + 66) / settings().zoom - 4 : 10)
      : lights ? Math.max(8, (root.traffic_lights[0] + 64) / settings().zoom - (sidebar?.size?.px ?? 0)) : 8;
    const notice = sidebar?.hidden && this.undoNotice(t);
    const tabScroll = h_flex().id("tab-scroll").relative().h_full().items_center().overflow_hidden()
      .when(Boolean(ctx), el => el.w(stripWant).flex_shrink(1).min_w(0)
        .on_size_change((size, cx) => { const w = size.width / (settings().zoom || 1); if (Math.abs(w - (this.stripW ?? 0)) > 0.5) { this.stripW = w; cx.notify(); } }))
      .when(!ctx, el => el.flex_1().min_w(0))
      .child(h_flex().id("tab-strip").flex_none().h_full().items_center().gap(TAB_GAP).ml(-at)
        .children(entries.map(e => e.rule ? div().id(e.id).w(1).h(16).mx(4).flex_none().bg(t.dim)
          : e.group ? this.paneGroup(t, e, widths.get(e.id), { name: tabName, stopPress })
          : item(e.c, strip.indexOf(e.c)))))
      // A cut end fades out, in both modes: one way for the strip to run out of room, and a tab cut short reads as cut, not as
      // a narrow tab. 16px of the bar's own color in steps, there being no gradient fill for an element.
      .when(at > 0.5, el => el.child(fade("strip-fade-start", true)))
      .when(at < over - 0.5, el => el.child(fade("strip-fade-end", false)));
    const hasCrumb = Boolean(ctx && (ctx.agentTabs?.length || ctx.parent || ctx.head || ctx.sub));
    return focusRoot(this, h_flex().size_full().min_w(0).pl(lightsPadding).pr(4).gap(4).items_center().bg(t.chrome)
      .when(this.over !== null, el => el.track_focus(this.dragKeys).on_key_down((e, cx) => {
        if (e.keystroke !== "escape" || this.over === null) return;
        cx.stop_propagation();
        this.endDrag();
        cx.notify();
      }))
      .on_mouse_up("left", (_e, cx) => { this.endDrag(); cx.notify(); })
      // Herdr reports no release outside the bar, so leaving ends a drag, as in the inbox.
      .on_hover((on, cx) => {
        if (on || this.pressed === null) return;
        this.endDrag();
        cx.notify();
      })
      // The wheel only scrolls the strip, either way; a click is what goes to a tab.
      .on_scroll_wheel((e, cx) => {
        this.strip -= (Math.abs(e.delta.x) > Math.abs(e.delta.y) ? e.delta.x : e.delta.y) / settings().zoom;
        cx.notify();
      })
      .when(Boolean(sidebar?.hidden), el => el.child(this.sidebarToggle(t, stopPress, awake(st, under, inbox), st)))
      .when(Boolean(notice), el => el.child(notice))
      // The tabs' row, measured whole: with the Inbox the viewed agent (program icon + name) leads and the tool strip sits beside it after a rule,
      // inside a flex-1 tail so free space stays to the right before Actions.
      .child(h_flex().id("tab-area").flex_1().min_w(0).h_full().items_center().gap(8)
        .on_size_change((size, cx) => { const w = size.width / (settings().zoom || 1); if (Math.abs(w - (this.area ?? 0)) > 0.5) { this.area = w; cx.notify(); } })
        .when(hasCrumb, el => {
          const reserve = entries.length ? Math.min(stripWant, area > 280 ? Math.max(120, Math.floor(area * 0.35)) : 0) : 0;
          const crumbMax = Math.max(0, area - reserve - (entries.length ? 21 : 8));
          return el.child(this.crumb(t, ctx, { every, name: tabName, narrow: area - this.room - (hasCrumb && entries.length ? 17 : 8) < NARROW, crumbMax, stopPress }));
        })
        .when(hasCrumb && entries.length > 0, el => el.child(div().id("crumb-rule").w(1).h(16).flex_none().bg(t.dim)))
        .when(Boolean(ctx), el => el.child(h_flex().id("tab-tail").flex_1().min_w(0).when(entries.length > 0, el => el.mr(4)).h_full().items_center().child(tabScroll)))
        .when(!ctx, el => el.child(tabScroll))));
  }

  // With the Inbox showing, who's in view: a sub-agent's parent if any, then the viewed agent shown as its program icon and name
  // (e.g. Codex, Pi, OMP, Antigravity), styled symmetrically with the tool tabs beside it so the space folder in the pane header
  // isn't repeated and long session titles stay in the sidebar (hovered, the full title still shows).
  crumb(t, ctx, { every, name, narrow, crumbMax, stopPress }) {
    const dim = ctx.held || ctx.away, agentOf = (address) => every.find(a => a.address === address);
    const nameOf = (address) => { const a = agentOf(address); return a ? name(a) : address; };
    const progOf = (address) => { const a = agentOf(address); return a ? (programOf(a) ?? a.program) : null; };
    const progLabel = (address) => { const p = progOf(address); return p?.name || p?.key || nameOf(address); };
    // The title's menu: the agent's (t3-menu's "agent", the same wherever it's opened), as T3's thread actions. It hangs 4 under
    // the title, left edges together, as T3's (rect.left, rect.bottom + 4) and the layout's other menus. A click while it's open
    // closes it.
    const titled = ctx.sub ?? ctx.head;
    const menu = (b) => {
      this.hot = null;
      const z = Number(settings()?.zoom) || 1;
      openOverlay({ mod: "t3-menu", kind: "popup", width: 220, height: 260, ...(b ? { at: { x: b.x, y: b.y + b.height + 4 * z } } : {}), props: { tab: "agent", target: { address: titled } } });
    };
    // A right-click is the menu of what's under it, on the pointer: an agent's (as its card's).
    const context = (kind, target) => (_e, cx) => { detailsFor(this, null, cx); openMenu(this, kind, target, cx); };
    const fromTitle = () => { const b = this.titleFrom; this.titleFrom = null; if (!justClosed(this, "t3-menu.closed")) menu(b); };
    const sep = (id) => div().id(id).flex_none().text_color(t.dim).child("/");
    const press = (e, cx) => { stopPress(e, cx); detailsFor(this, null, cx); this.titleFrom = e.bounds; pressed(this); };
    const act = (action) => (_e, cx) => { action(); this.pressAt = this.titleFrom = null; cx.notify(); };
    // A name shown whole has no label unless its full session title differs from the program name; cut short, the hover label holds it whole.
    if (!this.crumbW) this.crumbW = {};
    const nameText = (id, label) => div().id(`crumb-name-${id}`).min_w(0).truncate().child(label)
      .on_size_change((size, cx) => { this.crumbW[id] = size.width / settings().zoom; cx.notify(); });
    const named = (id, label, cardLabel, el, action, { agent, titled: own = false, shown = true, at = 0, radius = 6 } = /** @type {{ agent: string, titled?: boolean, shown?: boolean, at?: number, radius?: number }} */ ({ agent: null })) => {
      // Not yet measured reads as whole.
      const v = /** @type {any} */ (this), cut = !shown || this.crumbW[id] + 0.5 < this.nameW[`crumb-${id}`] || cardLabel !== label, on = v.details === id && v.detailsIn;
      const fade = /** @type {const} */ ({ duration: 150, easing: "ease-out" });
      const card = Popup.new(`details-${id}`, div()).absolute().bottom(0).left(at - 9).size(1)
        .when(v.details === id || v.detailsOut === id, pop => pop.content(div().id(`details-card-${id}`)
          .mt(4).max_w(320).px(8).py(4).rounded(6).border(1).border_color(t.border).bg(t.chrome).shadow_md().text_size(12).font_normal().text_color(t.foreground)
          .opacity(on ? 1 : 0).top(on ? 0 : -4).transition("opacity", fade).transition("top", fade).child(cardLabel)));
      return stop(this, t, id, el.id(id).relative().role("button").accessibility_label(cardLabel)
        .on_mouse_down("left", press).on_click(act(action)).on_mouse_down("right", context("agent", { address: own ? titled : agent }))
        .on_hover((hovered, cx) => { glow(this, id)(hovered, cx); detailsFor(this, hovered && cut ? id : null, cx, 350); })
        .on_mouse_move((e) => detailsAt(this, id, e))
        // Its whole name's width, clipped to nothing.
        .child(div().id(`crumb-measure-${id}`).absolute().top(0).left(0).h(0).overflow_hidden().whitespace_nowrap().child(label)
          .on_size_change((size, cx) => { this.nameW[`crumb-${id}`] = size.width / settings().zoom; cx.notify(); }))
        .when([v.details, v.detailsOut].includes(id), e => e.child(card)), radius);
    };
    const chevron = (id) => {
      const shown = this.hot === id || within(this, [id]);
      return div().id("crumb-menu").flex_none().opacity(shown ? 1 : 0.6).transition("opacity", { duration: 150, easing: "ease-out" })
        .child(svg("mods/t3-tabs/icons/chevron-down.svg").size(12).text_color(t.muted));
    };
    const pill = (id, address, lit, shown = true, { closeTabId = null, selectTabId = null, middleCloseTabId = null } = {}) => {
      const label = progLabel(address), full = nameOf(address), closeId = closeTabId ? `close-${closeTabId}` : null;
      const over = this.hot === id || (closeId && (this.hot === closeId || within(this, [id, closeId])));
      const closeOver = Boolean(closeId && (this.hot === closeId || within(this, [closeId])));
      const iconColor = lit || over ? t.foreground : t.dim;
      const glyph = programIcon(progOf(address), 12, iconColor) ?? svg("mods/t3-tabs/icons/terminal.svg").size(12).text_color(iconColor);
      const slot = closeId
        ? tip(this, t, closeId, "Close tab", drawButton(t, closeId, {
          size: "tiny", surface: "tab", icon: closeOver ? "mods/t3-tabs/icons/x.svg" : undefined, label: `Close ${full}`, hot: closeOver })
          .on_hover(glow(this, closeId))
          .on_mouse_down("left", stopPress).on_click((_e, cx) => { cx.stop_propagation(); run(`t3-tabs.close-tab:${closeTabId}`); })
          .when(!closeOver, el => el.child(glyph))
          .when(closeOver, el => stop(this, t, closeId, el, radiusOf("tiny"))), { action: undefined, below: true, delay: 500 })
        : div().size(16).flex_none().flex().items_center().justify_center().child(glyph);
      const midClose = closeTabId ?? middleCloseTabId;
      const el = h_flex().h(28).pl(8).pr(lit ? 6 : 8).gap(6).rounded(6).items_center().min_w(0).flex_shrink(1)
        .border_1().border_color(lit ? t.foreground + "1a" : t.chrome)
        .bg(lit ? t.raised : t.chrome).text_color(lit || over ? t.foreground : t.dim)
        .when(lit, e => e.font_medium())
        .when(!lit, e => e.hover(s => s.bg(t.hover).border_color(t.hover)))
        .when(Boolean(midClose), e => e.on_mouse_down("middle", (_e, cx) => { cx.stop_propagation(); run(`t3-tabs.close-tab:${midClose}`); }))
        .child(slot)
        .child(shown ? nameText(id, label) : div().child("…"))
        .when(lit, e => e.child(chevron(id)));
      const onClick = lit ? fromTitle : selectTabId ? () => run("tab.select", { id: selectTabId }) : () => focusAgent(address);
      return named(id, label, full, el, onClick, { agent: address, titled: lit, shown, at: 8 + 16 + 6, radius: 6 });
    };
    const renderHead = () => {
      if (!ctx.head) return [];
      const heads = ctx.heads?.length > 1 && !ctx.sub ? ctx.heads : [ctx.head];
      const soloTab = heads.length === 1 && !ctx.sub ? ctx.tab : null;
      return heads.map(addr => pill(`peer-${addr}`, addr, !dim && !ctx.sub && addr === ctx.head, true, { middleCloseTabId: soloTab }));
    };
    const agentTabs = ctx.agentTabs?.length ? ctx.agentTabs : null;
    const children = [];
    if (agentTabs) {
      let headShown = false;
      for (const c of agentTabs) {
        if (c.id === ctx.tab) {
          children.push(...renderHead());
          if (ctx.sub) children.push(sep("crumb-sep-sub"), pill(`peer-${ctx.sub}`, ctx.sub, !dim));
          headShown = true;
        } else if (ctx.parent && every.some(a => a.address === ctx.parent && a.tab === c.id)) {
          children.push(pill("crumb-parent", ctx.parent, false, !narrow), sep("crumb-sep-parent"), ...renderHead());
          headShown = true;
        } else {
          const lead = every.find(a => a.tab === c.id);
          if (lead) children.push(pill(`agent-tab-${c.id}`, lead.address, false, true, { closeTabId: c.id, selectTabId: c.id }));
        }
      }
      if (!headShown && ctx.head) {
        if (ctx.parent) children.push(pill("crumb-parent", ctx.parent, false, !narrow), sep("crumb-sep-parent"));
        children.push(...renderHead());
        if (ctx.sub) children.push(sep("crumb-sep-sub"), pill(`peer-${ctx.sub}`, ctx.sub, !dim));
      }
    } else {
      if (ctx.parent) children.push(pill("crumb-parent", ctx.parent, false, !narrow), sep("crumb-sep-parent"));
      children.push(...renderHead());
      if (ctx.sub) children.push(sep("crumb-sep-sub"), pill(`peer-${ctx.sub}`, ctx.sub, !dim));
    }
    return h_flex().id("crumb").flex_shrink(0).min_w(0).overflow_hidden().when(this.area > 0, el => el.max_w(crumbMax)).h_full().gap(6).items_center().text_size(12)
      .children(children);
  }

  // A zoomed tab's panes, a segment each with the zoomed one lit: a click moves the zoom there (zoom.js).
  // Dashed: what one tab holds, unlike the tabs beside it. shortcut: it doesn't drag as a tab does; upgrade if Lists wants that.
  paneGroup(t, e, width, { name, stopPress }) {
    const { panes: list, z, status } = e.group;
    const segment = (p) => {
      const on = p.pane === z.pane, id = `seg-${p.pane}`, label = name(p);
      const glyph = programIcon(programOf(p), 12, t.muted) ?? svg("mods/t3-tabs/icons/terminal.svg").size(12).text_color(t.muted);
      return stop(this, t, id, h_flex().id(id).relative().h_full().pl(6).pr(8).gap(2).rounded(6).items_center().min_w(0).flex_shrink(1)
        .max_w(on ? TAB_ACTIVE : TAB_FLOOR).text_size(12).text_color(on || this.hot === id ? t.foreground : t.dim)
        .when(on, el => el.bg(t.raised).font_medium())
        .when(!on, el => el.hover(s => s.bg(t.hover))).on_hover(glow(this, id))
        .role("button").accessibility_label(label)
        .on_mouse_down("left", stopPress).on_click(() => focusPane(p.pane))
        .on_mouse_down("right", (_e, cx) => openMenu(this, "pane", { pane: p.pane, terminal: p.terminal }, cx))
        .child(div().id(`name-${id}`).absolute().top(0).left(0).h(0).overflow_hidden().whitespace_nowrap().child(label)
          .on_size_change((size, cx) => { const w = size.width / (settings().zoom || 1); if (Math.abs(w - (this.nameW[id] ?? 0)) > 0.5) { this.nameW[id] = w; cx.notify(); } }))
        .child(div().size(16).flex_none().flex().items_center().justify_center().child(glyph))
        .child(div().flex_1().min_w(0).truncate().child(label)), 6);
    };
    return h_flex().id(`group-${e.id}`).w(width).h(28).flex_none().rounded(6).border(1).border_dashed().border_color(t.border).items_center().overflow_hidden()
      .children(list.map(segment))
      .when(Boolean(status), el => el.child(div().w(16).flex_none().flex().items_center().justify_center().child(mark(t, status))));
  }

  undoNotice(t) {
    const n = shared(KEY.notice);
    if (!n || Date.now() - n.at >= 6000) return null;
    return h_flex().id(`undo-notice-${n.gen}`).flex_none().h(24).gap(4).items_center().text_size(11).text_color(t.dim)
      .opacity(n.shown ? 1 : 0).transition("opacity", { duration: 200, easing: "ease-out" })
      .child(`${n.action}${n.count === 1 ? "" : ` ${n.count}`},`)
      .child(h_flex().id("undo-notice-undo").h(24).items_center().font_medium().text_color(t.foreground)
        .when(n.live && Date.now() - n.at < 5000, el => stop(this, t, "undo-notice-undo", el.hover(s => s.underline()).role("button")
          .accessibility_label(`Undo: ${n.action}`).on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(() => run("t3-tabs.undo")), 4)).child("Undo"));
  }
}
