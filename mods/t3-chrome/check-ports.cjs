const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

async function main() {
  const calls = [], urls = [], clicks = new Map();
  let notified = 0, wsl = "Ubuntu-24.04", platform = "windows", pending;
  let sockets = [
    'LISTEN 0 128 127.0.0.1:5173 0.0.0.0:* users:(("node",pid=42,fd=17))',
    'LISTEN 0 128 0.0.0.0:5173 0.0.0.0:* users:(("node",pid=42,fd=18))',
    'LISTEN 0 128 [::1]:3009 [::]:* users:(("bun",pid=64,fd=16))',
    'LISTEN 0 128 *:8090 *:*',
    'LISTEN 0 128 0.0.0.0:22 0.0.0.0:*',
    'LISTEN 0 128 172.20.1.2:3001 0.0.0.0:*',
    'LISTEN 0 128 172.20.1.2:3002 127.0.0.1:3002',
    'ESTAB 0 0 127.0.0.1:3000 127.0.0.1:3001',
  ].join("\n");
  const cx = {
    spawn: (fn) => { pending = fn(cx); },
    notify: () => { notified++; },
    open_url: (url) => urls.push(url),
  };
  const element = () => {
    let id;
    const el = new Proxy({}, { get: (_target, property) => {
      if (property === "id") return (value) => { id = value; return el; };
      if (property === "when") return (condition, apply) => condition ? apply(el) : el;
      if (property === "on_click") return (fn) => { clicks.set(id, fn); return el; };
      return () => el;
    } });
    return el;
  };
  const sandbox = {
    View: class {}, window: () => ({ platform }), localWsl: () => wsl,
    t3Settings: () => ({}), settings: () => ({}), panelState: () => ({ open: true, pages: [] }),
    spaces: () => [], h_flex: element, div: element,
    drawButton: (_theme, id) => element().id(id), radiusOf: () => 0,
    glow: () => {}, stop: (_self, _theme, _id, el) => el,
    tip: (_self, _theme, _id, _label, el) => el, focusRoot: (_self, el) => el,
    toggleWide: () => {}, hidePanel: () => {},
    exec: async (command, args) => {
      calls.push([command, Array.from(args)]);
      const stdout = {
        ss: sockets,
        netstat: "TCP  127.0.0.1:3000  0.0.0.0:0  LISTENING  123\r\n",
        tasklist: '"node.exe","123"\r\n',
        lsof: "ruby 42 me 20u IPv4 TCP 127.0.0.1:3000 (LISTEN)\n",
      }[command];
      return { code: 0, stdout };
    },
  };
  const source = fs.readFileSync(path.join(__dirname, "main.js"), "utf8")
    .replace(/^import .+\r?\n/gm, "")
    .replace("export default class WorkspaceChrome", "globalThis.Chrome = class WorkspaceChrome");
  vm.runInNewContext(source, sandbox);
  const chrome = new sandbox.Chrome();
  chrome.ports = [];
  const scan = async () => { chrome.scanPorts(cx); await pending; };
  const ports = () => JSON.parse(JSON.stringify(chrome.ports));

  await scan();
  assert.deepEqual(calls, [["ss", ["-H", "-ltnp"]]]);
  assert.deepEqual(ports(), [{ port: 3009, name: "bun" }, { port: 5173, name: "node" }, { port: 8090, name: "" }]);
  await scan();
  assert.equal(notified, 1);
  chrome.panelHead({}, cx);
  clicks.get("port-5173")(null, cx);
  assert.deepEqual(urls, ["http://localhost:5173"]);
  assert.deepEqual(calls.map(([name]) => name), ["ss", "ss"]);
  sockets = "";
  await scan();
  assert.deepEqual(ports(), []);
  assert.equal(notified, 3);

  wsl = null;
  calls.length = 0;
  await scan();
  await scan();
  assert.deepEqual(calls.map(([name]) => name), ["netstat", "tasklist", "netstat"]);
  assert.deepEqual(ports(), [{ port: 3000, name: "node" }]);
  for (const system of ["macos", "linux"]) {
    platform = system;
    await scan();
    assert.deepEqual(calls.at(-1), ["lsof", ["-iTCP", "-sTCP:LISTEN", "-n", "-P"]]);
    assert.deepEqual(ports(), [{ port: 3000, name: "ruby" }]);
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
