import { placeOf } from "./project.js";

// Where a space is now. `ps`: panes(), read once by the caller (each read copies every pane).
const where = (s, ps) => JSON.stringify([s.machine ?? null, placeOf(s, ps)]);
const base = (path) => path.replace(/\/+$/, "").split("/").pop();
// Changes made outside Herdr (an editor's save, a commit in another app): looked
// for this often, in repos the list shows, while the window is in front.
const FALLBACK = 60000;

// One instance per Spaces view; exec, watchFolder and cx are its Herdr adapter.
export function repoFacts({ exec, watchFolder, cx }) {
  const git = {}; // where() -> { name, branch, ahead, behind, repo, linked }, null: not a repo
  const lastGit = {}; // space -> its git where it last had an answer; kept for one that's gone, as its machine may bring it back
  const checked = {}; // where() -> when it was last looked at
  const unsure = new Set(); // where()s git couldn't answer for (a machine away)
  const pending = new Set(); // where()s to look at next
  const refreshing = new Set(); // machines being looked at
  let busy = {}; // pane -> an agent working or a program in front of its shell
  const ready = {}; // machine -> its layout was readable at the last look
  let at = {}; // space -> its where() at the last look
  const watching = new Map(); // This run only: local git folders -> { wait }, each loop's own token
  const parsedKeys = new Map(); // where() -> [machine, cwd]
  const parseWhere = (k) => {
    let v = parsedKeys.get(k);
    if (!v) { v = JSON.parse(k); parsedKeys.set(k, v); }
    return v;
  };
  let closed = false;

  function unwatch(repo) {
    const token = watching.get(repo);
    watching.delete(repo);
    token?.wait?.cancel();
  }

  // Places whose git could have changed: new ones (a new space, a cd), where a
  // command or an agent's turn just ended (a checkout, a commit, edits), those on
  // a machine that is back, and repos in view whose fallback is due.
  function due({ spaces: sp, panes: ps, machines, active, visible, folded }, now) {
    // Moved there: what it knew of that place may be old.
    const next = {};
    const keys = new Set();
    for (const s of sp) {
      const folder = placeOf(s, ps), m = s.machine ?? null;
      const k = JSON.stringify([m, folder]);
      if (!parsedKeys.has(k)) parsedKeys.set(k, [m, folder]);
      next[s.id] = k;
      if (folder) keys.add(k);
    }
    // Where no space is any more: forgotten, so a commit looks only where spaces are and a repo none is in isn't watched.
    for (const k of Object.keys(git)) if (!keys.has(k)) { delete git[k]; unsure.delete(k); parsedKeys.delete(k); }
    for (const k of Object.keys(checked)) if (!keys.has(k)) delete checked[k];
    // Not while a place is unanswered: a cd within a repo would let it go and watch it again.
    let allAnswered = true;
    for (const k of keys) if (!(k in git)) { allAnswered = false; break; }
    if (allAnswered && watching.size > 0) {
      const used = new Set();
      for (const g of Object.values(git)) {
        if (!g) continue;
        const [on, repo] = parseWhere(g.repo);
        if (!on) used.add(repo);
      }
      for (const repo of watching.keys()) if (!used.has(repo)) unwatch(repo);
    }
    const due = new Set();
    for (const k of keys) if (!(k in git) && !(k in checked)) due.add(k);
    for (const [id, k] of Object.entries(next)) if (at[id] && at[id] !== k && keys.has(k)) due.add(k);
    at = next;
    const spaceOf = {};
    for (const s of sp) for (const t of s.tabs ?? []) spaceOf[t.id] = s;
    const nextBusy = {};
    for (const p of ps) {
      if (!p.terminal || !spaceOf[p.tab]) continue;
      nextBusy[p.pane] = p.status === "working" || !(p.program?.shell || p.program?.agent);
      if (busy[p.pane] && !nextBusy[p.pane]) sameRepo(at[spaceOf[p.tab].id], keys).forEach((k) => due.add(k));
    }
    busy = nextBusy;
    for (const m of machines) {
      const readable = m.layout === "ready";
      if (readable && ready[m.name] === false) for (const k of keys) if (parseWhere(k)[0] === m.name) due.add(k);
      ready[m.name] = readable;
    }
    if (active && visible) {
      for (const k of keys) {
        const asks = git[k] || unsure.has(k);
        if (asks && !folded.has(parseWhere(k)[0]) && now - (checked[k] ?? 0) > FALLBACK) due.add(k);
      }
    }
    return due;
  }

  // `key` and the other places in its repo (a commit there moves their ahead/behind).
  function sameRepo(key, keys) {
    const repo = git[key]?.repo;
    return [key, ...(repo ? [...keys].filter((k) => git[k]?.repo === repo) : [])];
  }

  // One look at a time on each machine, so one that hangs holds up only its own places; each place once however often it was asked for meanwhile.
  function refreshGit(keys, cx) {
    if (closed) return;
    const now = Date.now(), machineOf = (k) => JSON.parse(k)[0];
    for (const k of keys) { pending.add(k); checked[k] = now; }
    for (const on of new Set([...pending].map(machineOf))) {
      if (refreshing.has(on)) continue;
      refreshing.add(on);
      cx.spawn(async (cx) => {
        for (let key; (key = [...pending].find((k) => machineOf(k) === on));) {
          pending.delete(key);
          await check(key, cx);
        }
        refreshing.delete(on);
        cx.notify();
      });
    }
  }

  // One place's git: branch, ahead/behind, its repo.
  async function check(key, cx) {
    const [on, cwd] = JSON.parse(key);
    const wanted = () => !closed && Object.values(at).includes(key);
    if (!wanted()) return;
    try {
      // No optional locks: a status that touched the index would wake the watch again.
      // Writes nothing under .git (index lock, fsmonitor cookie): watch() would wake on it.
      const r = await exec("git", ["--no-optional-locks", "-c", "core.fsmonitor=false", "status", "--porcelain=v2", "--branch", "--untracked-files=no"], { cwd, on });
      if (!wanted()) return;
      unsure.delete(key); // Only now: until it answers, what it couldn't say stays unsaid.
      if (r.code !== 0) {
        // Only git's own "no" is remembered as no repo; anything else is asked again.
        if (!/not a git repository/i.test(r.stderr)) unsure.add(key);
        git[key] = null;
        return;
      }
      // The repo's own .git folder names it; a worktree's top differs from it.
      const [top, common] = await Promise.all([
        exec("git", ["rev-parse", "--show-toplevel"], { cwd, on }),
        exec("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd, on }),
      ]);
      if (!wanted()) return;
      const repo = common.stdout.trim();
      const name = repo.endsWith("/.git") ? base(repo.slice(0, -5)) : base(repo).replace(/\.git$/, "");
      const repoKey = JSON.stringify([on, repo]);
      if (!parsedKeys.has(repoKey)) parsedKeys.set(repoKey, [on, repo]);
      const info = { name, branch: null, ahead: 0, behind: 0, repo: repoKey, linked: repo !== `${top.stdout.trim()}/.git` };
      for (const line of r.stdout.split("\n")) {
        if (line.startsWith("# branch.head ")) info.branch = line.slice(14);
        else if (line.startsWith("# branch.ab ")) {
          const [a, b] = line.slice(12).split(" ");
          info.ahead = Math.abs(parseInt(a, 10)) || 0;
          info.behind = Math.abs(parseInt(b, 10)) || 0;
        }
      }
      git[key] = info;
      if (!on) watch(repo, cx);
    } catch {
      if (!wanted()) return;
      // Couldn't ask (the machine is away): keep what it showed, look again later.
      git[key] ??= null;
      unsure.add(key);
    }
  }

  function watch(repo, cx) {
    if (watching.has(repo)) return;
    const token = { wait: null };
    watching.set(repo, token);
    cx.spawn(async (cx) => {
      try {
        while (watching.get(repo) === token) {
          token.wait = watchFolder(repo);
          await token.wait;
          token.wait = null;
          const mine = JSON.stringify([null, repo]);
          if (watching.get(repo) === token) refreshGit(Object.keys(git).filter((k) => git[k]?.repo === mine), cx);
        }
      } catch { if (watching.get(repo) === token) watching.delete(repo); }
    });
  }

  return {
    update(snapshot, now) {
      if (closed) return;
      const keys = due(snapshot, now);
      if (keys.size) refreshGit(keys, cx);
    },
    forSpace(space, panes) {
      const k = where(space, panes);
      // An unanswered place (a cd just now) keeps the last trusted fact, so a frame cannot scatter its worktrees.
      if (git[k] || (k in git && !unsure.has(k))) lastGit[space.id] = git[k];
      return { git: lastGit[space.id] ?? null, answered: k in git };
    },
    close() {
      closed = true;
      pending.clear();
      for (const repo of watching.keys()) unwatch(repo);
    },
  };
}
