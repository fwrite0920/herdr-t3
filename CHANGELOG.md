# Changelog

English · [中文](CHANGELOG.zh-CN.md)

## 2026-12-11

- **Sessions' Inspector fits on one screen**: the EST. COST card is gone, Cache and Latency fold into one footer line under Context, and Workspace keeps only Host, Git and CWD. Context is one card: used share and remaining turns on one line, a single stacked bar (System / Tools / Messages / Results, with the unused window as its track) in one neutral ramp, the legend, and only the figures that exist — no tools per turn. The agent name and Turn lose their boxes.
- **Changes uses fewer colours**: modified files and the UNSTAGED badge are neutral; added and staged stay sage, deleted stays red.

## 2026-12-10

- **Sessions and Git read with less noise**: a Sessions history row is one card again, not three nested pills — the agent name, **恢复** and the WSL badge lose their boxes, while their 9–10px labels step up to 10–10.5px and the row gets 1px more padding. The four stat labels in the inspector (CONTEXT, CACHE HIT, EST. COST, LATENCY & LOOP) use 10.5px medium instead of 9.5px bold. In **Git**, each commit row is 48px instead of 44 with a wider gap between its two lines, the log list spaces rows by 2, and the `↑ local` / `merge` pills use 10px.
- **The Windows installer keeps your theme**: `scripts/install-windows.ps1` carries the installed layout's `theme` choice across an install, as `scripts/update.sh` already did, instead of resetting it to the layout's default.
- **`omarchy` dark reads easier at night**: blue links and paths go from 3.1:1 to 5.8:1 on cards, `dim` from 4.5:1 to 5.6:1, borders from 1.30 to 1.48, chrome and popovers step off their surfaces (1.03), hover becomes visible (1.07 on cards), and the foreground softens from 13.3:1 to 11.9:1.
- **Lists' Agents rows lose their left bar**: the 2px colour strip at the row's left edge is gone; the status mark at the row's end already says the same thing.
- **Spaces rows lose their left bar**: the selected space no longer draws an accent strip at its left edge; the filled row already shows the choice.
- **Changes' diff is easier to tell apart**: added and removed lines use a 17% tint on dark (9% on light, where more would drop gold type tokens below AA), a 3px edge in the brighter ANSI green/red, and word-level emphasis that keeps the token at AA.
- **Changes' code reads at a glance**: diff code is 12.5px on a 22px row instead of 11.5px on 20, and dark themes draw syntax from the bright half of their palette (keywords, strings, numbers), so tokens no longer sit in the same muted range as plain text.

## 2026-12-05

- **Native WSL on Windows**: Files browsing, previews, terminal links, project icons, Sessions, and Antigravity titles follow the distro selected for **This computer**. Files can copy Windows paths and open or reveal files on the Windows desktop. Live Ports lists the distro's listeners and opens them in the host browser. Changes keeps distinct Linux worktree paths separate by case.

## 2026-11-30

- **Files** on a WSL machine (a machine whose name says `wsl`): a file or folder's menu and a binary file's card now have **Copy Windows path**, and **Reveal in File Explorer** / **Open in default app** work there too. Each asks that machine's own `wslpath -w`, which knows its distro, so `\\wsl.localhost\<distro>\home\...` opens in Windows; another remote machine says it can't map the path instead of pasting a wrong one. The toolbar's Open in default app appears for WSL files as well.

## 2026-11-27

- Added two anti-glare daytime office themes (`extras/themes/matte-paper.json` warm matte parchment with moss-green accent `#355939` and `extras/themes/matte-mist.json` cool overcast slate paper with steel-blue accent `#1e5288`), automatic light-theme Catppuccin file icons (`shared/icons/cat-light/`, `shared/file-icons.js`, `shared/file-tree.js`, `mods/t3-files/main.js`), and a higher-visibility `working.svg` spinner (`mods/t3-inbox`, `mods/t3-agents`, `mods/t3-spaces`): lowered pure-white glare while keeping clean chrome/raised separation, firm borders, crisp dark charcoal UI icons (`dim`/`muted`), vivid cobalt `working` (`#1455d1`), dark ink (`~14.6:1`), clear terminal selection and amber `M` highlights, and darkened light-mode file/folder SVGs that stay sharp on light surfaces.

- Added automatic **Antigravity conversation title resolution** (`mods/t3-tabs/resolve-agy-titles.cjs`, `shared/name.js`, `shared/store.js`): since `agy` does not emit OSC terminal titles, `t3-tabs` resolves real conversation titles read-only from `~/.gemini/antigravity-cli/conversation_summaries.db` (with `history.jsonl` fallback) into `t3.agentTitles` only while local Antigravity agents are live, surfacing them consistently across Inbox, Lists, tabs, pane headers, and Go to; also extended `shared/name.js` and `mods/t3-inbox/row-view.js` to strip redundant leading `π ` / `π > ` marks for both `pi` and `omp`.
- Redesigned **Inbox cards & settled/snoozed rows** (`mods/t3-inbox/row-view.js`) with an Orca-inspired 3-line hierarchy: borderless `rounded-lg` cards at rest (framed only when active or needing attention), a unified 14px left lane aligning status dot/spinner → program icon → git-branch icon across all three lines, task title leading on line 1 (stripping duplicate leading `π ` / `π > ` from Pi titles) with lightweight borderless right state/duration text, live working directory name (`pane.cwd`) on line 2 instead of generic space names like `wsl2`, and remote machine marks placed on line 3 (or line 2 when there is no branch) so titles stay clear; slim Settled/Snoozed rows match the program icon with folder tooltip.
- Added **Terminal File Link Handler** (`mods/t3-links`, wired via `link_handlers` in `layouts/herdr-t3.json`): Cmd-click / Ctrl-click a file path in any local or remote terminal (including `path:42`, `path:42:7`, `path(42,7)`, `path:5-12`, `path#L42`) to open it directly in the Space Panel's `Files` page and highlight the target line; archives, PDFs, folders, missing files, and paths outside the space root pass through to Herdr's default opener.
- Upgraded **Files** (`mods/t3-files`) with **`:line[:col]` jump** and **read-only ripgrep full-text content search**:
  - Typing `file.js:42` or `:42` (or opening via `t3-links` / `t3-files.open:path:line`) jumps directly to and highlights that line in the code viewer, switching Markdown/SVG/HTML to Code view when a line is requested, and displays `L<n>` in the toolbar meta badge.
  - Added a `Files | Text` mode switch in the search bar with Match Case (`Aa`) and Regex (`.*`) toggles, debounced read-only `rg --json` search (local and remote), CJK-accurate snippet highlighting, click/Enter jump to the exact match, and 1-click `@path:L<line>` handoff to the active agent.
  - Added `t3.filesOpen` shared handoff (`shared/store.js`, `mods/better-search/main.js`) so file-open requests from `t3-links` and `better-search` work reliably even before `t3-files` has mounted once.
- Added **Cross-Space Back & Forward History** (`mods/t3-tabs`): remembers up to 100 `(space, tab, pane)` visits in memory (skipping Home and closed tabs, updating focused pane within a tab), accessible via `t3-tabs.back` / `t3-tabs.forward` (`cmd-ctrl-left` / `cmd-ctrl-right`, `ctrl-alt-left` / `ctrl-alt-right`, command palette, and `Alt + mouse Back/Forward` side buttons).
- Polished **Layout visuals** (`layouts/herdr-t3.json`): added `divider.hover: "accent"` for clearer resize feedback and subtle `veil: 0.18` on unfocused split panes in `main`.
- Fixed `scripts/check-windows.ps1` handling of `herdr-app check` output under Windows PowerShell 5.1.

## 2026-11-25

- Fixed blank diff viewport in **Git** (`mods/t3-changes`) when line wrap was off (moved line/hunk `@` Agent handoff clicks out of `v_virtual_list`'s item renderer onto `on_item_click` + pointer `x` hit-testing, and placed hunk `@L<n>` chips next to `@@` so they stay visible on wide lines), and upgraded **line wrap** (`diff.wrap`) to CJK-aware, character-level virtualized wrapping (`wrapRowLines` + measured font widths) so long comments and strings wrap cleanly without clipping or the 600-line cap.

## 2026-11-24

- Removed **Favorites** (`mods/t3-favorites`) completely, along with its Space Panel tab, layout block, settings toggle, `keys.json` bindings, Files folder right-click item (`shared/file-menu.js`), and Windows installer cleanup hook.
- Redesigned **Changes** (`mods/t3-changes`) into a **Read-First Git Radar & Agent Handoff** panel in the Space Panel (zero destructive Git mutations; delegate Git actions to your active agent via 1-click `@`):
  - Added a quiet 40px repository radar bar displaying active branch / detached HEAD, upstream `↑ahead` / `↓behind` / `synced` / `gone` / `local` status, conflict counter with 1-click Agent handoff, diff totals, and read-only **Fetch** (`git fetch --prune`) + Refresh.
  - Upgraded **Changes** with separated **Staged (`--cached`) vs Unstaged** diff loading, draggable top-and-bottom split (`changes.split`), compacted directory tree toggle (`list.mode`), line-wrap toggle (`diff.wrap`), per-file history jump (`clock`), 1-click `@` Agent mention, Copy path, and `j/k` / `↑/↓` navigation.
  - Added **Git Log** with unpushed commit badges (`↑ local` via `@{u}..HEAD`), full-repository Enter-triggered backend search (`path:`, `author:`, grep, SHA), `Current branch` vs `All branches` toggle (`log.scope`), draggable split (`log.split`), commit file inspector, Copy SHA, and 1-click `@` commit handoff to the active agent.
  - Added **Branches, Worktrees & Stashes** radar: click any Worktree to switch/open its Space, click any local or remote branch to inspect its commit log read-only without touching HEAD, and preview Stash diffs read-only with `@` handoff.
  - Added **Branch Diff (`vs <base>`)** mode in `Changes` (`base...HEAD` PR-style aggregated diff against auto-detected `main`/`master`/upstream), **line-number & hunk-level `@path:Lstart-Lend`** Agent handoff directly from diffs, **tree view** for large Commit file lists, **multi-lane Commit Graph** tracks in `Log`, **dirty/ahead status badges** on Worktree rows, a quiet **Git tab status indicator** (`t3-changes.status`) in `t3-chrome`, and **multi-line stateful syntax highlighting** (`/* */`, `<!-- -->`, template literals, Python triple quotes) in `highlight.js`.
  - Trimmed `RECIPE.md` for comfortable Gallery size headroom and added native Windows one-command sync & check script (`scripts/check-windows.ps1`).

## 2026-11-23

- Fixed unreadable terminal blue-background highlights (such as PowerShell 7 directory listings using `\e[44;1m`) in `extras/themes/omarchy.json`: deepened `ansi[4]` (`#8ba4b0` → `#366388`) so light text over ANSI blue background jumps from 1.45:1 to 4.30:1 contrast while keeping bright blue (`ansi[12]`) light; gently lifted `foreground`/`ansi[7]`/`done` (`#c1c1c1` → `#d4d4d4`), `cursor` (`#d1d1d1` → `#e0e0e0`), `ansi[15]` (`#d1d1d1` → `#e5e5e5`), and `ansi[8]` (`#666666` → `#767676`) for clearer terminal readability.
- Improved **Files** (`mods/t3-files`, `shared/nav-column.js`) with a **top-and-bottom split** and faster daily workflow:
  - Switched Files from narrow side-by-side columns to a full-width vertical split (`withTopNav`): search & file tree on top (draggable divider persisted in `localStorage` as `nav.height`, 110–560px) and full-width file preview below; expands the tree to full height when no file is open, and collapses the tree for full-height reading on toggle.
  - Added a compact **recent open files tab strip** (appears automatically when 2+ files are opened, supports 1-click switch, middle-click and `×` close with fallback to the previous file).
  - Added toolbar 1-click actions (Mention in agent `@`, Copy relative path, line count/size badge, Open in default app, Close file) and live search match counts; fixed `Mention in agent` (`shared/file-menu.js`) reliability when the clipboard is empty/non-text, when Wide Panel hides `work`, or when focus hasn't settled before `terminal.paste` (plus terminal fallback and 500ms clipboard restore).
  - Upgraded **Files preview** (`mods/t3-files`):
    - Fixed **remote image preview** silently writing 0-byte cache files on Herdr 0.1.16 (`fs.writeFile(..., Uint8Array)` host bug) via a base64-text + native decode fallback, raised remote image limit from 512 KB to 4 MB, expanded formats (`bmp`, `ico`, `avif`), fixed image cache leak on file switch, and hardened Windows path quoting.
    - Added a full **image viewer bar** with parsed pixel dimensions (`W × H`), file size, aspect-preserving `Fit` / `Width` / `100%` / `−` / `+` zoom controls (tall screenshots auto-default to `Width` for legible vertical scrolling), and `Auto` / `Light` / `Dark` canvas backdrops for transparent PNGs/SVGs.
    - Added **SVG `Preview | Code`**, **HTML `Code | Preview`**, **JSON `Pretty | Raw`** (auto-prettifying minified JSON), **Markdown/HTML relative link navigation**, **256 KB head preview** for >1 MB text/log files, and an **actionable binary file card** (icon, kind, size, Open in default app / Reveal / Copy path).
- Added **Better Search** (`mods/better-search`, adapted from `munza/herdr-mods`, bound to `cmd-alt-p` / `ctrl-alt-p`):
  - Universal popup across tabs, agents (`@`), commands (`>`), space files (`/`), spaces (`~`), and agent output (`?`), with quick peek and direct message/file handoff to an agent.
  - Adapted for Herdr T3 and Windows: opens `/` file picks directly in the Space Panel's `t3-files` page (waking the panel if closed), hides T3's Home space from results, handles Windows CRLF paths and `.exe` helper lookup, shows platform-native modifier hints (`Ctrl+↵` / `Shift+↵` off macOS), and hides `# PRs` / `$ issues` chips unless their helpers are installed.
- Removed unused **Todos** (`mods/t3-todos`) and **Unified Agent Chat** (`extras/herdr-chat` / `new-chat` / `chat`) along with their layout blocks, settings toggles, keybindings, and installer hooks.

## 2026-11-19

- Comprehensive UI, interaction, cross-platform keybinding & runtime stability overhaul across all 3 batches:
  - **Safe Windows/Linux Keybindings & Platform Hints (`keys.json`, `shared/tip.js`, `t3-new-menu`, `t3-menu`, `t3-chrome`, `extras/herdr-chat`)**:
    - Replaced terminal-breaking raw `ctrl-i`, `ctrl-p`, `ctrl-]`, `ctrl-[`, `ctrl-w`, `ctrl-t` with terminal-safe `ctrl-shift-i`, `ctrl-shift-p`, `ctrl-shift-]`, `ctrl-shift-[`, `ctrl-shift-w` (close tab) / `ctrl-shift-x` (close pane), `ctrl-shift-t`.
    - Added panel-close shortcuts (`t3-tabs.panel-close`) to all Space Panel pages (`t3-sessions`, `t3-favorites`, `t3-changes`, `t3-tools`, `t3-todos`, `t3-files`, `review`) and overlay-close bindings to `mod:chat` and every popup/dialog.
    - Updated `keyOf()` to prefer platform-matching shortcuts (showing `Ctrl+...` on Windows/Linux instead of `Super+...`), switched `t3-new-menu` quick-jump to `Ctrl+1…9` off macOS, resolved `herdr-chat`'s `cmd-shift-b` collision (`cmd-shift-down`), and gated macOS `pointerGone` edge extrapolation off Windows.
  - **Top Bar, Space Panel Header, Pane Header & Menus (`t3-tabs`, `t3-chrome`, `t3-pane`, `t3-home`, `shared/button.js`, `shared/name.js`, `shared/panel.js`)**:
    - Prevented accidental close on inactive tabs/pills (close `×` only arms when hovering/focusing the icon slot on inactive tabs; solo Inbox agent pills also support middle-click close); fixed Inbox breadcrumb width starvation, double-click rename drag trigger, and undo-button click bubbling.
    - Made the Space Panel header tab strip horizontally scrollable with edge fades so Expand/Close never overflow off-screen; surfaced sidebar toggle and native window buttons in Wide Panel mode on Windows/Linux; fixed live dev port hover/tooltips, IPv6 matching, port count cap (`+N`), and timer cleanup.
    - Kept `Unzoom pane` persistently visible while zoomed in `t3-pane`, fixed Windows `~` path shortening and clamped child-agent popup X position; kept Home free of persisted open Space Panels; matched `t3-home` bottom padding to folded tab bars; ensured all enabled shared buttons show pointer cursor.
  - **Space Panel Pages, Sidebar & Picker (`t3-todos`, `t3-tools`, `t3-favorites`, `t3-sessions`, `t3-changes`, `t3-files`, `t3-inbox`, `t3-agents`, `t3-spaces`, `t3-picker`, `shared/*`)**:
    - Fixed stale `Context` async bugs and added generation guards + visibility-gated timers across `t3-todos`, `t3-tools`, `t3-sessions`, and `t3-changes`; added atomic compare-and-swap writes (`writeTextFile`), EOL preservation, loading state, and persistent 40px toolbar in `t3-todos`.
    - Eliminated uncancellable `watchFolder` leaks in `t3-changes` (visibility-gated poll + Refresh) and `t3-files` (clean stop + debounce + `.git`/`node_modules` filter), anchored `t3-files` tree to the space folder across `cd`, batched Windows `git check-ignore`, and added search-clear `×`.
    - Fixed `MM` partially-staged files, no-`HEAD` unstage, Stage/Unstage all, and AI commit timeouts in `t3-changes`; moved `t3-sessions` `InputState` out of `render()`, removed fake telemetry defaults, fixed `BLOCKED` color and duplicate IDs, and honored user font settings; unified card hover & removed double panel backgrounds across pages.
    - Prevented faded `Settle` from blocking `Snooze` clicks on hovered Working cards in `t3-inbox`, cleared stuck `detailsHold`, added inline `"Show all spaces"` action, applied `notNews()` to `t3-agents` priority sort and `t3-spaces` dots, and added multi-token + git branch search in `t3-picker`.
  - **Chat & New Chat Polish (`extras/herdr-chat`)**:
    - Fixed upward scroll jump in `timeline.js`, prevented background chat focus stealing, preserved draft text & image chips on send failure, fixed `fetchOlder` prepend count and Windows absolute paths in `main.js`, replaced per-chat `watchFolder` with a shared `keymap.js` stat poll, fixed mid-message `@files` completion in `composer.js`, fixed modal overflow/styling and released `InputState`s in `dialogs.js`, added `Esc`/Ctrl-zoom in `viewer.js`, and protected Home space + disabled unavailable CLIs in `new-chat`.

  - **Dark-Mode Eye-Comfort & Contrast Refinement (`extras/themes/omarchy.json`, `t3-sessions`, `shared/file-tree.js`, `t3-inbox`)**:
    - Improved WCAG legibility in `omarchy.json` by lifting low-contrast `dim`/`idle`/`unknown` (`#6e6d6e` → `#848384`), `muted` (`#949494` → `#a2a1a2`), `border` (`#222122` → `#2b2a2b`), and `input` (`#282728` → `#353435`) while keeping its calm charcoal-sage palette.
    - Toned down `t3-sessions` from 6 competing ANSI colors to neutral foreground/muted chrome, reserving color strictly for semantic states (warning/danger thresholds, errors, subtle `accent` highlights) and replacing the neon 4-color breakdown bar with a 5px calm tonal bar.
    - Updated `shared/file-tree.js` Git status badges to follow theme ANSI/semantic colors instead of hardcoded neon Tailwind hexes and raised ignored-file opacity (`0.5` → `0.65`); switched `t3-inbox` filter checkmarks to luminance-aware contrast on `t.accent`.

    - Added matching warm matte-paper `extras/themes/omarchy-light.json` (low-glare warm stone surfaces + deep sage accent, WCAG AA verified) and wired `layouts/herdr-t3.json` `theme.light` to `"omarchy-light"`.

  - **Changes Tree View & Folder Actions (`t3-changes`)**:
    - Added a toolbar `folder-tree` toggle to switch between flat list (default) and compacted directory tree view, persisted per instance in `localStorage` (`list.mode`).
    - Compacted single-child directory chains (`a / b`), sorted folders before files in natural order, defaulted folders to expanded with per-section (`STAGED` / `CHANGES`) collapse state, and followed visual tree order (auto-expanding ancestors) on `‹ / ›` navigation.
    - Added folder-row aggregated file counts / `+add −del` stats and folder-level Stage / Unstage (`+` / `−`) and two-click Discard (`↺` → `Confirm?`) batched over the folder's changed files.

## 2026-11-18

- Left-aligned Inbox tool & shell tabs and streamlined agent/pane headers (`t3-tabs`, `t3-pane`):
  - Fixed Inbox mode hiding additional open agents in the same space: all awake (non-settled/non-snoozed, or currently viewed) top-level agent tabs (and split top-level agents in the active tab) now stay visible side by side as compact program pills in stable order, while settled/snoozed tabs stay tucked away unless currently viewed or woken by new work.
  - Moved the Inbox tool/program strip (`pwsh`, `shell`, sub-agent tabs, zoomed non-agent panes) from the far right to immediately follow the agent pill, separated by a brighter `dim` 16px hairline divider when present, leaving free drag space before Actions/Review/panel controls and scrolling from left to right.
  - Updated `t3-pane` so any lone/zoomed Inbox terminal pane (`agents`, `pwsh`, `zsh`) omits the duplicate program icon/name and renders its folder clearly in `foreground` (when focused) / `muted`.
  - Unified the right-side space panel header tabs (`t3-chrome`: Files, Sessions, Changes, etc.) to match the 28px `raised` pill surface and subtle border of the top tab bar, and increased the top-bar hover title card delay to 350ms (`shared/details.js`, `t3-tabs`) to avoid covering the pane directory during quick pointer sweeps.

## 2026-11-15

- Comprehensive Runtime & Telemetry Performance Optimization (`t3-sessions`):
  - **Smart Panel Visibility Throttling**: Added `isSessionsActive()` to pause polling and elapsed timer ticks entirely when the right panel is collapsed or another panel tab (`files`, `changes`, `todos`) is active, saving up to ~50ms process execution churn per interval.
  - **View-Mode-Aware Interval Scheduling**: Separated polling routines so Inspector telemetry (1.5s) only runs in Inspector mode, and History scanning (relaxed from 4s to 8s) only runs in History mode. Switching between modes or terminals triggers instant immediate refresh with zero perceived latency.
  - **Single-Pass Git Status**: Consolidated 3 separate synchronous git calls (`git rev-parse`, `git branch`, `git status`) into a single `git status --porcelain -b` subprocess call.
  - **Single-Pass JSON Parsing & Buffer Sizing**: Reduced transcript tail buffer from 512 KB to 128 KB, parsing JSON lines once into memory instead of repeated multi-pass `JSON.parse` operations; scaled history scan buffers down to 16 KB for instant session indexing.
  - **Telemetry Dirty Checking & In-Flight Guard**: Added `isTelemetryDifferent` check to avoid triggering redundant GPUI re-renders (`cx.notify()`) when telemetry metrics are unchanged; added `telemetryPolling` concurrency guard to prevent background process pileup.
- History Session Resume Bug Fix & Categorization Redesign (`t3-sessions`):
  - **Fixed Session Resume Execution**: Corrected the invocation from the nonexistent `run("pane.new")` to Herdr's native `run("terminal.open", { argv, folder, place: "tab" })`, eliminating runtime click errors when resuming history. Properly handles full conversation IDs for Antigravity (`agy --conversation <UUID>`), Codex (`codex resume` or WSL Linux execution), Claude Code, Inflection Pi, and OMP.
  - **Multi-Agent Categorization Tabs**: Added dedicated agent category tabs (`全部`, `Antigravity`, `Codex`, `Claude`, `Pi`, `OMP`) with brand color styling, SVG vector icons, and dynamic badge counters.
  - **Chronological Time Grouping**: Grouped history items into clear chronological segments (`今天`, `昨天`, `近 7 天`, `更早`) with elegant divider headers, count badges, and clock icons.
  - **Beautified Session Cards**: Redesigned session rows into modern cards featuring agent badges, truncated titles, metadata icons (clock, folder path, WSL indicator), in-place tag management, and a dedicated 1-click "恢复 ↗" terminal resume button.
  - **Universal Path & Title Resolution**: Stripped quotation artifacts and filenames from parsed tool arguments so Antigravity sessions accurately associate with their project root and appear under the current project filter.

## 2026-11-14

- Detailed Installation Documentation & Multi-Platform Guidance (`README.md` & `README.zh-CN.md`):
  - Documented best practices for automated installation and updates via `./scripts/update.sh`.
  - Added step-by-step manual installation instructions with explicit configuration paths for both Windows (`%USERPROFILE%\.config\herdr-app\`) and macOS/Linux (`~/.config/herdr-app/`), detailing layout files, mods folders, keybindings, and runtime requirements (Node.js and `hc` CLI).
- Active Tool Highlighting & Inspector Refinements (`t3-sessions`):
  - **Invoked Tool Highlighting**: Added an emerald green indicator pill `● 已调用 X 项`, a dedicated `已调用 (X)` filter tab, and distinct emerald styling for invoked tools (subtle green background, `#10b981` border, checkmark icon, bold text, and a crisp white-on-green `ACTIVE` badge).
  - **Removed Inaccurate Files Counter**: Dropped the `Files (x read · y edited)` row from `WORKSPACE & GIT` to prevent cross-environment discrepancy (e.g. in WSL), focusing on accurate Host, Git branch/status, CWD, and Session ID metrics.
- Real-time Session Telemetry Inspector & Multi-Agent Multi-Machine Live Sync (`t3-sessions`):
  - **Universal Multi-Agent Telemetry Engine**: Deep native support across **Google Antigravity**, **OpenAI Codex**, **Oh-My-Prompt (Omp)**, **Inflection Pi**, **Claude Code**, and generic **System Shell / SSH** environments, dynamically discovering sessions and parsing real-time usage, model names, and tool executions.
  - **100% Real Log-Based Telemetry & TTFT Timestamps**: Calculated real Time-To-First-Token (TTFT) and throughput directly from actual message timestamps in logs (e.g. 1.0s on Gemini, 7.4s on Codex GPT-6 reasoning chains), eliminating all synthetic formulas and artificial `Math.min(34, ...)` caps.
  - **Dynamic Tools & Extensions Inspection**: Scanned all 13 built-in primitives and 44 real extension skills and plugins across `skills/`, `builtin/skills`, `plugins/`, and agent directories, displaying exact counts and dynamically tracking distinct tools called in the session.
  - **Magpie Telemetry & Headroom Algorithms**: Incorporated core insights and algorithms from `yetone/magpie`, including dynamic headroom projection (estimating remaining turns before context exhaustion based on token growth pace), context health scoring (`Healthy` < 75%, `Filling up` 75%-90%, `Near full` > 90%), and net spent prompt token deduplication for cached prompts across Codex, Gemini, and Claude Code.
  - **Sleek Reference Inspector Layout**: Redesigned the Inspector into a streamlined modular view with hairline-extended section dividers (`✦ SESSION`, `✦ CONTEXT`, `✦ USAGE`, `✦ ACTIVITY`, `✦ GIT`, `✦ TOOLS`, `✦ WORKSPACE`), matching the user's reference design with JetBrains Mono metrics, responsive 2-column tools exploration, and live turn timers.
  - **Vector SVG Icons Integration**: Replaced plain emojis with crisp, high-resolution vector SVGs throughout the Inspector (`sparkles.svg`, `zap.svg`, `layers.svg`, `clock.svg`, `terminal.svg`, `wrench.svg`, `git-branch.svg`, `server.svg`, `database.svg`, `chevron-down.svg`, `chevron-right.svg`, `folder.svg`, etc.).
  - **Fixed Tools Scrolling & Multi-Category Explorer**: Resolved the inner scrollbar freeze bug by integrating natural parent scrolling, adding an instant search filter (`🔍`), category filter pills (`[ 全部 (57) ] [ 内置 (13) ] [ 技能 (44) ]`), and a sleek 2-column wrapping chip matrix.
  - **High-Density 2x2 Quick Stats HUD & Modern Aesthetic Redesign**: Redesigned the Inspector layout into a cohesive, developer-grade dashboard:
    - **Hero Card**: Agent brand pill with vector icon, live status pulse, turn pill, live ticking timer (`04:12`), model name, and user task title.
    - **2x2 Quick Stats HUD**: 4 primary metrics in a compact 2x2 grid (Context Window with percentage gauge, Cache Hit Rate in emerald, Real Est. Cost in amber, and Latency & Tok/s Speed in purple).
    - **Context Composition Bar**: Glowing segmented progress bar with dynamic proportional breakdown (System, Tools, Messages, Tool Results).
    - **Live Activity Stream**: Real-time tool execution feed with latency tags and dynamic execution counters.
    - **Project & Git Environment**: Unified host, git branch, status count, formatted CWD, and session ID card.
  - **Independent per-terminal running timers**: Introduced `termTimers` keyed by `termAddr` to track each terminal/agent's running time and state independently; switching between different agents, tabs, or spaces never resets elapsed timers to `0:00`, resuming smoothly upon return.
  - **Multi-machine & Remote SSH / WSL telemetry routing**: Automatically distinguishes local, WSL, and remote SSH machines (e.g. `racknerd`, `evoxt`):
    - WSL terminals directly read live Codex rollout sessions and token usage, and query Git status via `hc exec --on wsl`.
    - Remote SSH machines query remote Git branches and changes through `hc exec --on <machine>`, correctly displaying remote host tags (`RACKNERD`, `EVOXT`) and remote working directories without falling back to local Antigravity data.
  - **Exact multi-agent conversation matching**: Accurately pairs each local Antigravity terminal (`t8`, `t12`, `t17`) with its own distinct session transcript by comparing `status.msg` and workspace folders, eliminating cross-terminal crosstalk and stale session ID display.
  - **Blazing-fast history scanner & real-time updates**:
    - Upgraded scanning to 64KB/128KB chunked buffers (<13ms for 30+ sessions), properly capturing WSL Codex session titles and working directories.
    - Fixed path matching on Windows drive roots (`D:/`, `C:/`) that previously caused project session filtering to appear empty.
    - Lowered background sync interval to 4s with instant refresh on tab switch and manual `⟳ 刷新` button click.
  - Added full live agent telemetry inspector matching the visual terminal telemetry panel:
    - `✦ SESSION`: Task name, live status badge (`🟣 WORKING · turn N · 0:11`), model effort badge (`xhigh`).
    - `✦ CONTEXT`: Total token usage (`102.5k / 1M +102.5k`), percentage bar, collapsible multi-color token breakdown bar and legend.
    - `✦ USAGE`: Input and output token counts, cache hit rate, and estimated cost.
    - `✦ ACTIVITY`: Live tool executions (`▶ run_command`, `✓ manage_task`), tool count, TTFT, and tokens/sec throughput.
    - `✦ GIT`: Current branch (`⑂ main`) and clean/dirty file changes counter.
    - `✦ TOOLS`: Total active tools (`34 / 47`), builtin vs. extension breakdown (`builtin 8 · ext 39`), and expandable tool names list.
    - `✦ WORKSPACE`: Host label, truncated CWD, 8-character hex session ID, storage status, and history turn/step count.
  - Dual-mode header: seamlessly switch between `✦ Inspector` (real-time telemetry with live pulse badge) and `📜 History` (searchable session logs, tags, and one-click terminal resume).
- Space Panel configurable tab toggles & clean defaults:
  - Added dedicated "Space Panel" section in Herdr T3 Settings (`t3-chrome/settings.js`) with native toggle switches to enable or disable individual tabs (`Files`, `Sessions`, `Changes`, `Favorites`, `Tools`, `Todos`).
  - Default visible tabs configured to a clean core set (`[ Files ] [ Sessions ] [ Changes ]`), while `Favorites`, `Tools`, and `Todos` can be toggled on demand. Hiding an active tab gracefully falls back to Files.
- Project task manager (`t3-todos`):
  - Added interactive Todos tab synchronized with `TODO.md` directly on disk.
  - Supports interactive checkmark toggling (`- [ ]` <-> `- [x]`), inline task creation, deletion, filtering (All, Active, Done), and an "Ask Agent" button to dispatch tasks directly into the active terminal/agent.
- Live Dev Server Port Detection:
  - Automatically queries active local listening ports (e.g. 3000, 5173, 8080) and renders compact port badges in the Space Panel header with 1-click open in default browser. Configurable in T3 Settings.
- Open in VS Code:
  - Added a dedicated 1-click VS Code button on the Files toolbar header (`<>`) and right-click context menu item ("Open in VS Code") to open the active file or workspace folder in VS Code.
- Space Panel integrated tabs:
  - Added Sessions, Favorites, Changes, and Tools tabs alongside Files and Review (`[ Files ] [ Sessions ] [ Favorites ] [ Changes ] [ Tools ]`).
  - Tools (`t3-tools`): unified catalog of AI coding Skills, MCP services, and plugins from Antigravity, Gemini, and Claude Code environments. Supports live search, categorization (Skills, MCP/Plugins, Project, Global), direct markdown preview of `SKILL.md`, one-click terminal `@mention` insertion, and File Explorer folder navigation.
  - Sessions (`t3-sessions`): pure Node.js scanning engine supporting Pi, Claude Code, and Antigravity conversation history, live project root filtering with one-click "All projects" toggle, #tag labeling and search, and one-click session resumption in a new terminal tab.
  - Favorites (`t3-favorites`): persistent directory bookmarks with 1-click current folder addition, quick navigation across projects, and right-click folder context menu integration in Files.
  - Changes (`t3-changes`): lightweight Git change tracking and status badges, integrated diff inspection, commit message drafting, and AI commit assistance.
- Complete Windows platform compatibility:
  - Added Windows keybindings in `keys.json` (`ctrl-shift-b` to toggle sidebar, `ctrl-shift-s` to Settle, `ctrl-p` for picker, `ctrl-w` / `ctrl-shift-w` / `ctrl-shift-x` to close tab and pane, `ctrl-]` / `ctrl-[` for agent navigation, `alt-1…9` for space selection, and `ctrl-w` / `ctrl-shift-w` to dismiss overlays across all `mod:*` sections).
  - Added "Reveal in File Explorer" and "Open in default app" right-click actions on Windows in Files and Review panels.
  - Adapted `t3-files` for native Windows file tree enumeration, image copying, and search without requiring external `sh` or MSYS2 tools.
  - Enabled dynamic space working directory fallback (`placeOf`) in `t3-files` to correctly display file trees for WSL and remote spaces without an explicit space root folder.
  - Prioritized live active pane working directory over static space folder in `t3-files`, so the file tree follows the active working drive and directory (e.g. D: drive instead of default C: user home).
  - Updated project favicon lookup (`shared/project.js`) to use native Node filesystem queries on Windows.
  - Fixed Windows CRLF carriage return parsing from `jq.exe` in `scripts/update.sh` and `scripts/check-update.sh`.
  - Fixed `.git` directory regex in `extras/mods/pulls-review/bar.js` to support Windows backslash path separators.
  - Fixed `extras/mods/asciicn-wallpaper/check-filesystem.cjs` for Windows NTFS file naming rules and symlink permission handling.
  - Guarded standalone repo synchronization in `scripts/sync.sh`.

## 2026-11-13

- Shortened and aligned the English and Chinese layout recipes to fit Gallery's collection limit; the previous recipe was too large to be listed. The layout behaves the same.

## 2026-11-12

- Buttons now look and behave the same across the layout and its extras. A primary button is filled with your theme's ink, so asciicn wallpaper's **Choose image…** stays readable while it says **Opening…**. A disabled button fades to 64% and keeps its colours: the Actions editor's Save no longer turns grey, and Review's greyed buttons are easier to read. Hover now shows on dialogs, popovers, pane headers and the side panel in every theme, including Catppuccin, where it didn't show before. Icon buttons in Files and Review rest a little dimmer, like the rest of the layout. A few buttons changed size slightly: the pane header's sub-agents button, the pin in Lists, the Snooze calendar arrows and the Review bar's buttons.
- Shade-heavy `.ans` wallpapers now import without exceeding the tile writer's 1 MiB limit.
- Wallpaper imports preserve Unicode, leading-dash and hidden filenames. External `.ans`, `..ans` and `...ans` files are safely rejected; ordinary hidden names such as `.hidden.ans` work.
- If Apply saves the drawing but cannot build its final wallpaper, the preview stays open for another Apply. Retrying an unchanged draft reuses its saved file after checking the contents, without duplicate saves; the saved drawing remains even if you cancel.
- Confirmed wallpaper deletion cancels its in-progress conversion, so a late result cannot bring back the deleted entry or its cache.
- Detailed Dots wallpapers now save after previewing, fixing `Text file exceeds 1 MiB` on Apply. Large Studio `.ans` imports use the same save path, preserving the drawing and existing files.
- The panel's page header stays 40px tall: dragging its lower edge no longer stretches it into blank space. The panel can still be resized horizontally.
- asciicn wallpaper's `+` card separates **Choose image…** from **Import Studio file (.ans)…**, with **Create in asciicn Studio…** expanding three steps and **Open folder** as a fallback. Images preview across Home in Braille, Blocks or Dots (halftone), starting in Braille; **Apply** saves one wallpaper and selects it, **Cancel** keeps the previous one. Imported `.ans` files keep their rendered character style, without image-style choices. Colours follow the theme; other ASCII characters are approximated. Only the generated drawing is stored; your source image stays untouched. There is no post-save image editing.
- Deleting an added wallpaper now asks you to confirm its name; cancelling leaves its file and picture intact.
- Files and Review now keep their files, reading positions, line wrapping and file-tree widths independently. Long lines wrap by default; Files' toolbar wrap button and Lines in Review's settings switch each page to sideways scrolling and back. The Open in Review / Open in Files buttons and menu items are gone; use the page tabs and pick a file there. Each page starts with your previous wrapping and tree-width choices.
- Review's tree lists folders before files at every level and compares names naturally without case distinctions (`file2` before `file10`). Its diff and next/previous file navigation follow the same order. Both pages keep the resizing performance improvements, with reflow after the width holds for 300ms.
- The panel keeps full Files and Review data for only the three most recently viewed spaces per page; older spaces retain their reading choices and reload when revisited. Hidden Files pages stop reading and refreshing, and neither page keeps recursive folder watches. Files checks for changes while shown, usually every 5s locally or 10s remotely, slowing down for expensive reads; Review refreshes every 15s. Both catch up when shown again.
- Dragging the side panel's width no longer stutters: Files' code and Review's diff keep their wrapped lines where they broke while the width moves, and fit the new width a moment after you stop. A long file open in Files took about half a second for each step of the drag. The file column beside Files and Review no longer twitches as the panel resizes.
- Review no longer fails to render with themes such as Graphite whose checkbox color is translucent. Unchecked boxes keep the theme's transparency.
- Review's stuck file header covers the scrolling code in themes with translucent selection colors, so code no longer overlaps the filename.
- Review's wrapped lines of Chinese, Japanese or Korean now reach the panel's edge, as English ones do. They stopped well short: they were laid out as two English characters a character, while the code font, which has none, leaves them to a font that draws them narrower.
- Review's wrapped lines count each character's width by Unicode's tables, as terminals do: an emoji such as ✅ takes two columns, so a line with them no longer runs past the panel's edge, and an accent or an emoji joined from several stays whole instead of breaking across lines.

## 2026-11-11

- Switching Review's scope on a big diff no longer now and then shows "This view could not be re-rendered" in place of the page: wrapping its long lines is several times faster and no longer happens while the page draws.
- The Actions menu is narrower, as wide as the layout's other menus: 220 px instead of 280. A long action name is cut short. It now hangs right under the control with their right edges lined up, as the other menus hang from their buttons, instead of under wherever you clicked; so does the Review bar's menu in Herdr's own layout.
- The tab bar's last button (the panel's, or `+`) now stands right over the pane headers' last button, about as far from the window's corner as the sidebar's buttons from its edge. It sat 8 px further in.
- With the side panel widened over the work area, this layout's keys and Herdr's mark in the brand bar work again: going Home, the next or previous agent, switching tabs and spaces. They did nothing there. Going Home from it shows Home at once, and coming back finds the panel still wide.
- Coming back to Home no longer flashes: Home shows whole from its first frame, instead of one frame with a strip at the top while the tab row folded away (a wallpaper also shrank and grew back then), or with the side panel still open for a frame when you left one with it open.
- New extra, asciicn wallpaper: Home as a still picture in asciicn's style, in your theme's colours. Four come with it (a lighthouse, mountains at dusk, a nebula, embers), and you can add your own images or Studio `.ans` files from the switcher's `+` near Home's bottom-right corner. See [the extras](docs/user/extras.md#asciicn-wallpaper).
- The Review page's scope button no longer has a fill of its own over the toolbar: like the toolbar's other buttons, it fills only when hovered or while its menu is open.
- In this layout the Review bar is just the panel's button: the counts are gone from the tab bar (the Review page's scope menu still counts each scope), and nothing reads git for them any more. The analysis's spinner, `!` or dot sits inside the button, left of its icon, while the panel is closed; open, only the panel's Review tab shows it. Herdr's own layout keeps its counts.
- Review on a big diff: the file column's count is the group shown's, as its tree lists them; the file in front when a group shows has its folders open; a group's summary shows only once AI has analyzed the diff, not the folder rules' boilerplate; a binary file is just its header, without a "Binary file" line under it; a group tab of binary files only drops the dot before its file count; and the tabs' counts are no longer made again on every redraw.
- Review's file tree starts with its folders folded, as Files' does; a group's subgroups stay open, and a file you click or step to with `j`/`k` opens the folders down to it.
- Outside Herdr T3, the Review bar's counts lose the outline and the lines between them, and stay dim until you hover one or it's the diff shown. The logo stays last with its mark after it, also without the outline.
- Review's groups are tabs, as pulls.review's: one row across the page under the toolbar (each tab with its icon, lines added and removed, how many files and a ring for how much you've reviewed), and the one you pick is the diff and the file tree, alone. Before AI analyzes the diff the folder groups (Docs, Code…) are listed too. Subgroups remain rows in the tree. The tabs keep pulls.review's compact two lines (the name over lines added and removed and files) in this layout's outline, the group shown lit as the file tree's selected row; lined up with the toolbar's buttons and the file headers, in the panel's 12px type.
- Files and Review show loading, empty and failed the same way: a spinner and a line while loading, an icon, a title and a hint when there's nothing to show, and a red bar under the toolbar with Retry when something fails. Files' file that can't be read, or folder that can't be listed, now gets that bar and Retry instead of a grey sentence.
- Files and Review now look like one panel: the panel's body is a card, as the panes on the left are, each page's toolbar its first row; neither page paints a background of its own, so toolbar, content and file column (Files' line numbers included) all show the card's color, set apart only by their lines; both toolbars use T3's small borderless buttons with the same insets. A file row's right-click menu is the same on both pages, with Mark reviewed added on Review. Review's reviewed boxes lead each row, right after the chevron. With no review to show, Review's toolbar still stands, naming the page.
- Files and Review share one frame: a toolbar across the top, the content on the left, and the file tree in a column on the right (256 to start; drag its left edge). Each page keeps its own width and whether the column is hidden with the toolbar's rightmost button. Files' search and a Collapse all / Expand all button head its column; Review's column says how many files there are. Review keeps this shape at any panel width: its group sidebar and Groups: Tabs / Sidebar setting are gone, and the header no longer slides away on a long scroll.
- Files and Review draw their files with one tree, as T3's: 24px rows in the layout's font, folders with a chevron, a folder holding just one folder as one row (`a / b`), and the arrow keys, Home, End and Enter to move and open. In Review the tree and diff share one order; the file you're reading is its one lit row, set by a click or `j`/`k` and following the diff as it scrolls, where before every file in view was lit. Review's Files: Tree / List setting is gone. Only code (Files' editor, Review's diff) is in the code font, the one your settings pick; paths and the rest are in the layout's.
- Go to (`cmd-p`) lists the panes you were in lately first, newest first, as T3's command palette lists recent threads, however you moved between them: `cmd-p`, Enter goes back to where you just were. The pane you're in comes last, and typing, a name that matches comes before a folder or space that does. This replaces the Back row, which only knew jumps made from Go to.
- The Review page's base picker lists the default branch right under Automatic, as T3's does, the other branches newest first after it. Before, a `main` not committed to lately sat among the rest.
- Inbox: an agent waiting on you leads the cards, however long it has waited; the rest still go by when each came back, and `cmd-]` walks them in that order. Before, one waiting ten minutes sat under a card that had just gone quiet.
- Pinning from a button or a menu puts the agent on top of Pinned, as T3 does, instead of at the end. A drag into Pinned still lands where you drop it.
- With more than one machine, `ctrl-1…9` and the next and previous space keys follow Spaces as drawn, each machine's spaces together. Before, a space opened on another machine could sit between this computer's in Herdr's order, so the keys hopped machines.
- The Review page compares a branch with any base, as T3 does: on Changes, the base after `head →` is a button. Pick another branch, local or remote (a row's switch takes its remote), or Automatic for the default branch; each space keeps its pick, Changes counts against it and Commits lists what's past it. A space with nothing picked opens on its branch's Changes, as T3's diff panel does, rather than on uncommitted files or a prompt to pick a diff. The scope menu's Branches submenu is gone; the Review bar's own menu keeps its Branches page.
- Menus open their next level beside them, as T3's submenus, instead of turning into another menu or page: Snooze's times in an agent's right-click menu, Commits in the Review page's scope menu, and Language, Agent and Model in its settings. Rest on the row, or click it; → or Enter opens it from the keyboard and ← or Esc goes back. Moving the pointer across other rows toward it doesn't switch it.
- The tab bar's `⧉` (Show all panes) is gone, beside the agent's name and at the end of a zoomed tab's panes alike: the pane header's zoom button or `cmd-shift-enter` shows a zoomed tab's panes again.
- The space panel's keys follow T3's: `cmd-alt-b` shows or hides it on the page last shown, with the keyboard in the panel `cmd-w` closes it instead of the tab behind, and with the Review extra `cmd-shift-g` opens Review, or closes the panel showing it. `cmd-d` stays Herdr's split. Updating: `scripts/update.sh` adds the new keys.
- Each space keeps its own panel, as T3 keeps one per thread: open or closed, its page and widened or not come back as you switch to it, and a space you haven't opened it in has it closed. Its width stays one for the window.

- With Inbox, a settled or snoozed agent's pane header says so where its status mark goes: Settle's check, or the clock and the time left. Split beside one at work, you see at a glance which is put away.

- New: Files, a read-only view of the current space's folder, on this computer or another machine, in a new panel at the window's right. Open it with the panel button at the tab bar's right end (the sidebar's toggle, mirrored) or `cmd-alt-b`. The tree on the right dims what Git ignores and marks changed files A, M, D or R; pick a file to read it on the left, with syntax colors, a Markdown preview or the image. Search files finds any file by its path. Right-click a row to copy its path, mention it in the space's agent, or reveal it in Finder. See [the guide](docs/user/guide.md#features).
- The panel is one for the whole window: as tall as the sidebar, it stays as you switch tabs and shows the current space. Its top row has its pages, `⤢` to widen it over the tabs, and `×` to close it.
- Review moved into that panel, as its second page, beside Files. It is no longer a pane in a tab: there's no Review pane, tab or Inbox card, and the `Open in` setting is gone. Each space keeps its own review. The diff is on the left and its files on the right, with group tabs above both. The pulls.review logo moved to the panel's Review tab. The scope button at the left of the Review page's header, as T3 Code's diff panel has it, says what you're reviewing (Changes, Uncommitted, Outgoing, Incoming or a commit) and opens a menu to pick another: those four with their counts, then Commits, a searchable submenu beside it. On one commit of a branch, its short SHA and `‹ ›` step through the branch's commits. `scripts/update.sh` adds the page by itself when the extra is installed, and renames a Review bar block with the id `review` to `review-bar`.

- Right-clicking anything that stands for an agent, a space, a repo, a machine, a tab or a pane opens its menu, the same wherever you right-click it. New: an Inbox card or settled or snoozed row, an Agents row or sub-agent row, a repo's dim row in Spaces (Open, Copy path), a machine's heading (New space here, Connect) and a space in the Inbox's filter. An agent's menu has Pin, Settle and Snooze (Wake once snoozed; in Lists only Pin), then Rename, Copy address and Send back, then Close. A space's adds New tab and Copy path. Items come in groups with a rule between them, as T3's, and what can't be done right now isn't listed. Settling an agent from its menu while you look at another leaves you where you are. In the tab bar, right-clicking the parent or a dimmed title opens that agent's menu instead of its pane's. Herdr's own theme and keybinds menu, which nothing here opened, is gone.
- Pinning an agent from the tab bar's menu ends its snooze, as pinning it from the agents list always has. Behind this, every pin, label and stored value now goes through one place each. Your pins, Home, actions and the Inbox's open shelves move to their new names by themselves the first time the layout starts; there's nothing to do.
- With Inbox, the tabs at the top right hug their names, evenly spaced and flush against Actions; hovering one turns its icon into the ×. They show no status mark there, so the slot after each name that holds one in Lists is gone.
- With Inbox, the tabs at the top right line up against Actions: short of room, the ones nearest it stay whole and the far end fades out, instead of the last tab being cut off against Actions. In Lists too, the end of the tab bar that's cut now fades out.
- The wheel over the tab bar now only scrolls the tabs, up and down as sideways, instead of switching to the next or previous tab; click a tab to go to it.
- `scripts/update.sh` stops, changing nothing, when the layout names a mod that isn't in this checkout or the app, and says which. Installed anyway, Herdr would start on its own layout the next time it opens, as if this one were gone.
- The server icon in the sidebar footer is gone. Add a machine from Herdr's Settings.
- In a narrow sidebar, Herdr's name at the top left goes and its mark stays, instead of showing `Her…`.
- Hiding the sidebar, its toggle now stands where Herdr's mark was, instead of a few pixels to the right.

## 2026-11-10

- The confirmation before closing a terminal, deleting an action or clearing Settled matches the rest of the layout: its button says what it does (Close, Delete) in red text, as the Actions editor's Delete, instead of a filled Confirm, with no band behind the buttons.
- Split, the panes beside the one you're in recede: their header's icon, name and folder dim, back up when you hover them, as T3's split terminals show where you are with no ring. A status mark that needs you stays as bright.
- With Inbox showing, the tab bar is about the agent you're looking at, the card Inbox lights, as T3's thread header. At the left: the space, which takes you to an empty tab there, the one already waiting or else a new one, and replaces `+` while Inbox shows; the parent when it's a sub-agent, and the agent's name, which opens its menu, as `⌄` after it does: Pin, Snooze and Settle, as on its card, and Rename when it's alone in its tab. A right-click on the agent's name opens the same menu, as in T3; on the space, the space's menu. Only the agent you're looking at: another agent in the same tab is reached by its card, or its pane. At the right, apart from it: its sub-agents' tabs, then the tabs with no agent. With a program in focus, the agent stays there unlit; in a tool's tab you went to from the bar it dims, and a click goes back. Once you start something new, from the space at the left or with `cmd-t`, there's only the space: the last agent's name doesn't follow you there, until you look at an agent again. In a narrow window the parent shortens to `…`. An agent's pane shown alone, the only one in its tab or zoomed, no longer repeats the agent's name in its header; split, each pane still says its own.
- A zoomed tab with several panes shows them in the tab bar, a segment each, in Lists and Inbox alike: click one to zoom it instead, or `⧉` to see them all again. It used to show only a `Z` after the tab's name. With Inbox, the agent's own tab puts `⧉` beside the agent's name and shows only its panes that aren't agents; the other agents in it are reached by their cards.
- Undo in the sidebar footer no longer flashes Herdr's "This view could not be re-rendered" warning over the Inbox, and neither does switching themes with a file shown whole in Review.
- Settings of the layout's own: the sliders button in the sidebar's footer, or `cmd-shift-,`, opens them, laid out as Herdr's Settings. Changes apply at once and survive updates.
  - **After putting away**: Home, as before, or Next card: settling, snoozing, dragging or sweeping away the agent you're looking at opens the next card, and Home once none is left. If you removed `"home"` from `t3-inbox`'s props to get this, pick Next card instead: an update puts the prop back.
  - **Home shows**, a dropdown: Default, the page with its three buttons; Terminal, a shell in your home folder; or one of your own mods whose `mod.json` says `"home": true`.
- Home is one thing alone now, its page, its terminal or your mod: no pane header, nor the empty strip one leaves above a full-screen program, nothing to split or close, and with the sidebar shown it fills the height where the empty tab bar was. Home also holds no agent: start one in its terminal and that space becomes an ordinary one, named for its folder, where you are; going Home next makes a new Home. It used to take Home over, so going Home, Settle and Snooze all landed on it.
- A pane header's sub-agent menu drops the counts on top, as its button already says them. Each row's status moves from a dot on its program icon to the row's right end, marked as in Agents: a spinner while working, `!` when it needs you, a ring when idle. The time or `Needs you` before it, the indents and the details card on hover stay.

## 2026-11-09

- Settings → Look: Herdr T3's layout card shows what the layout is for. One card that needs you is lit, the rest sit folded in Working. The old picture was the whole window shrunk until it read as noise.

- Lists no longer follows Inbox's ways with attention:
  - `cmd-shift-s` does nothing in Lists. Settle belongs to Inbox, which has a Settled shelf to put agents on.
  - Closing the agent you're on in Lists, its whole tab or its last pane, goes back to the tab you were on before in that space, as closing any other tab does. It used to go to Home.
  - A snoozed agent's row spins while it works, as its tab does. It used to read idle. With the sidebar hidden in Lists, its toggle counts it as working too.
  - Moving to an agent of another space in Lists keeps Inbox's space filter. It used to clear it.
- Snooze: a failed turn, or new work you give the agent in view, ends its snooze even if Inbox hasn't shown since Herdr started. It used to stay snoozed, its done dot hidden until the snooze ran out.

- Inbox: with Working folded, its header sits as far from Snoozed's as Snoozed's from Settled's. It used to sit 5px further.

- Lists: Agents rows no longer show a remote machine icon between the title and controls. Hover a row to see the machine's name in its details.

- Program icons follow Herdr's official artwork throughout the layout, preserving each component's icon size and the artwork's original whitespace and colors.

- Inbox: remote machine marks no longer open a separate tooltip. Hover the card to see the machine's name in its details.

- Review bar: a commit or branch picked from the logo's menu loads in the Review pane. It used to wait 30 seconds and fail with a timeout, while a count's click worked.
- Review pane: fewer reads and less work while you review.
  - On a branch, commit or push/pull page, editing files in the worktree no longer reads the review again: only a commit, a checkout or a moved branch does. The uncommitted changes' page still follows every file you save.
  - Stepping between commits of the same diff no longer reads the whole diff once more for its commit list. Each refresh still does, so a new commit reaches the list.
  - A jin.review that cuts long lines and measures them itself spares the pane doing it again for each batch of diffs.
- Review: fixes and speed-ups from a second review of its code. Some need jin.review 0.3.4-fork.8.
  - Files with the same content, such as several identical `tsconfig.json`, each load their diff. All but the first could stay on `Loading…`. Retry after a read timed out asks for the missing diffs again.
  - A line dense with syntax colors shows to its end. Past 400 colored pieces the rest used to be dropped without a sign; it now keeps the foreground color.
  - A long line of Chinese or tabs scrolls sideways to its end. Its last part used to stay out of reach.
  - A file shown whole takes a new theme's colors.
  - A folded file's diff loads when you open it, not while you scroll past.
  - In a big group, a batch of diffs arriving, folding a file or ticking it reviewed redraws only the files it touched: in a group of 1,164 files, 2 ms where it took 39.
  - A diff or whole file is read in pages of at most 3,000 lines and 10,000 colored pieces, as well as 4 MB, so a file of short lines or dense colors loads in parts instead of stalling the pane. (fork.8)
  - A symlink shown whole shows the link, as Git stores it, not the file it points to. (fork.8)
  - A review just opened and analyzed is no longer dropped by the cache making room at the same moment. (fork.8)
  - Polling a running analysis starts one Git process fewer each time. (fork.8)
- Review bar: the review shortcut opens the uncommitted changes only when the bar counts some. A file staged and then changed back used to open an empty review instead of the branch.
- Review bar: a click on a count always reaches the open Review pane. With the clock set back, or right after switching commits in the pane, the pane could ignore it.
- Review bar: the logo's menu builds only the rows in view, and a click on the logo without a press (from the keyboard or an accessibility tool) opens the menu at the logo, not where the last press was.
- Review pane: a review whose group lists hundreds of files, such as a long branch's push, opens. It used to stop with `interrupted` nearly every time: before the file list beside the diffs knew its height it drew every row, and an interrupted view never learned it. Menus and lists that measure themselves now draw a screen's worth of rows until then.
- Pane headers: an agent with sub-agents shows how many (`3 agents ⌄`), or how many need you, in the blocked color. A click lists them all in a menu drawn as the layout's others (the sort and right-click menus): counts on top, each with its status as a dot on its icon and how long it's been working or what it waits on, nested ones indented. The open list follows sub-agents as they start and end, and closes once none are left. Picking one peeks it; hovering one shows the same details card as its row in Lists. Inbox had no way to reach a sub-agent before; Lists keeps its rows.
- Go to: a pane's `+n` counts only its sub-agents. It used to count the shells an agent ran commands in too.
- Lists: a shell an agent ran a command in (`hc run --bg`) is no longer listed or counted as its sub-agent. An agent that shell started still is, a level under the agent.
- Review pane: a big diff opens, with thousands of files or with very long lines such as a log or a minified file (each line shows its first 1000 characters). A big group's diffs load as you scroll to them. It used to stop with `interrupted`, or say the response exceeded the 8388608 byte limit. Needs jin.review 0.3.4-fork.6.
- Review pane: after switching to a big group, it could stay stuck on `cannot read property 'get' of undefined`, showing the last view that worked. It now draws the group again on the next change.
- Review pane: fixes for big reviews and for switching while it reads.
  - A file whose diff failed to load, or arrived while you ticked a file reviewed, loads again on Retry or once the mark is saved. It used to stay on `Loading…` until you opened another page.
  - A file shown whole just before it changed shows its new version. The old text used to come back under the new file's header.
  - A file too large to show has no whole-file button. It used to ask for more than a read can carry.
  - A diff or whole file too big for one read loads the rest as you scroll to its end, so a minified file of 85,000 lines reads to its last line. `The rest of this file is too large to show` is left only where the next part can't be loaded. A file that didn't fit in a read loads with the next one rather than stay on `Loading…`.
  - Scrolling through a big group, each batch of diffs reads only those diffs, not the whole review again. In a branch of 1,554 files a batch is a third the size and loads about seven times faster: 283 KB in 48 ms, from 834 KB in 335 ms.
  - The file list beside the diffs draws only the rows on screen, and each line's width is measured once, so a group of a thousand files scrolls and loads its diffs without stalling.
  - A file clicked while the diffs before it load lands at the top. It used to land on another file.
  - Moving the pane to another worktree and back leaves one watch on the first, not one more per visit, each reading the review again on every change.
  - A language or model picked in Settings stays picked when the settings read on opening arrives late, and the model search keeps what you type while the agents load. Both used to go back.
  - Another worktree, a read retried after a failure, or a finished analysis opens its list at the top. It used to keep the old list's scroll position.
  - A file whose path holds `:` keeps its sticky header, and counts as in view.
  - A range with no changes says `No changes in this range`, not `No files in this group`.
- Review bar: the logo's menu opens with Git's `log.showSignature` on. It used to fail. It also marks every commit not yet pushed with `↑`: with more than 200 commits to push, some used to read `On origin/…`.
- Review bar: switch space while a review is still opening and the new space's review stays as it was; move to another repository while the logo's menu is still loading and it doesn't open. The first review used to replace the new space's, and the old repository's menu opened over the new one.
- Review bar: with the window in the background, files changing no longer start Git, and the counts catch up within a second of coming back. A change in a repository you left no longer makes the bar read the one in view again.
- Review bar: the uncommitted count is the files the review lists. A file staged and then changed back no longer counts, and a moved file counts once. A click on `1 uncommitted` could open an empty review.
- Review pane: its controls take the layout's theme colors, as the sidebar and menus do.
  - Hovering lights a faint tint of the text color, as Home does; what's open, picked or in view is `selected`, and so is a menu's highlighted row. They used to be the same translucent grey in every theme.
  - Re-run and Analyze with AI are filled in `solid`, as the dialogs' main buttons. They used to be `accent` with white text.
  - The settings' Unified/Split and other choices sit on an `input` track, the picked one `selected`, as Custom snooze's. They used to be a grey track with a raised pill.
  - The files in view read as one block, rounded only at its ends, and so do test files next to each other. Each row used to be a block of its own.
  - An unticked box has an `input` border, as T3's, so it shows on a highlighted row. It used to vanish there in some themes.
- `cmd-w` and `cmd-shift-w` with a dialog or popup open close it, as in Herdr's own layout: Go to, New, the menus, Settings, the command palette, the Actions editor and the rest. They used to close the tab behind it, or ask to. Run `scripts/update.sh` to get the keys.
- Closing the agent's pane in a split, with other panes still in its tab, stays in that tab, on the pane Herdr picks. This holds when the agent's program ends by itself too.
- Two agents in one named tab each go by their own name, in the sidebar, the tabs and the pane headers. They used to both read the tab's name. A sub-agent beside its parent no longer takes the tab's name either.
- In Lists, a sub-agent with a pane of its own shows once, under its parent. It used to show twice: there and as a row of its own. Pinned, it still has its own row.
- Right-clicking a terminal that isn't in a tab, such as one in a window, no longer offers Split, Zoom or Close pane, which can't work there.
- The Inbox on its own: Clear's dialog is as big as its text, as Herdr 0.1.14's dialogs are. It used to be a fixed 400×170.
- A pane header leads with the agent's name. The terminal's address leaves the header for the pane's right-click menu, on the header or the terminal: `Copy address`, with the address beside it, copies it. A name that is only the program's, as `Pi` or `zsh`, no longer shows beside the program's icon. The address used to stand before the name.
- An Inbox card no longer says `1 sub-agent working`, as T3's sidebar says nothing of sub-agents: the card's status already takes theirs in. The branch on its third line is cut in the middle, so its start and end both show.

## 2026-11-08

- A new tab opens in the folder its space shows, its first terminal's, by `+`, `cmd-t`, a tab's menu and New alike. It used to open where the space was made, so a space whose agent had moved on to another folder showed one folder and opened tabs in another.
- In a pane header, the terminal's address and the name sit 6px apart and read as one label. The folder stays 12px after the name. They used to be spaced alike, 12px each.
- Review pane:
  - Its title names a branch against its upstream as the commits flow: `main → origin/main` to push, `origin/main → main` to pull. It used to read `To push: main` and `To pull: main`.
  - The Review bar's `↑` and `↓` counts name the same in their hover label: `Review main → origin/main`. It used to read `Review 2 commits to push`.
  - `Analyzing…` has no spinner of its own. The pane header's spinner already shows the run.
  - Its other spinners are in `working`, as everywhere else in the layout. They used to take the text color.
  - When the group tabs don't fit, they're cut off at the pane's edge as they scroll. They used to be cut off 16px in from the edge, mid-tab, with an empty strip beyond.
- The top of the sidebar, as T3's:
  - Inbox's Search row and Lists' Spaces heading line up with the pane headers on the right. They used to sit 8px lower.
  - The first card sits 8px under Search. It used to sit 10px lower.
  - Icons are T3's sizes: 16px in the buttons at the top, the brand bar's included, which used to be 14px; 14px in a machine's +; 12px for the fold arrows.
  - The fold arrows and a machine's + stand under the buttons above them, in two columns. They used to sit a few pixels off.
  - The three rows of buttons at the top are evenly spaced.
- Moving the pointer from one row to the next swaps the details card at once. The old card used to fade out under the new one, which flickered.
- Herdr's logo and name sit at the top left of the sidebar, past the window buttons, where Herdr's own layout has them. Click them to go Home. They light up on hover and while you're there, with no background behind them. The house button is gone.
- On macOS the window buttons sit on the brand bar's middle line, 1pt higher than before.
- They stay on that line at any zoom. When the zoom changes, the layout updates the button position in your installed `herdr-t3` layout. A copy saved under another name is left alone.
- Popup lists that scroll, such as New and Go to, stay still when the pointer moves over them. They used to scroll a half-hidden row into view under the pointer. The arrow keys still scroll to the highlighted row.
- The README is shorter: what this is, how to install it and how to start. Features, keys, updating and known limits are in [the guide](docs/user/guide.md). The extras have [their own page](docs/user/extras.md).
- Inbox:
  - Undo after a Settle puts the agent back where it was in Active. This holds however you settled it and in whichever window you press Undo.
  - Undo takes effect at once. It used to take up to a second.
  - `cmd-shift-s` on a settled agent puts it on top of Active, as the undo arrow and a drag out of Settled do.
  - Settling a pinned card unpins it at once. If the Settle fails, the pin goes back to its place.
  - On a slow remote machine, a Settle stays settled. An older write arriving late no longer undoes it.
  - A window in the background no longer clears a snooze that's due. `Woke` is still there when you come back.
  - Clear asks `Close 2 terminals?`, as closing a tab does.
  - The Settle button's label shows `cmd-shift-s` only on the card in view, the one the key acts on. Once that card is settled, its undo arrow shows the key too.
  - The undo arrow's label reads `Un-settle`, as the drag badge does.
- Lists:
  - Unpinning with the pin button shows `Unpinned, Undo`, as in Inbox. Undo puts the pin back in its place.
  - Clicking the sort button again closes its menu, as other popup buttons do.
  - Spaces no longer scans untracked files for git info, which saves a lot of disk work in a big repo.
- While you drag a space or a tab, Esc puts it back, as in Inbox.
- Sometimes Herdr shows a tab you didn't pick, such as when a program ends by itself. The layout then gives back the unread done or `Woke` this cleared. If giving it back fails, one notice says so and it keeps trying. It used to fail silently.
- Menus and keyboard:
  - Right-click menus light one row at a time. Enter runs the lit row, never the first by default.
  - Right-click menus take Home, End and typing a row's first letters.
  - The Actions menu opens with nothing lit, so Enter right after opening runs nothing.
  - In right-click menus and the Actions menu, moving the pointer off a row clears its light.
  - Tab reaches the Review bar's counts and logo.
  - Tab reaches the footer buttons of New (New space, `← Spaces`) and Go to (New tab). New space's machine step no longer needs a mouse.
  - New's number hints follow the platform: `⌘1` on macOS, `Super+1` elsewhere.
- Review:
  - Changing the language, agent or model in its settings saves only that setting. It no longer undoes a change made in another Review pane or a moment before.
  - Marking a file reviewed and quickly unmarking it keeps the last press.
- `scripts/update.sh` no longer copies the mods' test files into the app folder. It removes the ones an older update left there.

## 2026-11-07

- Another window on the same core now finds your Home instead of making a second one and listing the first as a project. Home keeps looking like Home; a space of yours called Home is never taken for it.
- `scripts/update.sh` updates an install with one command: it overwrites the layout and mods, merges `keys.json` and says which keys it replaced, and keeps the focus ring color, the theme and the Review and theme-export blocks. The Update section of the README says only that now; the old manual steps are gone.
- Closing the agent in view when it's its space's only tab now goes straight to Home. It used to show another space's tab first for a moment, which could cost that agent its unread done.
- A Settle or Snooze the core refuses no longer leaves `Settled, Undo` up for something that didn't happen, and an Undo the core refuses keeps its notice, so it can be pressed again.
- A Review pane's popup closed with Escape opens again at once from its button; it used to ignore a click for a moment.
- A machine's heading in Spaces no longer stays lit when Herdr drops the pointer's leave.

## 2026-11-06

- Radii, spacing, sizes and type across the layout now follow T3 Code, one value per use.
  - **Popups**: menus are 28px rows with radius 4 and 14px text. New, Go to, the Actions editor, Custom snooze and close confirmations are drawn as T3's dialogs and command palette, radius 16, with its footer, keycaps and × button.
  - **Sidebar**: buttons are T3's 28px; cards, rows and shelves take its gaps; Inbox's top row is 48px and Spaces' heading lines up with it; the footer is 44px.
  - **Work area**: `+` and pane buttons are 24px at radius 8; Home's keycaps are T3's; the tab bar's controls group as T3's.
  - **Review**: the bar's controls, the pane's toolbar, its commit list, settings and file tree take the same values. Opening a settings page no longer breaks the pane, and Collapse test files has its icon.
  - **Menus hang as T3's**: Snooze lines up with the clock's right edge when it fits, else flips to its left edge and out past the sidebar; the sort menu opens under its button with right edges together. Close confirmations and Delete are red, and field labels take the text color.
  - **Updating**: copy `mods/t3-*` and `layouts/herdr-t3.*`, and with Review the extras, deleting what's gone (`rsync -a --delete`). Standalone `t3-actions` also holds the close confirmation now.
- The Inbox space filter's menu now measures as T3's and the layout's other popups: radius 8 and inset 4, a shadow, flush 32px rows that used to sit 34 apart, and a shorter search field. Its search text starts 20px from the icon, as T3's, so 4px before the names, and stays inside the button's left edge.
- Switching to a pane hidden behind a zoom now shows it: the zoom moves to that pane and the panes beside it stay hidden. It used to light the card while the screen stayed on the zoomed pane and the keyboard went dead, and the zoomed agent lost its unread done. A toast or an outside `agent.focus` still corrects a frame late, and the done comes back.
- Lists and Inbox now keep one set of rules, and differ only in how they organize: by project, or by attention.
  - **Closing and coming back, in Lists too**: closing the agent in view lands on Home, closing any other tab goes back to the tab you were on, and going back to a space shows the tab you left there.
  - **`cmd-]` and `cmd-[`** walk top-level agents in the sidebar's order and stop at either end, where in Lists they used to wrap. Inbox walks the rows it draws; Lists walks folded groups too.
  - **Settle holds everywhere**: `cmd-shift-s` works in Lists and with the sidebar hidden, and lands on Home. A settled or snoozed agent shows no done dot in Lists, the tabs, pane headers or Go to; in Lists its row stays in place, idle.
  - **A hidden sidebar keeps its mode**: the keys go on working by that mode's rows, which keep up while hidden, and `Settled, Undo` shows in the tab bar for 5s.
- A Review belongs to the space, as several agents share its worktree.
  - **One per space**: the bar brings up the open one, in another tab too, instead of opening another. `Open in` picks where a new one goes. From a version with a pane per tab, close the extras: the bar brings up the one in the current tab first. Each has an Inbox card, in a pane too, and it lights while the focus is on it.
  - **Settling a review goes back**: closing or settling the one in view returns to where you opened it from, not Home, as you'll likely have something to say to the agent.
  - **The bar counts and opens**: `3 uncommitted │ 5 ahead of main │ ↑2 │ ↓1 │ logo`. The logo stays put as counts come and go, the counts have no color (color means an agent's status here) and a narrow bar tells them apart by icon. The logo's menu only picks what to review.
  - **The pane switches**: `‹ Commit 2 of 5 ›` and the list of this diff's commits are in its own toolbar now.
  - **Analyze automatically means a count's click**: picking from a menu or switching commits no longer starts a paid run.
- Closing a tab no longer costs the agent beside it its unread done. When a program ends, a space closes or Send back is used, Herdr shows the tab next door for a moment, and that used to mark it read; now it's unread again once you're past it, and a woken snooze it cleared comes back. The right-click menus' Close (a tab's, a pane's) asks first and leaves first, as × does, through a copy of Herdr's menu (`t3-menu`).
- Keyboard mode no longer gets stuck: closing the part that held it, or quitting in it with Inbox docked alone, used to leave clicks on cards and rows taking the keyboard from the terminal. A menu left open as the Inbox hid no longer holds it either.
- Clicking the button that opened a popup now closes it, instead of closing and opening it again: Actions ▾; Inbox's Search, New tab and New space; Spaces' New tab and New space; Home's Go to and New tab.
- The Review pane's settings and fold menu work by keyboard, as the other popups do. The Model page opens ready to type and Enter picks the row lit; hovering moves the highlight; Default and a custom model are rows ↑/↓ reach. The Language and Agent pages and the fold menu take ↑/↓, Home, End, typing, Enter and Space. While the fold menu or the analysis status is up, `j`, `k`, `r`, `f`, `c` and `s` no longer act on the diff under it.
- Custom snooze's calendar takes the arrow keys. Enter on a day or month button in it used to just close it; now it does what a click does, and the calendar opens on the date chosen.
- An Agents group's chevron and a Review group's category icon no longer stay lit when the pointer's leave is lost.
- Hovering works while Herdr isn't the active window: a card's controls, labels and details cards stay up instead of flashing and going.
- State that went stale or disagreed, fixed across the layout:
  - **With the sidebar hidden**: a settled agent with new work counts on the toggle, its done dot shows, and `cmd-shift-b` and `cmd-shift-s` work or stay quiet instead of reporting an error (change them in yours: see Update). Agents that ended while Inbox or Lists wasn't showing keep their real order and times.
  - **Inbox**: dragging a pinned, snoozed agent out wakes it and keeps its pin; Undo no longer drops a pin made since; a quick Undo doesn't flash; a drag ends even if its leave never comes, and follows the pointer at any zoom.
  - **Lists**: `cd` in a worktree no longer reorders your spaces or changes `ctrl-N`. Machines connected another way come back. Temporary machines show their real state, and a machine's state updates at once. A row dragged out of the window goes back. Fewer `git status` runs, and one hung machine no longer holds up the others.
  - **Tabs and Home**: going back to a space by key shows the tab you were on, not Herdr's neighbour. Go to's Back works across tabs. Cancelling a close at Home leaves it as it was, and a second Home isn't created at startup. A tab that changes during a drag no longer selects or moves the wrong one.
  - **Keyboard**: closing the pane you're on ends keyboard mode, and first showing Lists or Inbox no longer ends it.
  - **Review**: Retry no longer wedges the pane. Closing a review pane clears the bar's counts and steps. Turning off automatic analysis applies to every pane at once, so another pane won't start a paid run. A dead daemon shows a failure instead of spinning, and a run finishing in the background keeps its mark until you're back.
- Every popup's list now moves the same way. ↑/↓ keep the highlight in view in the Inbox space filter, the Actions menu and the Review pane's model list, where it used to run off the bottom; hovering a row in New and Go to now lights it, and the wheel takes the highlight along, as the other menus do. ↑ with nothing lit in the sort menu now goes to the last row.
- Home's default page is three buttons now: Next agent, Go to and New tab, with their keys. New tab replaces New space, which started a space in your home folder from there. Next agent dims when it has nowhere to go.
- `cmd-]` and `cmd-[` work with the sidebar hidden, going by Herdr's order as Lists does. They're `t3-tabs.next` and `.prev` now: change them in your keys (see Update).
- The Inbox space filter's menu opens from the filter button's left edge, as T3's does; its search text used to stick out past the button.
- With Inbox showing, the tab bar no longer competes with the sidebar: it holds the agent in view, its sub-agents and the tabs with no agent (the last agent you looked at stays while you're in one of those), with no status marks. `cmd-1…9`, the next and previous tab keys and the wheel go by what's shown (add the new keys to yours: see Update), and closing the agent in view lands on Home. Closing a tab with no agent goes back to the tab you were on, not the one to its right, and an agent beside it keeps its unread done. Lists is unchanged.
- Settling or snoozing the agent in view now lands on Home, one quiet place with only the keys for what's next, instead of pulling you to the next card. `cmd-]` opens the top card from there, and Undo brings the agent back. `cmd-shift-h` or the new house button goes there anytime. It takes no number among your spaces (add the new keys to yours: see Update), and you can split any mod or program into it.
- The agents list no longer lights the first agent while a mod pane with no agent beside it has focus.
- Spaces and Agents now move as Inbox does. Folding, sorting, new and closed spaces and ended agents slide and fade over 150ms, where most used to jump.
- Dragging a space lifts it and the list opens where it will land, instead of drawing a line; a checkout brings its open worktrees.
- Rows in Lists and Inbox show a press and fold arrows in Lists cross-fade.
- Hover labels and details cards no longer get stuck on screen, and don't open while the window isn't active.
- Moving into a card's snooze menu no longer makes Settle vanish and the clock and menu jump: the card stays as hovered while its menu is open.
- Moving between a row's controls no longer flashes its details card: it comes back once the pointer leaves the controls, and shows as before on the rest of the row.
- Hover labels and details cards slide 4px as they fade, in and out, and no longer vanish on the spot: leaving a label, reaching a control in a row or moving to the next row all fade.

- New, Go to and the Actions editor show their contents as soon as they open; their fade left them blank for a moment.
- A sub-agent's row shows its own details card; its parent's used to stay up over it.
- Closing a checkout no longer scatters its worktrees. Two or more with the checkout not open fold under a dim row for their repo: a click opens the checkout, which takes its place, and the arrow folds. The fold is kept by repo, and a closed group still shows the worktree you're on.
- Lists is drawn and behaves as T3's sidebar, keeping Herdr's Spaces and Agents. Agent rows are 36px and recede until they matter (a working one at 70%), the time and pin cross-fade, and hovering shows the details card. Grouped by space, a group is T3's project folder: the space's mark and name, a count and status dot only while closed, the space's menu on right-click. A closed group still shows the row you're on, and a folded sub-agent in view lights its parent. Rows slide when they reorder. Spaces' rows are 32px. Shelves and machine rows are 32px, and the sort menu fades in with nothing lit until a key or the pointer arrives.
- A tab's hover card stays out of the way: it goes when the pointer reaches `×`, and a name the tab shows whole, with no status to tell, has none. `×` has its own `Close tab` label after 500ms.
- `t3-theme-export` no longer loses a color change that arrives during a write, and exports `{ name, colors }`, dropping `light`, which nothing read. Update `pi-herdr-theme` with it.

## 2026-11-05

### Drawn to T3's numbers

- Lucide icons draw 1.75px strokes, as T3's CSS thins Lucide's 2px. Each mod keeps its own copies, the ones Herdr ships included; only the spinner, not Lucide's, is the shipped one.
- Inbox is as dense as T3's sidebar: settled and snoozed rows and Show more are 36px, shelf headers 32px with a regular-weight count, cards 6px in and rounded 6.
- The undo notice sits in the sidebar footer, as T3's, so it covers nothing: `Settled,` (or `Settled 2,`) and `Undo`; short of room the summary is cut, never `Undo`. Docked alone, with no footer, Inbox still shows it over the first shelf.
- Custom snooze takes its amount in a number field with − and +, and its unit from a select, as T3's dialog.
- The snooze menu, New, Go to and the Actions editor fade in. T3's also scale up from 98%, which Herdr can't animate.
- Search in Inbox's top row is sized as T3's search field: 32px, a 16px icon.
- New and Go to pad their search field and footer as T3's palette.
- The Actions editor is T3's 512px dialog, as tall as its fields; Actions menu rows are 28px with a 24px edit button.
- Closing asks in T3's words: `Close terminal "<name>"?` and "This stops the running process and clears its history.", or `Close 2 terminals?` for a tab running several.
- A tab drags only once the pointer has moved 6px, as T3's; short of that a press selects the tab pressed.
- Keyboard focus, as T3's focus-visible: `pane.go` onto Inbox, Spaces or Agents starts a keyboard mode in which Tab walks the sidebar's, tab bar's and pane headers' controls with a 2px inset ring, a row's hover-only controls show while the keyboard is on it, and Enter or Space acts. Menus take Home and End, and those without a search field T3's typeahead. With the mouse nothing changes: a click still leaves the keyboard with the terminal. `pane.go` left at the edge now lands in the sidebar.
- Updating: copy the `mods/t3-*` folders and, with Review, `extras/mods/review` and `extras/mods/pulls-review` over the installed ones.

### One icon set: Lucide

- Every icon in the layout and the Review extra is Lucide's, as T3 Code's and shadcn/ui's, on one grid. Search, the machine marks, the sidebar toggle, the pane header's split, zoom and close, and Review's Phosphor icons (its category icons too) change; programs' icons, Review's file icons, the Windows window buttons and the spinner stay.
- Updating: copy the `mods/t3-*` folders and, with Review, `extras/mods/review` and `extras/mods/pulls-review` over the installed ones; the old icons left behind (`review/ph/`, `t3-pane/split-*.svg`) can go.

### Lined up

- Buttons inside sidebar rows and cards light up on hover without a ground, as T3's: Inbox's clock, Settle, undo and Wake, and in Lists a machine's `+`, the worktree and sub-agent folds and the pin; an open snooze menu lights the clock the same way. Bars, headings and a tab's `×` keep theirs, as T3's.
- Group headers are one kind, drawn as T3's: the agents list's groups now look like Inbox's shelves and Spaces' machines, a dim 12px label with the count and a chevron at the far edge (down when open, right when folded), the chevron in the status column and lit while the row is hovered. Group labels no longer take their status's color.
- A pane header's icon and first word stand under the first tab's, and over a terminal's text.
- The tab bar's `+`, a pane's last button and its state mark share one column, 10px from the window's edge as the brand bar's buttons are. `+` is 26px, as the recipe said.
- In Lists, a checkout's fold arrow joins the column of the heading's last button and the state marks; fold arrows are all 12px; `New space here` lays out as a space's row.
- Updating: copy `mods/t3-pane`, `mods/t3-tabs`, `mods/t3-spaces`, `mods/t3-agents` and `layouts/herdr-t3.json`.

### New: one rule for where a space goes

- The sidebar's New space asks which machine once there is more than one, in Inbox and in Lists, as the New menu's already did. `cmd-n` still doesn't ask and uses the current space's machine; a machine header's `+` uses that machine.
- The Spaces heading has the same two buttons as Inbox's top row: New space (`folder-plus`, was `+`) and New tab, which picks a space.
- Updating: copy `mods/t3-spaces`, `mods/t3-inbox`, `mods/t3-new-menu` and `layouts/herdr-t3.json`.

### Go to: programs, and back

- `cmd-p` and Inbox's Search open the layout's own Go to (`t3-picker`, from Herdr's picker), drawn as the New menu: T3's command palette, two-line rows with the space's mark, the program and the status mark, and key hints at the foot. Every pane has a row, named and marked as its pane header and tab are, rather than a row a tab under Herdr's own tab name: type `lazygit` and Enter lands on its pane, beside an agent or not, from any space. A tab's name counts only if you gave it. ctrl+d closes that pane, asking first while a program runs.
- Its first row goes back to the pane you left with your last jump from it, and it opens there, so `cmd-p`, Enter goes back and forth.
- A terminal no longer keeps an old Pi session's name after Pi exits: lazygit started where Pi was reads as lazygit in its tab and pane header.
- Updating: copy `mods/t3-picker` too and add `"cmd-p": "mod.open:t3-picker"` to your `layout:herdr-t3` keys.

### Inbox: finding a review again

- A review in a tab of its own has a card, as an agent: on Working while it analyzes, back on top of Active when that ends. Click it to get back from any space; `cmd-]` and `cmd-[` walk it too. Settling it closes it, since your marks and analysis are kept: reopen it from the Review bar.
- A review split off an agent lights that agent's card while it has the focus, and the keys go on from there.
- The Review bar's menu has two pages, Commits and Branches, switched by a click or Tab, so the two never mix. A branch's row shows its last commit, how far it is ahead of the default branch and how old; hovered, a card as a commit's adds its author, how it stands against its upstream, and the worktree it's checked out in.
- A review whose analysis was running when Herdr quit no longer spins until you open it: the Review bar drops that state when it starts, and a run still going says so again within seconds.

### Actions and Review, as mods of their own

- Actions moved out of `t3-tabs` to a mod of their own, `mods/t3-actions`, shipped with the layout and also [published alone](https://github.com/JinJieBeWater/herdr-t3-actions) for other layouts. It is one of the `mods/t3-*` you overwrite when updating; your actions are kept.
- The standalone Inbox repo is now [herdr-t3-inbox](https://github.com/JinJieBeWater/herdr-t3-inbox), named for the mod it holds; the old herdr-t3-focus address redirects there. The mod is still `t3-inbox`, so nothing moves.
- The pulls.review extra is now a Review bar (`extras/mods/pulls-review`) and a review pane (`extras/mods/review`), for [the pulls.review fork](https://github.com/JinJieBeWater/pulls.review/tree/multi-repo)'s `jin.review`; also [published alone](https://github.com/JinJieBeWater/herdr-pulls-review). Still optional: see the README's Extras.

### Visual

- Hover labels open above their controls, as T3's, so one on a card leaves its title readable. What has no room up there (the brand bar, the tab bar with Actions and the Review bar, the Inbox filter) still opens below.
- Tabs are T3's panel tabs: 24px, as wide as their whole names while the room allows. Short of room the longest give way first, the active one to 240px and the rest to 144px, then the strip scrolls and keeps the active tab in view. A short name's tab is 96px at least, so `Pi` isn't a sliver.
- The sidebar footer is a row of icon buttons, as T3's.
- A new install shows the Inbox first.
- A tab keeps its icon on hover: `×` now sits at the tab's end, over the status mark, and the hover label adds the status word. Unlike T3's, where the icon turns to `×`. Every tab now keeps room for that slot, so hovering doesn't change its width.
- An empty Active stays blank, as T3's: `Nothing needs you.` is gone. Only a list with nothing in it says so, centered, and a filter that leaves nothing names its space.
- The panes sit on `chrome`, the same as the tab bar: in a theme whose `canvas` differs, a 2px strip no longer shows above them. Herdr T3's own theme looks the same.

### Interaction

- A tab's icon turns to × on hover, and hovering a tab shows its whole name in a quiet hover label, with an Inbox row's timing.
- A work column under 1024px folds Actions and the Review bar to icons and counts.
- A mod pane can give its tab and pane header a title, an icon and a status; the review pane shows its analysis that way.
- `cmd-]` / `cmd-[` walk the Inbox as T3 does: the rows it shows, in its order, stopping at either end; a folded shelf only its row in view. Lists keep Herdr's `agent.next`. After updating, add `"cmd-]": "t3-chrome.next"` and `"cmd-[": "t3-chrome.prev"` to your `layout:herdr-t3` section in `keys.json`.
- A sub-agent in view with no row of its own lights its parent's card, and Settle acts on it.
- An agent you bring into view that the space filter hides widens the filter to all spaces.
- Closing a tab or pane asks first when a program is running in it; an empty shell closes at once. This covers the ×s and `cmd-w` / `cmd-shift-w`. After updating, add the `cmd-w`, `ctrl-alt-shift-x`, `cmd-shift-w` and `ctrl-alt-x` lines from the repo's `keys.json` to your `layout:herdr-t3` section. Agents and the right-click menu close as before.
- **Snooze**, as T3's: the clock on a hovered card opens a menu (In 1 hour, In 3 hours, This evening, Tomorrow, Next week, Custom…). The agent waits on a Snoozed shelf and wakes where it was, marked `Woke`; it shows early if it needs you, and Undo, Wake or a drag out of the shelf bring it back at once.
- A pinned card offers Settle too, as T3's: settling drops the pin, and Undo puts it back in its place.

### Fixes

- Folding or unfolding a shelf slides its header with the rows, so cards no longer pass over it.
- The undo notice's Undo is medium and underlines on hover, as T3's.
- A long name in a pane header takes the header's room instead of stopping at 260px.

## 2026-11-04

Lots of fixes and visual polish, closer to T3 Code.

### Remote machines

- **Add machine**: a server icon at the end of the sidebar footer's Settings row, in Lists and Inbox.
- **Connect**: a rebuilt machine offers Connect, which pairs it again under the same name. A failed pairing stays listed and says why.
- A machine header's `+` and New space there make the space on that machine, this computer included.
- Inbox cards from another machine carry a server mark that names the machine on hover, as T3 does.
- The New menu marks remote spaces, and New space asks which machine.
- A space's icon is found on its own machine.

### Visual

- Spaces show their repo's favicon, else a monogram in one of T3's 18 colors on a light wash of it, instead of a white initial on a solid tile. A CJK name shows its first character.
- Inbox titles are bright when the agent needs you, is done or is in view, and dim otherwise.
- A card's program icon and machine mark end its third line, so the title keeps its own.
- Settled rows lead with their project's mark.
- Hovered buttons brighten their icon along with their text.
- Pane buttons no longer shift the pane header.

### Interaction

- Every icon and control shows a T3-style hover label with its key and a hint, opening upward near the window's bottom.
- Hovering an Inbox row fades its details in beside it and cross-fades its time with its button.
- Inbox rows slide to their new place, new ones fade in and gone ones fade out; a drop slides from where you let go.
- Settle and Unpin leave an undo notice for 5 seconds.
- The New menu works as T3's palette: spaces only, the list follows the highlight, New space and key hints in a footer.
- Menus, dialogs and drags behave alike: arrow keys in every menu, Clear asks through Herdr's confirm dialog, a dragged tab fades, and a drag ends when the pointer leaves.

### Fixes

- The space order and `ctrl-N` follow the nested rows, so worktrees under their checkout keep in step with the keys (from Herdr's own spaces mod).
- Clear no longer stays lit after its confirm dialog.
- pulls.review extra: no more Opening… popup.

### Removed

- The agent view. After updating, delete `"cmd-shift-a": "t3-tabs.view"` from `keys.json`.
