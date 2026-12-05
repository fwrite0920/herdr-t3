// Herdr's Windows window and config stay on the host when its local core runs in WSL.
import { exec, settings, window } from "herdr";

// Switching the local runtime takes an app restart, so keep its distro for this run.
/** @type {string | null | undefined} */
let activeDistro;
const workspacePaths = new Map();

/** @param {string | null} [on] */
export function localWsl(on = null) {
  if (on) return null;
  if (activeDistro === undefined) {
    const distro = typeof settings === "function" ? settings()?.wsl : null;
    activeDistro = typeof distro === "string" && distro ? distro : null;
  }
  return activeDistro;
}

/** @param {string | null} [on] */
export function windowsWorkspace(on = null) {
  return !on && typeof window === "function" && window()?.platform === "windows" && !localWsl();
}

/** Translate a stable Windows config path used from the local workspace. */
export function pathForWorkspace(path) {
  if (!localWsl()) return Promise.resolve(path);
  let conversion = workspacePaths.get(path);
  if (!conversion) {
    conversion = exec("wslpath", ["-a", "-u", path.replace(/\//g, "\\")]).then(r => {
      const converted = r.stdout.replace(/\r?\n$/, "");
      if (r.code !== 0 || !/^\/(?!\/)/.test(converted)) throw new Error(r.stderr.trim() || `Couldn't map ${path} into WSL`);
      return converted;
    }).catch(error => { workspacePaths.delete(path); throw error; });
    workspacePaths.set(path, conversion);
  }
  return conversion;
}

/** Convert a guest path for the Windows desktop, rejecting names Windows would reinterpret.
 * @param {string} path @param {string | null} [on] */
export function toWindowsPath(path, on = null) {
  if (/[\\<>:"|?*\x00-\x1f]/.test(path) || path.split("/").some(part => part !== "." && /[. ]$/.test(part))) return Promise.resolve(null);
  return exec("wslpath", ["-w", path], { on }).then(r => {
    const converted = r.code === 0 ? r.stdout.replace(/\r?\n$/, "") : "";
    return /^(?:[A-Za-z]:\\|\\\\)/.test(converted) ? converted : null;
  }, () => null);
}
