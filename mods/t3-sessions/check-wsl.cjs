const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const distro = "Ubuntu-24.04";
const sessionId = "12345678-1234-1234-1234-123456789abc";
const file = `rollout-${sessionId}.jsonl`;
const source = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");

function scanner(name, args, platform, { tmpdir, command }) {
  let result;
  vm.runInNewContext(source(name), {
    Buffer,
    require: (id) => id === "child_process" ? { execFileSync: command } : id === "os" ? { ...os, tmpdir } : require(id),
    process: { platform, argv: ["node", name, ...args], stdout: { write: (raw) => { result = JSON.parse(raw); } } },
  }, { filename: name });
  return result;
}

function tempDir(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "herdr-t3-wsl-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  return tmp;
}

function loadSessions(core) {
  const code = source("main.js").replace(/^import [^;]*;\r?\n/gm, "").replace("export default class", "class");
  return vm.runInNewContext(`${code}\nSessions`, { View: class {}, ...core });
}

test("native WSL Codex history keeps legacy identifiers across cache hits and differs from Windows history", (t) => {
  const tmp = tempDir(t);
  const dir = path.join(tmp, ".codex", "sessions");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), JSON.stringify({ type: "session_meta", payload: { cwd: "/home/me/project", extra: "x".repeat(220) } }));
  const commands = [];
  const env = { tmpdir: () => tmp, command: (bin, args) => {
    commands.push([bin, ...args]);
    return bin === "wsl.exe" ? Buffer.from("", "utf16le") : '{"machines":[]}';
  } };
  const [windows] = scanner("scan-history.cjs", [tmp], "win32", env);
  assert.equal(windows.id, sessionId);
  assert.equal(windows.wslDistro, undefined);
  assert.deepEqual(commands.splice(0), [["wsl.exe", "-l", "-q"], ["hc", "ls"]]);

  const [guest] = scanner("scan-history.cjs", [tmp, distro], "linux", env);
  assert.equal(guest.id, `wsl/${sessionId}`);
  assert.equal(guest.wslDistro, distro);
  assert.equal(guest.file, windows.file);
  assert.deepEqual(commands, [["hc", "ls"]]);
});

test("history resumes WSL sessions on their matching core and retains legacy tags", () => {
  let nativeDistro = distro;
  let machine = null;
  const opens = [], warnings = [];
  const Sessions = loadSessions({
    localWsl: () => nativeDistro,
    spaces: () => [{ active: true, machine }],
    home: () => "/home/me",
    shared: () => ({ [`codex:wsl/${sessionId}`]: ["legacy"] }),
    run: (_name, params) => opens.push(JSON.parse(JSON.stringify(params))),
    notify: (warning) => warnings.push(warning),
  });
  const view = new Sessions();
  const session = { agent: "codex", id: `wsl/${sessionId}`, file, cwd: "/home/me/project", wslDistro: distro };
  assert.deepEqual(view.tagsOf(session), ["legacy"]);
  view.resume({ ...session, wslDistro: "Debian" });
  assert.equal(warnings.length, 1);
  assert.equal(opens.length, 0);
  view.resume(session);
  nativeDistro = null;
  view.resume(session);
  machine = "wsl";
  view.resume(session);
  const direct = { argv: ["codex", "resume", sessionId], place: "tab", folder: session.cwd };
  assert.deepEqual(opens, [direct, {
    argv: ["wsl", "-d", distro, "--cd", session.cwd, "codex", "resume", sessionId], place: "tab",
  }, direct]);
});

test("telemetry uses guest Git and reads chat metadata from the translated app home", (t) => {
  const tmp = tempDir(t);
  const home = path.join(tmp, "guest").replaceAll("\\", "/");
  const appDir = path.join(tmp, "app home");
  const cwd = "/home/me/project";
  fs.mkdirSync(path.join(appDir, "chats"), { recursive: true });
  fs.writeFileSync(path.join(appDir, "chats", "c1.json"), JSON.stringify({ title: "Host chat", cwd }));
  const commands = [];
  const env = { tmpdir: () => tmp, command: (bin, args) => {
    commands.push([bin, ...args]);
    return "## guest-branch\n M index.js\n";
  } };
  const terminal = scanner("scan-telemetry.cjs", [home, cwd, "t1", "codex", appDir, distro,
    JSON.stringify({ foreground: { cwd }, title: "Guest terminal" })], "linux", env);
  assert.equal(terminal.sessionTitle, "Guest terminal");
  assert.equal(terminal.machine, "WSL");
  assert.equal(terminal.gitBranch, "guest-branch");
  assert.equal(terminal.gitChanges, "1 changes");
  const chat = scanner("scan-telemetry.cjs", [home, cwd, "chat:c1", "chat", appDir, distro], "linux", env);
  assert.equal(chat.sessionTitle, "Host chat");
  assert.deepEqual(commands, Array.from({ length: 2 }, () => ["git", "-C", cwd, "status", "--porcelain", "-b"]));
});

test("telemetry routes Linux paths on named machines through the named core", (t) => {
  const tmp = tempDir(t);
  const cwd = "/home/me/project";
  for (const [machine, platform, activeDistro] of [["build", "win32", ""], ["build", "linux", distro], ["wsl", "linux", distro]]) {
    const execs = [];
    const env = { tmpdir: () => tmp, command: (bin, args) => {
      execs.push([bin, ...args.slice(0, 3)]);
      if (args[0] === "get") return JSON.stringify({ foreground: { cwd } });
      if (args[3].startsWith("git ")) return "## remote-branch\n";
      return "{}";
    } };
    const args = [tmp, cwd, `${machine}/t1`, "", tmp, activeDistro];
    if (activeDistro) args.push(JSON.stringify({ foreground: { cwd } }));
    const result = scanner("scan-telemetry.cjs", args, platform, env);
    assert.equal(result.machine, machine === "wsl" ? "WSL" : machine);
    assert.equal(result.gitBranch, "remote-branch");
    assert.deepEqual(execs.filter(([, verb]) => verb === "exec"), Array.from({ length: 2 }, () => ["hc", "exec", "--on", machine]));
  }
});

test("Sessions launches both scanners with the translated host app home and gets guest terminal data through Herdr", async () => {
  const hostApp = "C:\\Users\\me\\App Home";
  const guestApp = "/mnt/c/Users/me/App Home";
  const guestHome = "/home/me";
  const cwd = `${guestHome}/project`;
  const foreground = { cwd, name: "codex" };
  const calls = [];
  const Sessions = loadSessions({
    localWsl: () => distro, appHome: () => hostApp, home: () => guestHome,
    pathForWorkspace: async (path) => { calls.push(["translate", path]); return guestApp; },
    spaces: () => [{ active: true, tabs: [{ id: "tab", active: true }] }],
    panes: () => [{ tab: "tab", pane: "pane", focused: true, terminal: "t1", cwd }],
    agents: () => [{ address: "t1", program: { key: "codex" } }],
    terminals: () => [{ address: "t1", cwd }],
    hc: async (args) => { calls.push(["hc", ...args]); return { stdout: JSON.stringify({ foreground, screen: "unused" }) }; },
    exec: async (bin, args) => { calls.push([bin, ...args]); return { stdout: args[0].endsWith("history.cjs") ? "[]" : "" }; },
  });
  const view = new Sessions();
  view.sessions = [];
  let scan;
  const cx = { spawn: (job) => { scan = job(cx); }, notify() {} };
  view.refreshHistory(cx);
  await scan;
  view.pollTelemetry(cx);
  await scan;
  assert.deepEqual(calls, [
    ["translate", hostApp],
    ["node", `${guestApp}/mods/t3-sessions/scan-history.cjs`, guestHome, distro],
    ["translate", hostApp],
    ["hc", "get", "t1", "--json"],
    ["node", `${guestApp}/mods/t3-sessions/scan-telemetry.cjs`, guestHome, cwd, "t1", "codex", guestApp, distro, JSON.stringify({ foreground })],
  ]);
});
