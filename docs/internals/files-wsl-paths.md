# Windows and WSL paths

Herdr keeps the desktop window and `appHome()` on Windows. With WSL selected for This computer, `home()`, local `exec()` and workspace paths belong to the distro. Native local spaces have `machine: null`; old remote WSL connections have a machine name containing `wsl`. `shared/workspace.js` reads the active distro from `settings().wsl`, which takes effect at app restart.

## Workspace operations

Files reads and searches Linux paths in the guest; Herdr's `readTextFile` and folder watch already understand them. Terminal file links check the guest with `test -f`. Project icons use guest commands to read bytes and scope the cache to the distribution. Image copies and Node helpers use `wslpath -a -u` to access the Windows cache directory or installed script. Successful config path translations are reused for this run. Failed translations can be retried. The image cache itself stays under `appHome()`.

## Windows desktop operations

Copy Windows path, Reveal in File Explorer and Open in default app ask the workspace distro's own `wslpath -w`. This handles `\\wsl.localhost\<distro>\...`, `\\wsl$\<distro>\...` and mounted drives such as `C:\...`, including spaces and Unicode. Names Windows would reinterpret and failed conversions show a warning. Conversion results are read afresh.

For native WSL, `exec` launches Windows `.exe` programs through WSL interoperability. Reveal passes the mapped path to Explorer and Open invokes the Windows default application. VS Code uses the distro's own `code` command with the Linux path. Old WSL machine connections use their own `wslpath` and ordinary SSH machines keep their workspace paths.
