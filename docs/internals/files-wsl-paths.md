# Files on a WSL machine: Windows paths

A WSL space's folder is a Linux path (`/home/fwrite/...`), which Windows cannot open. Files offers **Copy Windows path**, and lets that row's **Reveal in File Explorer** and **Open in default app** run, by converting the path to `\\wsl.localhost\<distro>\home\fwrite\...`.

## Which machine is WSL

`spaces()[].machine` is a name, and `machines()` exposes only that name and its layout; Herdr does not say what a machine runs. `shared/file-menu.js`'s `wslMachine(machine)` therefore treats a machine whose name contains `wsl` (case-insensitive) as WSL — `wsl`, `dsh-wsl-lvgl`. Any other remote keeps its Linux path and offers no Windows one. A user who names their machine something else does not get the item.

## Where the conversion runs

`exec("wslpath", ["-w", abs], { on: machine })`, on the machine itself:

- Its `wslpath` knows its own distro and writes the matching `\\wsl.localhost\<distro>\...`; asking `wsl.exe` on the client would use the client's default distro, which may be another one.
- `/mnt/c/...` maps back to `C:\...`, so the same item serves a Windows drive mounted in WSL.
- The output is accepted only when it starts with `\\`. A non-zero exit, a missing `wslpath`, or another shape posts "No Windows path" instead of copying a wrong path. Nothing is cached: a distro rename or a machine that comes back different is read afresh.
- CJK and other non-ASCII names pass through intact (verified with `hc exec --on wsl wslpath -w '/home/fwrite/Projects/test-bench/docs/团队接口评审包/四服务接口评审候选版.zip'`).

Reveal uses `explorer /select,<windows path>`; Open uses `rundll32 url.dll,FileProtocolHandler <windows path>`, the same handlers as a local row. The toolbar's **Open in default app** and a binary card's Open/Reveal/Copy Windows path use the same conversion, so a zip in WSL opens in Explorer as it would on `D:\`.

`\\wsl.localhost` is what current distros' `wslpath` emits (Windows 10 1903 and later); older output from the distro's own `wslpath` may use `\\wsl$`, which is still accepted.
