# 更新日志

[English](CHANGELOG.md) · 中文

## 2026-12-11

- **Sessions 的 Inspector 收成一屏**：删掉 EST. COST，Cache 和 Latency 并成 Context 卡底下一行小字，Workspace 只留 Host、Git、CWD。Context 合成一张卡：已用比例和剩余轮数同一行，一根单色灰阶的堆叠条（System / Tools / Messages / Results，未用窗口就是轨道）、图例，以及只显示真实存在的数字——不再显示 tools/轮。agent 名和 Turn 也去掉了方框。
- **Changes 的颜色更少**：修改文件和 UNSTAGED 徽章改为中性色；新增和已暂存保持 sage，删除保持红。

## 2026-12-10

- **Sessions 和 Git 读起来更安静**：Sessions 的历史会话行重新是一张卡片，而不是三层嵌套的小盒子——agent 名、**恢复** 和 WSL 徽章去掉边框与底色，9–10px 的标签抬到 10–10.5px，行内边距加 1px。Inspector 里四个统计标题（CONTEXT、CACHE HIT、EST. COST、LATENCY & LOOP）由 9.5px 加粗改为 10.5px 中等。**Git** 的 commit 行从 44px 增高到 48px，两行之间加宽间距，日志列表行距改为 2，`↑ local` / `merge` 徽章用 10px。
- **Windows 安装器保留你的主题**：`scripts/install-windows.ps1` 现在和 `scripts/update.sh` 一样，安装时保留已装 layout 的 `theme` 选择，不再重置成 layout 的默认主题。
- **`omarchy` 暗色夜里更省眼**：蓝色链接和路径在卡片上的对比度从 3.1:1 提到 5.8:1，`dim` 从 4.5:1 提到 5.6:1，边框从 1.30 提到 1.48，chrome 和弹层各自离开所在表面（1.03），悬停底色可见（卡片上 1.07），前景从 13.3:1 柔化到 11.9:1。
- **Lists 的 Agents 行去掉左侧竖条**：行左缘那条 2px 状态条不再画；行尾的状态标记本来就在说同一件事。
- **Spaces 行去掉左侧竖条**：选中的 space 不再在左缘画 accent 条；选中行本身已经有底色。
- **Changes 的 diff 更容易分辨**：增删行底色在暗色下用 17%（浅色用 9%，再深会让金色类型字跌破 AA），左缘改成 3px 的亮 ANSI 绿/红，词级强调也保持 token 在 AA。
- **Changes 的代码一眼能看清**：diff 代码从 11.5px/20 行高改为 12.5px/22 行高；暗色主题的语法色改用调色板的亮色一半（关键字、字符串、数字），不再和普通文字一样灰。

## 2026-12-05

- **Windows 原生 WSL**：Files 文件树和预览、终端路径直达、项目图标、Sessions 和 Antigravity 标题使用 **This computer** 选中的发行版。Files 可复制 Windows 路径、用 Windows 默认应用打开或在资源管理器定位。开发端口显示该发行版监听的端口，并在 Windows 浏览器打开。Changes 区分仅大小写不同的 Linux worktree 路径。

## 2026-11-30

- **Files** 在 WSL 机器上（机器名带 `wsl`）：文件或目录右键菜单、二进制文件卡片新增 **Copy Windows path**，**Reveal in File Explorer** 与 **Open in default app** 也可用。三者都向该机器自己的 `wslpath -w` 查询（它知道发行版），得到 `\\wsl.localhost\<发行版>\home\...`，可直接在 Windows 打开；其他远程机器会明确提示无法转换，而不是复制一个错误路径。WSL 文件在工具栏也会出现 Open in default app。

## 2026-11-27

- 新增两套面向反光办公显示器的哑光抗反光浅色主题（`extras/themes/matte-paper.json` 暖纸底配深苔绿强调色 `#355939`，以及适配冷白办公灯光的 `extras/themes/matte-mist.json` 冷雾灰底配深钢蓝强调色 `#1e5288`）、浅色主题自适应 Catppuccin 文件与文件夹图标集（`shared/icons/cat-light/`、`shared/file-icons.js`、`shared/file-tree.js`、`mods/t3-files/main.js`），以及加粗加长弧段的高可见度 `working.svg` 运行转圈图标（`t3-inbox` / `t3-agents` / `t3-spaces`）：压低纯白眩光的同时保持干净的层级与边框对比、锐利深炭灰线框图标、醒目钴蓝 `working`（`#1455d1`）、约 14.6:1 深墨正文与清晰终端选区，且 `Files` / `Review` 文件图标在浅色主题下自动切换为深色高对比版本。

- 新增 **Antigravity 真实会话标题自动解析**（`mods/t3-tabs/resolve-agy-titles.cjs`、`shared/name.js`、`shared/store.js`）：针对 `agy` 不发 OSC 终端标题的问题，仅在存在存活本机 Antigravity 终端时按需只读查询 `~/.gemini/antigravity-cli/conversation_summaries.db`（无 SQLite 时回退 `history.jsonl`），将真实会话标题写入 `t3.agentTitles` 统一呈现于 Inbox、Lists、标签栏、窗格头与 Go to；同时在 `shared/name.js` 与 `mods/t3-inbox/row-view.js` 中为 `pi` 与 `omp` 统一去除重复前导 `π ` / `π > `。
- 借鉴 Orca 重构 **Inbox 卡片与 Settled/Snoozed 窄行**（`mods/t3-inbox/row-view.js`），保留清晰三行层次：静止无框圆角 8（仅当前查看或 `Needs you` 时亮出底色与细边），左侧统一 14px 垂直槽对齐状态轨（转圈／绿点／琥珀点／红点／淡灰点）→ 程序图标 → 分支图标；第一行由任务标题领衔（自动去除 Pi 重复前导 `π ` / `π > `）配右侧无框轻量状态／时长文字；第二行展示程序图标 + 实时 `pane.cwd` 目录名取代 `wsl2` 等通用 space 名；远程机器标记留在分支行末（无分支时落第二行末，不挤第一行标题）；Settled/Snoozed 窄行同步程序图标与目录悬停提示。
- 新增 **终端文件路径直达处理器**（`mods/t3-links`，通过 `layouts/herdr-t3.json` 的 `link_handlers` 挂载）：在本地或远程终端中 Cmd/Ctrl-Click 文件路径（支持 `path:42`、`path:42:7`、`path(42,7)`、`path:5-12`、`path#L42`）时直接打开右侧 Space 面板的 `Files` 页并高亮定位到目标行；压缩包、PDF、目录、不存在的文件及 space 根目录之外的路径自动回退给 Herdr 默认打开器。
- 升级 **Files**（`mods/t3-files`）支持 **`:line[:col]` 行号定位** 与 **只读 ripgrep 全文内容搜索**：
  - 支持在搜索框输入 `file.js:42` 或 `:42`（以及来自 `t3-links` / `t3-files.open:path:line` 的打开请求）直接跳转并选中目标行（请求具体行号时 Markdown/SVG/HTML 自动切到代码视图），并在工具栏元信息中标注 `L<n>`。
  - 搜索栏新增 `Files | Text` 切换及区分大小写（`Aa`）、正则（`.*`）开关，基于防抖只读 `rg --json` 检索本地及远程项目内容，准确高亮中英文匹配片段，点击或回车直达匹配位置，并支持一键 `@path:L<line>` 递交给当前 Agent。
  - 新增 `t3.filesOpen` 跨 mod 打开通道（`shared/store.js`、`mods/better-search/main.js`），即使 `t3-files` 尚未首次挂载也能可靠打开并定位文件。
- 新增 **跨 Space 全局后退 / 前进历史导航**（`mods/t3-tabs`）：内存中记录最近 100 步 `(space, tab, pane)` 访问轨迹（自动跳过 Home 与已关闭标签、同标签内切分屏仅更新目标窗格，在 Home 按后退可直达离开前的最后一个工作标签），支持 `t3-tabs.back` / `t3-tabs.forward`（快捷键 `cmd-ctrl-left/right`、`ctrl-alt-left/right`、命令面板，以及全局 `Alt + 鼠标侧键`）。
- 优化 **布局视觉反馈**（`layouts/herdr-t3.json`）：为分隔线启用 `divider.hover: "accent"` 悬停高亮，并为 `main` 非聚焦分屏增加轻度 `veil: 0.18` 柔化以突出当前焦点。
- 修复 `scripts/check-windows.ps1` 在 Windows PowerShell 5.1 下调用 `herdr-app check` 误判退出码的问题。

## 2026-11-25

- 修复 **Git**（`mods/t3-changes`）在关闭自动换行时 Diff 内容区完全空白的问题（将行号与 Hunk 的 `@` 递交点击从 `v_virtual_list` 行渲染回调迁移至列表级 `on_item_click` + 点击横坐标判定，并将 Hunk 的 `@L<n>` 徽标紧贴 `@@` 头部以便长行时始终可见）；同时将**自动换行**（`diff.wrap`）升级为支持中文宽字符与实测等宽字体的虚拟化按列折行（`wrapRowLines`），消除长注释/长表达式右侧截断与 600 行上限。

## 2026-11-24

- 彻底移除 **Favorites（收藏夹）**（`mods/t3-favorites`）及其 Space 面板页签、布局块、设置开关、`keys.json` 快捷键、Files 目录右键「Add to favorites」菜单项（`shared/file-menu.js`）与 Windows 安装脚本遗留清理。
- 将右侧面板 **Changes**（`mods/t3-changes`）重构为 **只读 Git 雷达 + 一键 Agent 交接** 视图（界面零破坏性 Git 写操作，需要操作时通过 `@` 交由当前 Agent 处理）：
  - 顶部 40px 仓库态势栏：展示当前分支或游离 `HEAD`、上游 `↑ahead` / `↓behind` / `synced` / `gone` / `local` 状态、合并冲突计数（点击一键交 Agent 解冲突）、总体增删行统计，以及纯只读的 **Fetch**（`git fetch --prune`）与刷新按钮。
  - **Changes 视图**：严格区分 **Staged（`--cached`）与 Unstaged** 的 Diff 内容，新增可拖拽上下分栏（`changes.split`）、扁平/压缩目录树切换（`list.mode`）、长行自动换行开关（`diff.wrap`）、单文件历史跳转、一键 `@` 递交 Agent、复制路径与 `j/k` / `↑/↓` 快捷翻看。
  - **Log 提交历史视图**：通过 `@{u}..HEAD` 标出尚未推送的 `↑ local` 提交，支持回车执行全库后端检索（支持 `path:`、`author:`、关键词与 SHA）、`Current branch` / `All branches` 切换（`log.scope`）、可拖拽上下分栏（`log.split`）、提交详情与改动文件检视、复制 SHA 以及一键 `@` 将提交上下文发送给 Agent。
  - **Branches / Worktrees / Stashes 雷达视图**：点击 Worktree 直接切换或打开对应 Herdr Space；点击任意本地或远程分支直接切入 Log 只读浏览该分支历史（完全不动本地工作区）；只读查看 Stash 列表与着色 Diff 并支持 `@` 递交 Agent。
  - 补充 **Branch Diff（`vs <base>`）** 分支汇总对比（自动识别 `main`/`master`/上游的 `base...HEAD` 聚合 Diff）、Diff 行号与 Hunk 级 **`@path:Lstart-Lend`** 精准递交 Agent、大 Commit 改动文件树状视图、`Log` **多轨道分支拓扑图**、Worktree 脏/领先状态微标、面板 `Git` 页签极简状态角标（`t3-changes.status`），以及跨行状态机语法高亮（`/* */`、`<!-- -->`、模板字符串与 Python 三引号）和行内变更词对比（`mods/t3-changes/highlight.js`）。
  - 精简 `RECIPE.md` 留出充足的 60 KB Gallery 安全余量，并新增 Windows 原生一键同步与全量校验脚本 `scripts/check-windows.ps1`。

## 2026-11-23

- 修复 `extras/themes/omarchy.json` 在终端蓝色背景高亮下文字看不清的问题（如 PowerShell 7 目录默认样式 `\e[44;1m`）：将 `ansi[4]`（标准蓝）压深为沉稳石板蓝（`#8ba4b0` → `#366388`），使蓝底白字对比度由 1.45:1 提升至 4.30:1（同时保留亮蓝 `ansi[12]` 为 `#9bb4c0`）；并适度提亮 `foreground` / `ansi[7]` / `done`（`#c1c1c1` → `#d4d4d4`）、`cursor`（`#d1d1d1` → `#e0e0e0`）、`ansi[15]`（`#d1d1d1` → `#e5e5e5`）及 `ansi[8]`（`#666666` → `#767676`），改善整体终端与暗灰提示的可读性。
- 升级 **Files 文件浏览器**（`mods/t3-files`、`shared/nav-column.js`）为**上下分栏**并大幅提升日常可用性：
  - 由狭窄的左右分栏改为全宽上下分栏（`withTopNav`）：上方为全宽搜索与文件树（可拖拽分隔线调高，`localStorage` 持久化为 `nav.height`，范围 110–560px），下方为全宽代码 / Markdown / 图片预览；未打开文件时文件树自动占满整高，打开文件后点击目录开关可收起文件树实现全高沉浸阅读。
  - 新增紧凑的**最近打开文件标签条**（打开 ≥ 2 个文件时自动出现，支持一键切换、中键或点 `×` 关闭并自动回退到上一个文件）。
  - 工具栏新增一键 **Mention 给 Agent（`@`）**、**复制相对路径**、**行数与文件大小标记**、**默认程序打开**、**关闭文件**按钮，并在搜索框旁实时显示匹配文件数量；修复 `Mention in agent`（`shared/file-menu.js`）在剪贴板为空/非文本、面板放大隐藏 `work` 或聚焦与粘贴同帧竞态时不起作用的问题（并补充终端兜底与 500ms 剪贴板恢复）。
  - 全面升级 **Files 文件预览**（`mods/t3-files`）：
    - 修复**远程图片预览空白**的根因（绕过 Herdr 0.1.16 宿主 `fs.writeFile(..., Uint8Array)` 静默写出 0 字节文件的 Bug，自动回退为 ASCII base64 文本 + 本机原生解码），远程图片上限由 512 KB 提升至 4 MB，扩展支持 `bmp` / `ico` / `avif`，修复切文件时的图片缓存泄漏与 Windows 路径引号转义。
    - 新增完整**图片预览控制条**：解析图片真实分辨率（`W × H`）与文件大小，提供保持纵横比的 `Fit` / `Width` / `100%` / `−` / `+` 缩放（长截屏自动按 `Width` 滚动预览，不再压成细条）及 `Auto` / `Light` / `Dark` 画布背景切换，透明 PNG / SVG 清晰可见。
    - 新增 **SVG `Preview | Code`**、**HTML `Code | Preview`**、**JSON `Pretty | Raw`**（单行压缩 JSON 自动美化）、**Markdown / HTML 相对链接页内跳转**、超过 1 MB 大文本/日志的 **256 KB 截断预览**，以及带类型/大小与外部打开/定位/复制路径按钮的**二进制文件信息卡片**。
- 新增 **Better Search 全局搜索**（`mods/better-search`，改编自 `munza/herdr-mods`，快捷键 `cmd-alt-p` / `ctrl-alt-p`）：
  - 一个弹窗搜遍所有标签、Agent（`@`）、命令（`>`）、仓库文件（`/`）、Space（`~`）与 Agent 历史输出（`?`），支持快速预览以及直接向 Agent 发送消息或递交文件。
  - 深度适配 Herdr T3 与 Windows：选中 `/` 文件时直接唤醒并打开右侧面板的 `t3-files` 定位预览；自动过滤 T3 隐藏的 Home 空间；兼容 Windows CRLF 路径与 `.exe` helper 检测；按平台显示修饰键提示（非 macOS 显示 `Ctrl+↵` / `Shift+↵`）；未安装对应 helper 时隐藏 `# PRs` / `$ issues` 标签芯片。
- 移除长期未使用的 **Todos**（`mods/t3-todos`）与 **Unified Agent Chat**（`extras/herdr-chat` / `new-chat` / `chat`）及其布局块、设置项、快捷键与安装脚本逻辑。

## 2026-11-19

- 全量界面、交互逻辑与跨平台稳定性三批次深度优化：
  - **Windows / Linux 安全快捷键与平台键位提示（`keys.json`、`shared/tip.js`、`t3-new-menu`、`t3-menu`、`t3-chrome`、`extras/herdr-chat`）**：
    - 将会劫持终端原生按键的 `ctrl-i`、`ctrl-p`、`ctrl-]`、`ctrl-[`、`ctrl-w`、`ctrl-t` 全面改为终端安全的 `ctrl-shift-i`、`ctrl-shift-p`、`ctrl-shift-]`、`ctrl-shift-[`、`ctrl-shift-w`（关闭标签）/ `ctrl-shift-x`（关闭窗格）、`ctrl-shift-t`。
    - 为全部 Space 面板页面（`t3-sessions`、`t3-favorites`、`t3-changes`、`t3-tools`、`t3-todos`、`t3-files`、`review`）补齐关闭面板快捷键（`t3-tabs.panel-close`），并为 `mod:chat` 与所有弹窗补全全套关闭键映射。
    - `keyOf()` 优先匹配当前平台快捷键（Windows/Linux 不再错误显示 `Super+...`）；`t3-new-menu` 非 macOS 改用 `Ctrl+1…9` 快捷跳转；解决 `herdr-chat` 与侧栏切换的 `cmd-shift-b` 冲突（改为 `cmd-shift-down`）；将 macOS 专属 `pointerGone` 边缘外推限制在 macOS，避免 Windows 侧栏左缘悬停误判。
  - **顶栏、面板顶栏、窗格头与菜单体验（`t3-tabs`、`t3-chrome`、`t3-pane`、`t3-home`、`shared/button.js`、`shared/name.js`、`shared/panel.js`）**：
    - 防止误关非激活标签/Agent 胶囊（非激活态仅在悬停或键盘聚焦左侧图标槽时才出现 `×`；Inbox 单个激活 Agent 胶囊同步支持中键关闭）；修复 Inbox 面包屑宽度挤压、双击重命名触发拖拽及撤销按钮事件冒泡。
    - 右侧 Space 面板页签条改为横向可滚动裁剪带左右淡出，窄面板不再把放大/关闭按钮挤出屏幕；面板放大模式（Wide）在 Windows/Linux 同步露出侧栏开关与原生最小化/最大化/关闭按钮；修复 Dev Ports 悬停提示、IPv6 匹配、超过 3 个时的 `+N` 折叠与定时器清理。
    - `t3-pane` 在窗格 Zoom 时常驻显示 `Unzoom pane` 按钮，修复 Windows `~` 路径缩写与子 Agent 弹层左边界裁剪；禁止在 Home 持久化打开右侧面板；`t3-home` 底部留白随顶栏折叠动态适配；所有可用共享按钮统一显示手型光标。
  - **Space 面板各页、侧栏与跳转器（`t3-todos`、`t3-tools`、`t3-favorites`、`t3-sessions`、`t3-changes`、`t3-files`、`t3-inbox`、`t3-agents`、`t3-spaces`、`t3-picker`、`shared/*`）**：
    - 修复 `t3-todos`、`t3-tools`、`t3-sessions`、`t3-changes` 中的异步过期 `Context` 与定时器泄漏，并加入代数防竞态与面板可见性门控；`t3-todos` 补齐原子对比写入（`writeTextFile`）、保留换行符、加载态与常驻 40px 顶栏。
    - 消除 `t3-changes` 与 `t3-files` 的不可取消 `watchFolder` 泄漏（`t3-changes` 改为可见性门控轮询 + 刷新按钮；`t3-files` 补齐清理、防抖并忽略 `.git`/`node_modules`），将 `t3-files` 根目录锚定在 space 文件夹防止终端 `cd` 冲掉文件树，对 Windows `git check-ignore` 分批处理并新增搜索清空按钮。
    - 修复 `t3-changes` 中 `MM` 部分暂存文件、无 `HEAD` 取消暂存、一键全部暂存/取消与 AI 提交超时；将 `t3-sessions` 的 `InputState` 移出 `render()`、移除写死的假遥测默认值、修正 `BLOCKED` 颜色与重复 ID 并遵循用户等宽字体配置；统一各页卡片悬停态并移除冗余背景层。
    - 修复 `t3-inbox` 悬停 Working 卡片时隐形 `Settle` 遮挡 `Snooze` 点击、卡住的 `detailsHold` 并在筛选空态新增「Show all spaces」按钮；`t3-agents` 优先级排序与 `t3-spaces` 状态点统一应用 `notNews()`；`t3-picker` 支持多关键词与 Git 分支搜索。
  - **Chat 与 New Chat 优化（`extras/herdr-chat`）**：
    - 修复 `timeline.js` 向上滚动跳动；阻止后台 chat 抢夺输入焦点；发送失败时保留并恢复草稿与图片附件；修复 `fetchOlder` 高度前置计算与 Windows 绝对路径打开；将每个聊天实例的 `watchFolder` 改为共享 `keymap.js` 文件轮询；修复 `composer.js` 句中 `@files` 补全；修复 `dialogs.js` 长列表溢出、`Deny` 描边样式并释放 `InputState`；`viewer.js` 支持 `Esc` 关闭与 `Ctrl+±/0` 缩放；`new-chat` 保护 Home 空间且跳过不可用 CLI。

  - **暗黑模式护眼对比度与降噪调色（`extras/themes/omarchy.json`、`t3-sessions`、`shared/file-tree.js`、`t3-inbox`）**：
    - 保持 Omarchy 暖炭灰绿风格不变，适度提亮低对比度次要字与边界：`dim`/`idle`/`unknown`（`#6e6d6e` → `#848384`）、`muted`（`#949494` → `#a2a1a2`）、`border`（`#222122` → `#2b2a2b`）、`input`（`#282728` → `#353435`），让暗底小字与卡片轮廓清晰不费眼。
    - 重构 `t3-sessions` 配色层次：区块标题、2×2 常规数字、环境信息与未调用工具全部回归中性灰白阶，彩色仅保留给语义预警（上下文阈值、错误、`accent` 轻点缀），并将 8px 四色霓虹占比条改为 5px 柔和色阶条。
    - `shared/file-tree.js` 的 Git 状态标记改读主题 ANSI/语义色替代写死的荧光色，并将忽略文件透明度由 `0.5` 提至 `0.65`；`t3-inbox` 筛选复选框对勾按 `t.accent` 亮度自动选用深/浅高对比色。

    - 新增配套浅色护眼主题 `extras/themes/omarchy-light.json`（暖米石哑光纸底 + 深苔绿强调色，全色阶通过 WCAG AA 对比度校验），并将 `layouts/herdr-t3.json` 的 `theme.light` 指向 `"omarchy-light"`。

  - **Changes 树状视图与整目录操作（`t3-changes`）**：
    - 在工具栏新增 `folder-tree` 视图切换按钮，支持在扁平列表（默认）与树状视图之间切换，并通过 `localStorage`（`list.mode`）记住上次选择。
    - 树状模式下自动压缩单子目录链（`a / b`）、先目录后文件自然排序、默认展开且在 `STAGED` / `CHANGES` 分段间保持独立折叠状态，`‹ / ›` 切换文件按树顺序走并自动展开祖先目录。
    - 目录行汇总文件数与 `+add −del`，并支持整目录一键 Stage / Unstage（`+` / `−`）以及二次确认 Discard（`↺` → `Confirm?`），按该目录下实际变动文件分批执行。

## 2026-11-18

- Inbox 模式顶部标签与窗格标题精简优化（`t3-tabs`、`t3-pane`）：
  - 修复 Inbox 模式下同一 space 打开多个 Agent 时顶部只显示一个的问题：所有未收起（非 Settled／Snoozed，或正在查看中）的顶层 Agent 标签（及同标签分屏的多个 Agent）均按原顺序并排显示为紧凑程序胶囊；已 Settle／Snooze 的标签离开视野后自动从顶栏隐去，有新工作时再回来。
  - 将工具与终端标签条（如 `pwsh`、`shell`、子 agent 标签、被 zoom 藏住的非 agent pane）移至紧挨 Agent 胶囊右侧，有内容时以更清晰的 `dim` 16px 细竖线分隔；留白集中在右侧 Actions / Review / 面板按钮前，溢出改从左起正常滚动。
  - 优化 `t3-pane`：Inbox 单窗格/zoom 下的终端窗格（Agent 与 `pwsh` / `zsh`）都不再重复画程序图标与名字，只保留并加深显示工作目录（聚焦 `foreground`、非聚焦 `muted`）。
  - 统一右侧 space 面板顶栏页签（`t3-chrome`：Files、Sessions、Changes 等）为与顶栏一致的 28px `raised` 细描边胶囊样式，并将顶栏标签悬停详情延迟调至 350ms（`shared/details.js`、`t3-tabs`），避免鼠标快速划过时遮挡下方目录。

## 2026-11-15

- 运行时与遥测全链路性能深度优化（`t3-sessions`）：
  - **面板感知智能休眠机制**：新增 `isSessionsActive()` 状态检测，在右侧边栏折叠隐藏或处于其他标签页（如 `files`、`changes`、`todos`）时全面挂起后台定时轮询与秒级重绘，彻底避免无意义的子进程消耗（每次节省 20~50ms CPU 开销）。
  - **视图感知按需轮询调度**：分离 Inspector 与 History 轮询逻辑，仅在检查器模式下执行 1.5s 遥测分析，仅在会话历史模式下执行历史目录扫描（间隔从 4s 优化为 8s）；点击标签或切换终端时光速触发即时刷新，零感知延迟。
  - **Git 状态执行合并优化**：将原先串行执行的 3 次 Git 进程（`git rev-parse`、`git branch`、`git status`）合并为单次 `git status --porcelain -b` 极速调用，减少 66% 的子进程创建。
  - **内存单趟解析与缓冲区收窄**：将日志文件读取上限从 512 KB 降至 128 KB，并在内存中完成一次性单趟 JSON 解析，避免单轮内上千次重复 `JSON.parse`；历史扫描缓冲区收窄至 16 KB，极速秒级索引。
  - **脏检查差异比对与并发防重**：增加 `isTelemetryDifferent` 脏检查机制，仅在关键指标或用量发生实质变化时触发 `cx.notify()`，避免无谓的 GPU 重绘；增加 `telemetryPolling` 防重保护，杜绝低性能机器上的后台进程堆积。
- 历史会话恢复报错修复与分类美化升级（`t3-sessions`）：
  - **修复恢复会话点击报错**：将不存在的 `run("pane.new")` 命令修正为 Herdr 原生 `run("terminal.open", { argv, folder, place: "tab" })`，彻底消除点击历史条目时的报错；完整适配 Antigravity (`agy --conversation <UUID>`)、Codex (本地及 WSL Linux 环境执行)、Claude Code、Inflection Pi 与 OMP 的会话参数。
  - **多 Agent 体系分类标签栏**：顶部新增 Agent 分类切换栏（「全部」、「Antigravity」、「Codex」、「Claude」、「Pi」、「OMP」），附带专属品牌色徽章、矢量图标与动态数量角标。
  - **时间段分类与分组展示**：将会话按时间维度分为「今天」、「昨天」、「近 7 天」、「更早」，配合精致的时间分组栏、数量徽标与分割线呈现清晰的时间脉络。
  - **会话卡片全面视觉美化**：重构会话条目为卡片式布局，增加 Agent 徽标、标题、元数据行（时间图标、项目路径、WSL 标签）、行内标签管理，并在右上角提供一键「恢复 ↗」终端按钮。
  - **精准项目路径与标题识别**：清洗工具参数中的引号与文件名残留，使 Antigravity 会话准确匹配所属工程根目录，可在「当前项目」下立即展示。

## 2026-11-14

- 完善安装指南文档与多平台指引（`README.md` 与 `README.zh-CN.md`）：
  - 详细说明通过一键更新脚本（`update.sh`）自动完成 Mods 复制、布局写入与快捷键合并的最佳实践。
  - 针对 Windows（PowerShell / Git Bash）与 macOS/Linux 补充明确的用户配置目录路径（`%USERPROFILE%\.config\herdr-app\`）及手动安装步骤，并说明环境依赖（Node.js / hc CLI）。
- 遥测巡检器高亮激活工具与细节打磨（`t3-sessions`）：
  - **已调用工具高亮标记**：新增「已调用 (X)」专属分类筛选标签，并在展开的工具矩阵中为当前会话已调用的基元与技能应用高亮翡翠绿实线边框（`#10b981`）、微绿底色、绿色加粗文字、对勾图标与白字绿底 `ACTIVE` 徽标，未调用工具保持浅色，激活状态对比极其鲜明。
  - **移除不准的 Files 统计行**：彻底移除 `WORKSPACE & GIT` 中可能在跨环境（如 WSL）下产生统计误差的 `Files (x read · y edited)` 行，保留清晰精准的 Host 徽标、Git 分支状态、CWD、Session ID 与 History。
- 实时会话遥测检查器与全通用 Agent 架构深度增强（`t3-sessions`）：
  - **全 Agent 通用遥测感知引擎**：深度原生适配 **Google Antigravity**、**OpenAI Codex**、**Oh-My-Prompt (Omp)**、**Inflection Pi**、**Claude Code** 以及通用 **System Shell / SSH** 等多种环境，智能识别 Agent 身份、模型参数、执行状态与实时用量。
  - **100% 真实日志时间戳推算 TTFT 与吞吐速率**：根据交互记录中真实 `USER_INPUT` 与 `PLANNER_RESPONSE` / `CommandExecution` 的精准毫秒时间戳差值计算真实 TTFT（如 Gemini 实测 1.0s，Codex GPT-6 思考链实测 7.4s），彻底移除合成公式与人为上限（如 `Math.min(34, ...)`）。
  - **动态全量工具与技能清单检索**：扫描各 Agent 真实注册的内置基元（Antigravity 13项，Codex 8项，Omp 7项）与本地 `skills/`、`builtin/skills`、`plugins/` 中真实安装的全部 44 项扩展技能，显示实时总数并动态统计当前会话实际调用的工具数。
  - **Magpie 深度遥测与余量预警算法接入**：全面借鉴与融合 `yetone/magpie` 项目中的上下文模型，引入上下文余量预测算法（根据每轮 Token 增量中位数推算剩余可用轮次，如 `~679 turns remaining`）、窗口健康状态度量（`Healthy` < 75%，`Filling up` 75%-90%，`Near full` > 90% 并动态联动进度条色阶），以及多智能体缓存提示词去重抵扣机制。
  - **极简专业参考设计布局深度重构**：全面采用细线横向贯通风格分栏（`✦ SESSION`、`✦ CONTEXT`、`✦ USAGE`、`✦ ACTIVITY`、`✦ GIT`、`✦ TOOLS`、`✦ WORKSPACE`），遵循高密度排版美学与 JetBrains Mono 等宽数字排版，配备实时单轮计时器（轮次切换即刻平滑校准），带来媲美专业 IDE 的极简高质感。
  - **原生高清矢量 SVG 图标体系集成**：全面替换粗糙的字符与表情，全景接入 Herdr 原生高清矢量 SVG 图标（`sparkles.svg`、`zap.svg`、`layers.svg`、`clock.svg`、`terminal.svg`、`wrench.svg`、`git-branch.svg`、`server.svg`、`database.svg`、`folder.svg`、`chevron-down.svg`、`chevron-right.svg`），使各项分栏拥有纯正统一的视觉语言。
  - **彻底修复 TOOLS 展开滑动与全功能检索体验**：解决内层容器滑轮事件被外层截获导致无法滚动的底层交互 Bug，新增内联即时搜索框（`🔍 搜索工具与技能名称...`）、分类筛选胶囊（`[ 全部 (57) ] [ 内置 (13) ] [ 技能 (44) ]`）以及双列流式徽章矩阵（配备 `>_` 内置基元与 `✦` 技能专属徽章），自适应全局滚动，无任何内容遮挡。
  - **高信息密度 2x2 Quick Stats HUD 与现代美学 UI 重构**：全面重构 Inspector 视觉体系，兼具极高美观度与开发实用性：
    - **Hero Card（Agent 身份卡）**：专属品牌胶囊与矢量星芒图标、呼吸指示灯、Turn 胶囊、实时平滑递增的计时器（JetBrains Mono 字体 `04:12`）、模型与任务标题卡。
    - **2x2 Quick Stats HUD（核心运营面板）**：在一屏内极速获取 Context 水位（附带百分比与增量）、Cache Hit 缓存命中率（高亮祖母绿）、Est. Cost 真实预估费用（琥珀金）以及 Latency & Tok/s 吞吐速率（淡紫）。
    - **Context Composition Bar（动态上下文构成）**：发光微渐变分段条，精确展现系统设定、工具声明、对话历史与工具输出的真实比例与 Token 计数。
    - **Live Activity Feed（执行流跟踪）**：实时追踪工具调用毫秒耗时与状态反馈，动态统计已执行工具总数。
    - **Workspace & Git Environment（工作区与版本控制）**：整合宿主机标识、真实 Git 分支与状态、格式化工作区路径与会话唯一标识。
  - **独立终端计时器连续性**：引入 `termTimers` 按终端地址（`termAddr`）独立记录并维护每个终端/Agent 的启动时间与状态；在不同 Agent、窗格或 Space 之间切换时，各终端计时器绝对不会被重置为 `0:00`，切回后持续平滑递增。
  - **多机器与远程 SSH / WSL 实时遥测分发**：根据终端地址动态区分本地、WSL 及远程 SSH 机器（如 `racknerd`、`evoxt` 等）：
    - WSL 环境直接读取 Codex 会话最新日志与 Token 计数，并通过 `hc exec --on wsl` 极速查询 WSL 内 Git 分支与状态。
    - 远程 SSH 机器通过 `hc exec --on <machine>` 穿透查询真实远端 Git 分支与工作区变动，并正确显示主机名（如 `RACKNERD`、`EVOXT`）与远端 CWD。
    - 告别以往切换到远程/SSH 终端时仍停留在本地 Antigravity 静态数据的缺陷。
  - **单机多 Agent 会话精准对应**：针对本地多个并发 Antigravity 终端（如 `t8`、`t12`、`t17`），通过终端 `status.msg` 摘要与工作区目录双重比对本地 Transcript，使每个终端各自精准对应所属的独立会话 ID（如 `0f78c291`、`997749d7`、`04d37356`）、Token 用量与活动记录，杜绝数据串扰。
  - **全平台历史会话极速扫描与实时更新**：
    - 优化扫描引擎为 64KB/128KB 头部快速缓冲（全量 30+ 会话扫描耗时降至 13ms），支持完整提取 WSL Codex 会话的真实目录与提问标题。
    - 修复 Windows 盘符根目录（`D:/`、`C:/`）在路径匹配时的双斜杠过滤 Bug，使当前 Space 历史会话列表无需切换「所有项目」即可精准呈现。
    - 将轮询间隔调整为 4 秒，并在切换页签及点击「⟳ 刷新」时实现毫秒级即时更新。
  - 新增完整的实时 Agent 会话遥测检查面板（Live Session Inspector），像素级还原终端运行状态：
    - `✦ SESSION`：任务名称、实时运行状态徽标（`🟣 WORKING · turn N · 0:11`）、模型推理强度（`xhigh`）。
    - `✦ CONTEXT`：总 Token 消耗与上下文窗口水位（`102.5k / 1M +102.5k`）、百分比进度条、可折叠多色上下文构成细分条形图与图例。
    - `✦ USAGE`：输入与输出 Token 统计、Prompt 缓存命中率与预估成本。
    - `✦ ACTIVITY`：实时工具调用流水跟踪（`▶ run_command`、`✓ manage_task`）、已完成工具数统计、TTFT（首字延迟）与生成吞吐速度。
    - `✦ GIT`：当前 Git 分支（`⑂ main`）与工作区文件修改状态计数。
    - `✦ TOOLS`：可用工具总数与活跃数（`34 / 47`）、内置与扩展工具分类（`builtin 8 · ext 39`）及可展开的工具清单。
    - `✦ WORKSPACE`：工作目录缩略路径、8位十六进制会话 ID、存储保存状态与历史会话轮次步数。
  - 双模式顶栏切换：支持在「✦ Inspector」（实时遥测面板，附带呼吸灯提示）与「📜 History」（历史会话检索、#标签过滤与一键恢复）之间无缝切换。
- Space Panel 页签设置开关与精简默认展示：
  - 在 T3 设置面板（`t3-chrome/settings.js`）新增「Space Panel」独立配置分栏，配备原生滑动开关，支持自由开启或关闭各个页签（`Files`、`Sessions`、`Changes`、`Favorites`、`Tools`、`Todos`）。
  - 默认仅展示核心精简页签（`[ Files ] [ Sessions ] [ Changes ]`），其余页签如 `Favorites`、`Tools`、`Todos` 等可根据需要在设置中一键开启。隐藏当前所在页签时会自动优雅回退至 `Files`。
- 项目待办事项管理（`t3-todos`）：
  - 新增交互式 Todos 页签，直接与项目根目录下的 `TODO.md` 双向实时同步。
  - 支持直接点击复选框即时更新磁盘文件中的 `- [ ]` / `- [x]` 状态、顶部输入框快速追加任务、按状态（全部 / 进行中 / 已完成）多维筛选、删除任务，并支持「Ask Agent」一键将任务以 `@TODO.md` 派发给活跃终端中的 AI Agent。
- Live Dev Ports 本地开发端口感知：
  - 自动扫描本机处于监听状态的 Web 开发端口（如 3000、5173、8080 等），并在 Space Panel 顶栏右侧展示精巧的状态胶囊（如 `🟢 :3000`），点击即可直接在系统默认浏览器中打开对应网页；支持在设置中开启或关闭。
- 联动 VS Code 打开文件与工作区：
  - 在 Files 面板顶部工具栏新增一键「Open in VS Code」图标按钮（`<>`），并在文件树右键菜单中加入「Open in VS Code」选项，快速调起 VS Code 查看当前文件或工作区目录。
- Space Panel 集成全新页签：
  - 在 Space Panel 顶栏新增 Sessions（历史会话）、Favorites（收藏夹）、Changes（Git变更）和 Tools（技能与插件）页签，形成 `[ Files ] [ Sessions ] [ Favorites ] [ Changes ] [ Tools ]` 统一工作面板。
  - Tools（`t3-tools`）：统一聚合 Antigravity、Gemini 与 Claude Code 等环境下的 Skills（技能库）、MCP 服务与 Plugins（插件）；支持实时检索、多维分类（Skills / MCP / 项目级 / 全局级）、点击直接预览文档详情、一键在活跃终端中 `@` 引用，以及在资源管理器中定位目录。
  - Sessions（`t3-sessions`）：原生 Node 扫描引擎，全面兼容 Pi、Claude Code 与 Antigravity 历史会话；支持当前项目目录过滤与一键切换全局会话、#标签分类检索，并支持点击直接在新终端标签页中恢复继续会话。
  - Favorites（`t3-favorites`）：目录快速收藏与跨项目切换，支持一键收藏当前目录与 Files 面板右键文件夹直接收藏。
  - Changes（`t3-changes`）：轻量级 Git 工作区变动跟踪、Diff 差异查看器、快速提交与 AI Commit 辅助。
- 完整适配 Windows 平台：
  - `keys.json` 补充完整的 Windows 快捷键映射（`ctrl-shift-b` 切换侧栏、`ctrl-shift-s` Settle、`ctrl-p` 快速跳转、`ctrl-w` / `ctrl-shift-w` / `ctrl-shift-x` 关闭标签与窗格、`ctrl-]` / `ctrl-[` 遍历 agent、`alt-1…9` 选 space 等），并对所有弹层（`mod:*`）补充 `ctrl-w` / `ctrl-shift-w` 关闭支持。
  - 文件树与评审面板（Files & Review）在 Windows 上支持右键菜单「Reveal in File Explorer」和「Open in default app」。
  - 适配 `t3-files` 在 Windows 本地环境下的目录遍历、图片复制与文件检索，无需依赖外部 `sh` 或 MSYS2 工具。
  - `t3-files` 引入空间运行目录动态回退（`placeOf`），支持未显式指定根目录的 WSL 与远程 space 正常展示文件树。
  - `t3-files` 优先取当前焦点窗格与活跃标签的实时工作目录（`pane.cwd` / `placeOf`），避免在 Windows 下因 Space 初始目录固定而错误停留在 C 盘用户主目录。
  - 项目图标检索（`shared/project.js`）在 Windows 环境下采用原生 Node 文件系统查询。
  - 修复 `scripts/update.sh` 和 `scripts/check-update.sh` 在 Windows 环境下因 `jq.exe` 输出换行符（CRLF）导致目录检测失败的问题。
  - 修复 `extras/mods/pulls-review/bar.js` 在 Windows 反斜杠路径分隔符下判断 `.git` 文件变动失败的问题。
  - 修复 `extras/mods/asciicn-wallpaper/check-filesystem.cjs` 在 Windows NTFS 文件系统上非法字符与权限检测失败的问题。
  - 优化 `scripts/sync.sh` 在独立克隆场景下的防错保护。

## 2026-11-13

- 精简并统一中英文布局配方，保持在 Gallery 的收录限制内；此前配方过大，导致布局未被收录。布局行为不变。

## 2026-11-12

- 布局和附加 mod 里的按钮现在外观、行为一致。主按钮用主题的墨色填充，asciicn wallpaper 的 **Choose image…** 在显示 **Opening…** 时也能看清。禁用的按钮降到 64% 不透明、颜色不变：Actions 编辑器的 Save 不再变灰，Review 里不可用的按钮也更容易看清。对话框、弹层、窗格标题栏和侧面板上的按钮在所有主题下都有悬停底色，包括之前看不出悬停的 Catppuccin。Files 和 Review 的图标按钮平时稍暗一些，和布局其他地方一致。少数按钮尺寸略有变化：窗格标题栏的子 agent 按钮、Lists 里的图钉、Snooze 日历的翻月箭头和 Review 栏的按钮。
- 阴影字符密集的 `.ans` 壁纸现在也能导入，生成的图块不再超过单次写入的 1 MiB 上限。
- 壁纸导入保留 Unicode、短横开头和隐藏文件名。外部 `.ans`、`..ans`、`...ans` 文件会被安全拒绝；`.hidden.ans` 等普通隐藏文件照常支持。
- Apply 已保存字符画、却无法生成最终壁纸时，预览保持打开，可以再点 Apply。草稿未变且已保存文件的内容核对一致时，重试沿用该文件，不重复保存；之后取消也保留已保存的字符画。
- 确认删除壁纸时，一并取消正在进行的转换，迟到的结果不再把已删条目或缓存带回来。
- 修复细节较多的 Dots 壁纸能预览、点 Apply 却报 `Text file exceeds 1 MiB` 的问题。较大的 Studio `.ans` 文件也使用同一保存流程，保留画面内容且不覆盖已有文件。
- 面板页签栏固定为 40px 高，拖动下边缘不再拉出大片空白；面板仍可左右调宽。
- asciicn 壁纸的 `+` 卡片把 **Choose image…** 和 **Import Studio file (.ans)…** 分开，**Create in asciicn Studio…** 展开三步操作，**Open folder** 作为后备入口。图片默认用 Braille 在整个 Home 上预览，可切换 Blocks 或 Dots（半调圆点）；**Apply** 保存一张壁纸并选中，**Cancel** 保留原来那张。导入的 `.ans` 沿用原来的字符画法，不出现图片样式选项。颜色跟随主题，其他 ASCII 字符用近似形状表达；只保存生成的画，不复制或修改原图；保存后没有图片编辑入口。
- 删除自己加的壁纸前会显示画名，再次确认；取消不会动文件或画面。
- Files 和 Review 各记自己的文件、阅读位置、换行和文件树宽度。长行默认自动换行；用 Files 工具栏的换行按钮、Review 设置里的 Lines，分别切换各页的横向滚动或换行。Open in Review / Open in Files 按钮和菜单项已移除，改为切到对应页后选择文件。首次更新时，两页都沿用你原来的换行和树宽选择。
- Review 的文件树每层先目录后文件，名称忽略大小写、数字按数值排（`file2` 在 `file10` 前）；diff 和上一个/下一个文件也按相同顺序。两页保留已有的拖动性能优化，宽度停稳 300ms 后重排。
- 面板每页只保留最近看过的三个 space 的完整 Files 或 Review 数据；更早的 space 留阅读选择，再次查看时重新读取。隐藏的 Files 页停止读取和刷新，两页都不保留递归目录监听。Files 只在显示时检查变化，本机通常每 5s、远程每 10s，大仓库适当放慢；Review 每 15s 刷新，两页重新显示时立即补读。
- 拖动右侧面板宽度不再卡顿：Files 的代码和 Review 的 diff 在拖动时先保持原来的折行，停下后马上按新宽度重排。以前 Files 打开一个长文件时，拖动的每一步都要卡半秒左右。Files 和 Review 旁边的文件列在面板调宽时也不再抽动。
- Review 在 Graphite 等复选框颜色带透明度的主题下不再绘制失败；未勾选框的底色保留主题的透明度。
- Review 的吸顶文件头在选中色半透明的主题下也会遮住滚动的代码，正文不再透出并和文件名叠在一起。
- Review 换行后，中文、日文、韩文的行现在也能排到面板右边，和英文行一样。以前每个字按两个英文字符宽来排，但代码字体里没有这些字，改由另一种字体来画，实际更窄，所以右边总空着一截。
- Review 换行时，每个字符占多宽改按 Unicode 的表来算，和终端一样：✅ 这类 emoji 占两列，带它们的行不会再超出面板右边；带重音的字母、由几个 emoji 连成的一个 emoji 不会再被拆到两行。

## 2026-11-11

- 在很大的 diff 上切换 Review 的范围时，页面不会再偶尔变成「This view could not be re-rendered」：长行的折行计算快了好几倍，而且不再放在页面绘制的时候做。
- 动作菜单变窄了，和布局里其他菜单一样宽：220 px，原来是 280。动作名太长会被截断。它现在挂在控件正下方、右边对齐，和其他菜单挂在按钮下的方式一样，不再跟着你点的位置走；Herdr 自带布局里 Review 栏的菜单也一样。
- 标签栏最后一个按钮（面板按钮或 `+`）现在正好在窗格头最后一个按钮上方，离窗口圆角的距离和侧栏按钮离侧栏边缘差不多。以前往里多缩了 8 px。
- 右侧面板铺满整个工作区时，这套布局的快捷键和品牌栏的 Herdr logo 恢复可用：回 Home、上一个或下一个 agent、切换标签和 space。以前在这种状态下都没反应。从这里回 Home 一步到位，再回来面板仍是铺满的。
- 回到 Home 不再闪一下：第一帧就是完整的 Home，而不是先有一帧顶部多出一条、等标签行收起（壁纸那时还会先缩一下再放大）；从开着右侧面板的地方回来，也不再先带着面板闪一帧。
- 新的可选扩展「asciicn 壁纸」：把 Home 换成一张静止的 asciicn 风格的画，颜色跟着主题。自带 4 张（灯塔、黄昏山峦、星云、余烬），也可以从 Home 右下角切换器的 `+` 添加自己的图片或 Studio `.ans` 文件。见[可选扩展](docs/user/extras.zh-CN.md#asciicn-壁纸)。
- Review 页的范围按钮不再在工具栏上自带一层底色：和工具栏的其他按钮一样，只在悬停或菜单打开时才有。
- 在这个布局里，Review 栏只剩面板按钮：标签栏里的计数去掉了（Review 页的范围菜单里仍有各范围的数量），也不再为它们读 git。分析的转圈、`!` 或圆点在面板关着时放在按钮里、图标左边；面板开着时只显示在面板的 Review 页签上。Herdr 自带布局里计数照旧。
- 大 diff 下的 Review：文件列的计数改为当前组的，和树里列出的一致；显示一个组时，前面那个文件的上级文件夹会展开；组说明只在 AI 分析后显示，不再显示文件夹规则的模板话；二进制文件只有文件头，下面不再多一行「Binary file」；全是二进制文件的组页签，文件数前面不再有孤零零的分隔点；页签的计数也不再在每次重绘时重算。
- Review 的文件树里文件夹默认折叠，和 Files 一样；组的子组仍默认展开，点击或 `j`/`k` 跳到的文件会展开它的上级文件夹。
- 不用 Herdr T3 时，Review 栏的计数去掉了描边和中间的分隔线，平时是暗色，悬停或它就是正显示的 diff 时才提亮。logo 仍在最后、状态跟在它后面，同样没有描边。
- Review 的组是页签，照 pulls.review：工具栏下方横跨整页一行（每个页签有类别图标、增删行数、文件数、表示已看多少的进度环），选中的组单独作为 diff 和文件树。AI 分析之前也列出按文件夹分的组（Docs、Code……）。子组仍是树里的行。页签照 pulls.review 紧凑的两行（名字在上，增删行数和文件数在下），用这个布局的描边样式，当前组的高亮和文件树的选中行一样；左边和工具栏按钮、文件头对齐，字号同面板的 12px。
- Files 和 Review 的加载、空、出错显示方式一致：加载时是 spinner 加一行字，没有内容时是图标、标题和提示，出错时工具栏下方一条红条加 Retry。Files 里读不了的文件、列不出来的文件夹，现在用这条红条和 Retry，不再是一行灰字。
- Files 和 Review 现在看起来是同一个面板：面板主体和左边的窗格一样是一张卡片，每页的工具栏是它的第一行；两页都不画自己的底色，工具栏、内容和文件列（包括 Files 的行号栏）透出的都是卡片的颜色，只用线隔开；两边的工具栏都用 T3 的小号无边框按钮，内边距相同。文件行的右键菜单两页一样，Review 多了 Mark reviewed。Review 的已看勾选放在每行行首，紧跟 chevron。没有评审可显示时，Review 的工具栏照样在，只写页名。
- Files 和 Review 共用一套框架：顶部一条工具栏，内容在左，文件树在右边一列（默认 256，拖左缘调整）。每页各记自己的列宽，以及是否用工具栏最右的按钮隐藏它。Files 的搜索和全部折叠/展开按钮在这一列的列头；Review 的列头写文件数。Review 在任何面板宽度下都保持这个形状：组侧栏和设置里的 Groups: Tabs / Sidebar 删除，长距离向下滚动时顶栏也不再滑走。
- Files 和 Review 用同一个文件树画文件，照 T3：行高 24px、用布局的界面字体，文件夹带 chevron，只含一个文件夹的文件夹合成一行（`a / b`），方向键、Home、End 和 Enter 移动和打开。Review 的树和 diff 沿用相同顺序；正在看的文件是唯一高亮的一行，由点击或 `j`/`k` 设定，滚动 diff 时跟着走，以前是视野内的文件全部高亮。Review 设置里的 Files: Tree / List 删除。只有代码（Files 的编辑器、Review 的 diff）用代码字体，即设置里选的那个；路径等其他文字用布局的界面字体。
- Go to（`cmd-p`）把最近待过的窗格排在最前，越近越前，同 T3 命令面板的 recent threads，不管你是怎么切过去的：`cmd-p`、回车就回到刚才所在的窗格。你所在的窗格排最后；输入时，名字匹配的排在只靠目录或 space 匹配的前面。它取代了原来的 Back 行，那一行只认从 Go to 跳走的那一次。
- Review 页的 base 选择器把默认分支放在 Automatic 下面第一行，同 T3，其余分支仍按最近提交排。以前 `main` 最近没提交时会混在其他分支中间。
- Inbox：等你处理的 agent 排在卡片最前，不管等了多久；其余仍按回到你手上的时间排，`cmd-]` 也按这个顺序走。以前等了十分钟的会压在刚停下的卡片下面。
- 用按钮或菜单置顶时，agent 排到 Pinned 最上面，同 T3，不再排到最后。拖进 Pinned 的仍落在放下的位置。
- 有多台机器时，`ctrl-1…9` 和切换上一个、下一个 space 的键按 Spaces 看到的顺序走，同一台机器的 space 连在一起。以前在另一台机器上开的 space 可能夹在本机的 space 中间，按键会跳到别的机器上。
- Review 页照 T3 可以拿当前分支和任意 base 比较：在 Changes 下，`head →` 后面的 base 是一个按钮，点开换成别的分支，本地或远程都行（行尾开关切到远程版本），或者选 Automatic 回到默认分支。每个 space 记住自己选的 base，Changes 按它计数，Commits 只列它之后的提交。没选过范围的 space 打开 Review 时照 T3 的 diff 面板显示当前分支的 Changes，不再先显示未提交的改动或提示去选一段。范围菜单里的 Branches 子菜单去掉了；Review 栏自己菜单里的 Branches 页还在。
- 菜单的下一级改成在旁边展开，同 T3 的子菜单，不再换成另一个菜单或翻页：agent 右键菜单里 Snooze 的时间、Review 页范围菜单里的 Commits，以及 Review 设置里的 Language、Agent 和 Model。鼠标停在那一行或点它就展开；键盘用 → 或 Enter 打开，← 或 Esc 返回。指针斜穿别的行奔向子菜单时，不会被半路的行切走。
- 去掉了标签栏里的 `⧉`（Show all panes），agent 名字旁边和被 zoom 标签的窗格组末尾都不再有：还原分屏用窗格标题栏的缩放按钮或 `cmd-shift-enter`。
- space 面板的快捷键改为照 T3：`cmd-alt-b` 打开或关闭面板，停在上次的页面；键盘在面板里时 `cmd-w` 关闭面板，而不是后面的标签；装了 Review 扩展时 `cmd-shift-g` 打开 Review，面板已在显示 Review 时则关闭。`cmd-d` 仍是 Herdr 的分屏。更新时 `scripts/update.sh` 会加上新键。
- 每个 space 各记自己的面板，照 T3 按 thread 记的做法：开没开、在哪一页、放没放大，切回这个 space 时都会恢复；没打开过面板的 space 里它是关着的。宽度仍是整个窗口一份。

- 显示 Inbox 时，已 Settle 或 Snooze 的 agent 在窗格标题栏的状态标记处标出：Settle 的勾，或闹钟加剩余时间。和工作中的 agent 分屏时，一眼看出哪个已收起。

- 新增 Files：在窗口右侧新的面板里只读浏览当前 space 的文件夹，本机或其他机器都可以。用标签栏右端的面板按钮（和侧栏开关左右对称）或 `cmd-alt-b` 打开。右边的文件树把 Git 忽略的项变暗，改动的文件标 A、M、D 或 R；选一个文件在左边阅读，带语法着色、Markdown 预览或直接显示图片。Search files 按路径找任何文件。在某一行右键可以复制路径、在这个 space 的 agent 里提及它，或在 Finder 里显示。详见[使用指南](docs/user/guide.zh-CN.md#功能)。
- 整个窗口只有这一个面板：和侧栏一样高，切换标签时不动，内容跟着当前 space。顶栏有各页的页签、`⤢`（放大盖住标签区）和 `×`（关闭）。
- Review 搬进了这个面板，作为 Files 旁边的第二页，不再是标签里的窗格：没有 Review 窗格、标签和 Inbox 卡片了，`Open in` 设置也删掉了。每个 space 各记自己的评审。diff 在左边，文件在右边，组页签横跨两者上方。pulls.review 的 logo 挪到了面板的 Review 页签上。Review 页顶栏左边的范围按钮照 T3 Code 的 diff 面板，写着正在看的范围（Changes、Uncommitted、Outgoing、Incoming 或某个 commit），点开菜单换一个：上面四项带数量，下面是 Commits，在旁边展开一个可搜索的子菜单。看分支里的某个 commit 时，后面显示短 SHA，用 `‹ ›` 在这个分支的 commit 之间前后走。装了这个扩展时，`scripts/update.sh` 会自己加上这一页，并把 id 为 `review` 的 Review 栏块改名为 `review-bar`。

- 代表 agent、space、仓库、机器、标签或窗格的东西，右键都打开它的菜单，在哪里右键都是同一份。新增右键的有：Inbox 卡片和 settled、snoozed 行，Agents 的 agent 行和子 agent 行，Spaces 里仓库那一行暗行（Open、Copy path），机器标题（New space here、Connect），以及 Inbox 筛选里的 space。agent 菜单依次是 Pin、Settle、Snooze（已 Snooze 时是 Wake；Lists 下只有 Pin），然后是 Rename、Copy address、Send back，最后是 Close。space 菜单多了 New tab 和 Copy path。菜单项照 T3 分组，组之间有分隔线，当下做不了的不列出来。看着别的 agent 时从菜单 Settle 一个 agent，你会留在原处。标签栏里右键父级或变暗的标题，打开的是那个 agent 的菜单，不再是它窗格的菜单。Herdr 自带的主题和快捷键菜单在这里没有入口，已移除。
- 从标签栏菜单置顶 agent 现在也会结束它的 Snooze，和从 agents 列表置顶一样。背后是置顶、终端标签和各项存储都改成各自只经一处读写。你的置顶、Home、动作和 Inbox 收纳区的展开状态，会在布局第一次启动时自动迁到新的名字下，不需要做什么。
- 显示 Inbox 时，右上角的标签按名字收紧，间距均匀，贴着 Actions；悬停时图标变成 ×。这里不显示状态标记，所以 Lists 里每个名字后面放标记的那一格去掉了。
- 显示 Inbox 时，右上角的标签靠 Actions 对齐：放不下时，挨着 Actions 的那些保持完整，远端渐隐，不再是最后一个标签被 Actions 生生切断。Lists 里标签条被裁的一端现在也会渐隐。
- 在标签栏上滚动滚轮现在只滚动标签（上下、左右都行），不再切换到上/下一个标签；点击标签才进入它。
- 布局用到的 mod 既不在这份仓库也不在 App 里时，`scripts/update.sh` 停下、什么都不改，并说出缺哪个。以前照装不误，Herdr 下次打开就改用自带布局，看上去像这套布局没了。
- 侧栏底部的服务器图标已移除，改在 Herdr 的 Settings 里添加机器。
- 侧栏较窄时，左上角的 Herdr 名字整个隐去、只留标记，不再显示成 `Her…`。
- 收起侧栏后，侧栏开关正好落在 Herdr 标记原来的位置，不再向右偏几像素。

## 2026-11-10

- 关闭终端、删除动作、清空 Settled 前的确认框改得和布局其他部分一致：执行按钮写出动作（Close、Delete），红色文字，同 Actions 编辑器的 Delete，不再是填满颜色的 Confirm；按钮后面也不再有一条底色。
- 分屏时，你不在的那些窗格往后退一步：标题栏的图标、名字和目录变暗，悬停时恢复；照 T3 的分屏终端，不用边框来表明你在哪。需要你的状态标记照样醒目。
- 显示 Inbox 时，标签栏以你正在看的 agent 为主角，也就是 Inbox 亮着的那张卡片，照 T3 的 thread 标题。左边是 space（点它去这个 space 的空标签：已有的就切过去，没有才新建；显示 Inbox 时它取代 `+`）、看子 agent 时的父级和 agent 的名字，点名字打开它的菜单，后面的 `⌄` 也是：Pin、Snooze、Settle，和卡片上一样，标签里只有它时还有 Rename。右键 agent 名字打开同一个菜单，和 T3 一样；右键 space 打开 space 的菜单。这里只写你正在看的 agent：同一标签里的其他 agent 用它的卡片或窗格去。右边和它分开：子 agent 的标签，再是不含 agent 的标签。焦点在程序上时，agent 留在那里但不亮；从标签栏进入工具标签时它变暗，点它回去。点左边的 space 或按 `cmd-t` 开始新的事之后只有 space，上一个 agent 的名字不跟过来，直到你再看某个 agent。窗口窄时，父级缩成 `…`。agent 的窗格单独显示时（标签里只有它，或被 zoom），窗格标题不再重复 agent 的名字；分屏时每个窗格照旧写自己的名字。
- 被 zoom 且有几个窗格的标签，在标签栏里展开成各个窗格，每个一段，Lists 和 Inbox 都一样：点一段就改 zoom 它，点 `⧉` 还原分屏。以前只在标签名后面加一个 `Z`。Inbox 下，agent 自己的标签把 `⧉` 放在 agent 名字旁边，只展开不是 agent 的窗格；标签里的其他 agent 用它们的卡片去。
- 点侧栏底部的 Undo 时 Inbox 上方，以及 Review 里有整文件展开时切换主题，都不再闪出 Herdr 的「This view could not be re-rendered」警告。
- 布局有了自己的设置：点侧栏底部的 sliders 按钮或按 `cmd-shift-,` 打开，样子和 Herdr 的设置一样。改动立即生效，更新后也保留。
  - **After putting away**：和以前一样回 Home，或者选 Next card：Settle、Snooze、拖走或划走正在看的 agent 后打开下一张卡片，没有下一张就回 Home。如果你以前为此从 `t3-inbox` 的 props 删掉了 `"home"`，改为选 Next card：更新会把这个 prop 加回来。
  - **Home shows**，下拉选择：Default 是三个按钮的页面；Terminal 是主目录下的 shell；也可以选你自己的、`mod.json` 里写了 `"home": true` 的 mod。
- Home 现在只放一样东西，页面、终端或你的 mod：没有窗格标题栏，全屏程序上方也不再空出一条，不能 split 也不能关；侧栏显示时，它占满原来空标签栏的高度。Home 里也不放 agent：在它的终端里起 agent，这个 space 原地变成普通 space，按目录命名；下次回 Home 会新建一个 Home。以前它会占住 Home，回 Home、Settle、Snooze 都落在它上面。
- 窗格标题栏的子 agent 菜单去掉了顶部的计数，按钮上已经写了。每行的状态从程序图标上的圆点移到行的最右端，标记同 Agents：工作中转圈，需要你时 `!`，空闲时圆环。前面的时间或 `Needs you`、缩进和悬停详情卡都不变。

## 2026-11-09

- 设置 → Look：Herdr T3 的布局卡片直接表达这个布局的用意：只有一张需要你处理的卡片亮着，其余都折叠在 Working 里。旧图是把整个窗口缩小，缩到只剩噪点。

- Lists 不再沿用 Inbox 处理注意力的规则：
  - `cmd-shift-s` 在 Lists 里不起作用。Settle 只属于 Inbox，那里才有放它的 Settled 收纳区。
  - 在 Lists 里关掉当前查看的 agent（整个标签或它的最后一个窗格），和关掉其他标签一样，回到这个 space 里之前看的标签。以前会回到 Home。
  - Snooze 中的 agent 工作时，那一行和它的标签一样转圈。以前显示为 idle。在 Lists 下隐藏侧栏时，开关的计数也把它算作工作中。
  - 在 Lists 里切到另一个 space 的 agent，Inbox 的空间筛选保持不变。以前会被清空。
- Snooze：这一轮失败，或你在查看时给了新工作，即使这次启动 Herdr 后还没显示过 Inbox，也会结束 Snooze。以前它会一直处于 Snooze，done 圆点要到时间到了才出现。

- Inbox：Working 折叠时，它的标题与 Snoozed 的间距和 Snoozed 与 Settled 的一致。以前多出 5px。

- Lists：Agents 行不再在标题和控件之间显示远程机器图标；悬停整行，在详情里看机器名。

- 程序图标：整个布局直接使用 Herdr 官方素材，保留各组件原定的图标尺寸，以及素材自带的留白和配色。

- Inbox 的远程机器标记不再单独弹提示；悬停整张卡片，在详情里看机器名。

- Review 栏：从 logo 菜单选的提交或分支能在评审窗格里正常加载。以前要等 30 秒后读取超时失败，点计数打开则正常。
- 评审窗格：评审时读取更少、计算更少。
  - 在分支、提交或推送/拉取页面上，改工作树里的文件不再重新读取评审：只有提交、切换分支或分支移动才会。未提交改动页面仍然跟随你保存的每个文件。
  - 在同一份 diff 的提交之间切换，不再为提交列表再读一遍整份 diff。每次刷新仍会读，新提交照样进入列表。
  - 自己截断并测量长行的 jin.review，能让窗格不必在每批 diff 到达时再算一遍。
- Review：又审了一遍代码后的修复和提速，部分需要 jin.review 0.3.4-fork.8。
  - 内容相同的文件（比如几个一模一样的 `tsconfig.json`）都能加载出 diff。以前除第一个外可能一直停在 `Loading…`。读取超时后点 Retry 会重新请求缺的 diff。
  - 语法着色很密的行能显示到末尾。以前超过 400 个着色片段后，剩下的部分会悄悄丢掉；现在用前景色显示。
  - 中文或含 tab 的长行能横向滚到末尾。以前最后一段滚不到。
  - 展开的整文件会跟着换成新主题的颜色。
  - 折叠的文件在展开时才加载 diff，滚过时不再加载。
  - 大组里每来一批 diff、折叠一个文件或标记 reviewed，只重画涉及的文件：1,164 个文件的组里从 39 ms 降到 2 ms。
  - diff 和整文件按每页最多 3,000 行、10,000 个着色片段读取（仍不超过 4 MB），短行很多或着色很密的文件分段加载，不再卡住面板。（fork.8）
  - 符号链接的整文件显示链接本身（和 Git 保存的一致），不再显示它指向的文件。（fork.8）
  - 刚打开并分析过的 review 不会再被同一时刻的缓存清理删掉。（fork.8）
  - 轮询分析进度时每次少启动一个 Git 进程。（fork.8）
- Review bar：review 快捷键只在 bar 计到未提交改动时才打开未提交页。以前暂存后又改回的文件会让它打开一个空 review，而不是分支。
- Review bar：点计数一定能送到已打开的 Review 面板。以前系统时间回拨后，或刚在面板里切换提交后，面板可能忽略这次点击。
- Review bar：logo 菜单只构造看得见的行；不经按下的点击（键盘或辅助工具）在 logo 处打开菜单，而不是上一次按下的位置。
- Review 面板：组里有几百个文件的 review（比如长分支的 push）可以打开了。以前几乎每次都停在 `interrupted`：diff 旁的文件列表在知道自己高度之前会画出每一行，被打断的视图又永远拿不到高度。需要自己测高度的菜单和列表，在测到之前只画一屏的行。
- 窗格标题栏：有子 agent 的 agent 显示子 agent 数量（`3 agents ⌄`），有子 agent 需要你时改为用 blocked 色显示需要你的个数。点击后在一个和排序菜单、右键菜单同样式的菜单里列出全部子 agent：顶部是计数，每个的状态是图标右下角的圆点，行尾写已工作多久或在等什么，嵌套的缩进。列表开着时，子 agent 启动或结束会跟着增减行，全部结束后自动关闭。选一个就 peek 它；悬停一个时显示和它在 Lists 里那一行相同的详情卡。以前在 Inbox 里没有办法打开子 agent；Lists 的子 agent 行不变。
- 跳转：窗格的 `+n` 只数子 agent。以前 agent 用来跑命令的 shell 也算在内。
- Lists：agent 用来跑命令的 shell（`hc run --bg`）不再作为它的子 agent 列出或计数。那个 shell 启动的 agent 仍然列出，排在该 agent 下一层。
- Review 面板：很大的 diff 可以打开了，不管是上千个文件，还是含超长行（比如日志或压缩过的文件，每行显示前 1000 个字符）。大组的 diff 滚动到哪里加载到哪里。以前会停在 `interrupted`，或提示响应超过 8388608 字节上限。需要 jin.review 0.3.4-fork.6。
- Review 面板：切到很大的组后，可能一直卡在 `cannot read property 'get' of undefined`，只显示上一次成功的画面。现在下一次变化时会重新画这个组。
- Review 面板：修正大评审和读取中切换时的问题。
  - 文件的 diff 读取失败，或在你勾选 reviewed 时才到达，现在点 Retry 或等标记保存后会重新读取。以前会一直停在 `Loading…`，直到打开别的页。
  - 文件刚改动前点开整份文件，现在显示改动后的版本。以前旧内容会回到新文件的标题下面。
  - 大到无法显示的文件不再有整份文件按钮。以前会请求超过一次读取能承载的数据。
  - diff 或整份文件一次读取放不下时，滚动到末尾会接着加载后面的部分，8.5 万行的压缩文件也能一直读到最后一行。只有后面的部分确实读不到时，末尾才写 `The rest of this file is too large to show`。一次读取放不下的文件会在下一次读取时加载，不再停在 `Loading…`。
  - 在大组里往下滚，每批只读这批文件的 diff，不再把整个评审重读一遍。在 1554 个文件的分支里，每批大小约为原来的三分之一，加载快约七倍：从 834 KB、335 ms 降到 283 KB、48 ms。
  - diff 旁的文件列表只画屏幕上的行，每行宽度只量一次，上千个文件的组滚动和加载 diff 不再卡住。
  - 前面文件的 diff 还在加载时点一个文件，现在会滚到它的顶部。以前会停在另一个文件上。
  - 把窗格切到另一个 worktree 再切回来，第一个 worktree 只留一个监听，不再每来回一次多一个、每次变化都多读一遍评审。
  - 设置里选的语言或模型，在打开设置时的读取迟到后仍保持选中；agent 列表还在加载时，模型搜索框里输入的内容也不会被清掉。以前两者都会被撤回。
  - 换到另一个 worktree、失败后重试读取，或分析完成后，列表从顶部开始。以前会停在旧列表的滚动位置。
  - 路径里含 `:` 的文件，固定标题和“在视图中”的标记都正常。
  - 没有改动的范围显示 `No changes in this range`，不再显示 `No files in this group`。
- Review 栏：开着 Git 的 `log.showSignature` 时，logo 菜单也能打开了，以前会出错。菜单还会给每个尚未推送的提交标上 `↑`：以前要推送的提交超过 200 个时，有些会显示 `On origin/…`。
- Review 栏：评审还没打开就切到另一个 space，那个 space 的评审保持原样；logo 菜单还没读完就移到另一个仓库，菜单就不再弹出。以前前一个评审会替换掉新 space 的评审，旧仓库的菜单也会弹在新仓库上。
- Review 栏：窗口在后台时，文件变化不再启动 Git，回到窗口后一秒内计数跟上。已经离开的仓库有变化时，也不再让 Review 栏重新读一遍当前的仓库。
- Review 栏：未提交计数就是评审列出的文件数。暂存后又改回原样的文件不再计入，移动的文件只算一个。以前点 `1 uncommitted` 可能打开一份空评审。
- Review 面板：控件改用布局的主题色，和侧栏、菜单一致。
  - 悬停是一层很淡的文字色，和 Home 一样；打开、选中或在视图里的项用 `selected`，菜单里高亮的行也是。以前所有主题都是同一种半透明灰。
  - Re-run 和 Analyze with AI 用 `solid` 填充，和对话框的主按钮一样。以前是 `accent` 底白字。
  - 设置里 Unified/Split 等选项放在 `input` 轨道上，选中的用 `selected`，和 Custom snooze 一样。以前是灰色轨道加凸起的胶囊。
  - 在视图里的文件连成一块，只在两端圆角；相邻的测试文件也一样。以前每行各自一块。
  - 未勾选的框用 `input` 边框，和 T3 一样，在高亮行上也看得见。以前在部分主题里会消失。
- 有对话框或弹窗开着时，`cmd-w` 和 `cmd-shift-w` 关掉它，和 Herdr 自带布局一样：Go to、New、各个菜单、Settings、命令面板、Actions 编辑器等都是。以前会关掉后面的标签，或询问是否关闭。运行 `scripts/update.sh` 装上这些按键。
- 在分屏里关掉 agent 的窗格、标签里还有其他窗格时，留在该标签，由 Herdr 选剩下的窗格。agent 的程序自己结束时也一样。
- 同一个已命名标签里的两个 agent 各用自己的名字，侧栏、标签和窗格标题都一样。以前两个都显示标签名。父级旁边的子 agent 也不再用标签名。
- Lists 里，自己有 pane 的子 agent 只在父级下面显示一次。以前显示两次：父级下面一次，自己再占一行。置顶时仍单独一行。
- 右键不在标签里的终端（例如窗口里的终端）时，不再出现 Split、Zoom 和 Close pane，这些在那里用不了。
- 单独使用的 Inbox：Clear 的确认框大小随文字，和 Herdr 0.1.14 的对话框一样。以前固定 400×170。
- 窗格标题以 agent 名开头。终端地址从标题栏移到窗格的右键菜单（标题栏或终端上右键）：`Copy address` 旁边写着地址，点击即复制。名字只是程序名时（如 `Pi`、`zsh`）不再写在程序图标旁边。以前地址显示在名字前面。
- Inbox 卡片不再写 `1 sub-agent working`，和 T3 的侧栏一样不提子 agent：卡片的状态已经合并了它们。第 3 行的分支改为从中间截断，开头和结尾都看得到。

## 2026-11-08

- 新建标签开在 space 显示的目录，也就是第一个终端的目录：`+`、`cmd-t`、标签右键菜单和 New 都一样。以前开在 space 创建时的目录，所以 agent 换了目录的 space 会显示一个目录、新标签却开在另一个目录。
- 窗格标题里，终端地址和名字隔 6px，读作一个标签；目录仍在名字后 12px。以前三段都隔 12px。
- 评审窗格：
  - 分支对上游的标题按提交流向写：要推送是 `main → origin/main`，要拉取是 `origin/main → main`。以前写作 `To push: main` 和 `To pull: main`。
  - Review 栏 `↑`、`↓` 计数的悬停提示也这样写：`Review main → origin/main`。以前写作 `Review 2 commits to push`。
  - `Analyzing…` 不再带自己的转圈，窗格标题的转圈已经表示正在分析。
  - 其余转圈改用 `working` 色，和布局其他地方一致。以前跟着文字色。
  - 分组标签一行放不下时，横向滚动的标签在窗格边缘才被裁掉。以前在离边缘 16px 处就被截断，外侧还空出一条。
- 侧栏顶部照 T3：
  - Inbox 的 Search 行和 Lists 的 Spaces 标题行，和右边窗格的标题行对齐。以前低 8px。
  - 第一张卡片在 Search 下方 8px。以前要再低 10px。
  - 图标用 T3 的尺寸：顶部按钮（包括品牌栏）是 16px，品牌栏以前是 14px；机器行的 + 是 14px；折叠箭头是 12px。
  - 折叠箭头和机器行的 + 排在上面按钮的正下方，共两列。以前错开几个像素。
  - 顶部三排按钮的上下间距一样。
- 指针从一行移到下一行时，详情卡直接换成新的。以前旧卡会在新卡下面淡出，看起来会闪。
- 侧栏左上角、窗口按钮右边，照 Herdr 自带布局放了官方 logo 和名字。点它们回到 Home。悬停时和在 Home 时它们提亮，背后不加底色。原来的房子按钮已删除。
- macOS 上窗口按钮落在品牌栏的中线上，比以前高 1pt。
- 任何缩放下窗口按钮都留在这条中线上。缩放变化时，布局会更新你已安装的 `herdr-t3` 布局里的按钮位置。用别的名字另存的布局副本不改。
- 会滚动的弹窗列表（如新建菜单、跳转）在鼠标移过时不再滚动。以前指针落在只露出一半的行上，列表会把它滚进来。用方向键移动时，列表仍会滚到高亮的行。
- README 精简了，只讲这是什么、怎么安装、怎么上手。功能、快捷键、更新和已知限制在[使用指南](docs/user/guide.zh-CN.md)里，可选扩展在[单独的页面](docs/user/extras.zh-CN.md)。
- Inbox：
  - Settle 后点 Undo，agent 回到 Active 里原来的位置。不管用哪种方式 Settle、在哪个窗口点 Undo，都是这样。
  - 点 Undo 立即生效。以前最多要等 1 秒。
  - 对已 Settle 的 agent 按 `cmd-shift-s`，它排到 Active 顶部，和点撤销箭头、拖出 Settled 一样。
  - Settle 置顶的卡片会立即取消置顶。Settle 失败时，置顶放回原位。
  - 慢速远程机器上，Settle 不会再被迟到的旧写入撤销。
  - 后台窗口不再清掉到期的 Snooze，你回来时 `Woke` 还在。
  - Clear 的确认框标题是 `Close 2 terminals?`，和关闭标签一样。
  - Settle 按钮的提示只在当前查看的卡片上显示 `cmd-shift-s`，因为这个键只作用于这张卡。这张卡 Settle 后，它的撤销箭头也显示这个键。
  - 撤销箭头的提示改为 `Un-settle`，和拖动标记一致。
- Lists：
  - 用图钉按钮取消置顶后显示 `Unpinned, Undo`，和 Inbox 一样。Undo 把置顶放回原位。
  - 再点一次排序按钮会关闭菜单，和其他打开弹窗的按钮一样。
  - Spaces 查 git 信息时不再扫未跟踪文件，大仓库的磁盘开销少很多。
- 拖动 space 或标签时，按 Esc 放回原处，和 Inbox 一样。
- Herdr 有时会显示一个你没选的标签，比如程序自己退出时。这会清掉那里未读的 done 或 `Woke`，布局随后把它们还回去。还回去失败时只提示一次，并继续重试。以前失败时没有任何提示。
- 菜单和键盘：
  - 右键菜单一次只亮一行。Enter 执行亮着的那行，不再默认执行第一行。
  - 右键菜单支持 Home、End 和输入行首字母跳转。
  - Actions 菜单打开时没有高亮，刚打开就按 Enter 不会执行任何动作。
  - 右键菜单和 Actions 菜单里，指针离开一行就清掉它的高亮。
  - Tab 能走到 Review 栏的计数和 logo。
  - Tab 能走到新建菜单（New space、`← Spaces`）和跳转（New tab）的底部按钮。New space 的选机器步骤不再必须用鼠标。
  - 新建菜单的编号提示按平台显示：macOS 上是 `⌘1`，其他平台是 `Super+1`。
- Review：
  - 在设置里改语言、agent 或模型，只保存这一项。不会再撤回别的 Review 窗格里或刚才做的修改。
  - 快速勾选再取消“已审”，以最后一次点击为准。
- `scripts/update.sh` 不再把 mod 的测试文件装进 App 目录，并删掉旧版更新留下的。

## 2026-11-07

- 同一 core 的另一个窗口现在能认出已有的 Home，不再另建一个、并把原来的当作项目列出来。Home 看起来没有变化；你自己叫 Home 的 space 不会被认作它。
- `scripts/update.sh` 用一条命令更新已安装的布局：覆盖布局和 mod，合并 `keys.json` 并说明替换了哪些键，保留聚焦边框颜色、主题、Review 和主题导出的块。README 的「更新」一节改为只讲这个，旧的手动步骤已删除。
- 关掉正在看的 agent 时，如果它是所在 space 唯一的标签，现在会直接回到 Home。以前会先短暂显示别的 space 的标签，可能让那里的 agent 丢掉未读的 done。
- core 拒绝写入时，Settle 或 Snooze 不再留下 `Settled, Undo` 提示；Undo 写入失败时，提示也会保留，可以再点一次。
- Review 窗格的弹窗用 Esc 关掉后，再点按钮能立即打开，以前会有一小会儿点了没反应。
- Herdr 丢掉鼠标离开事件时，Spaces 里机器分组的标题不再一直亮着。

## 2026-11-06

- 整个布局的圆角、边距、尺寸和字号现在都照 T3 Code，同一种用途只有一个值。
  - **弹窗**：菜单行高 28、圆角 4、字号 14。New、Go to、Actions 编辑器、Custom snooze 和关闭确认按 T3 的对话框和命令面板绘制，圆角 16，底栏、键帽和 × 按钮也一样。
  - **侧栏**：按钮是 T3 的 28px；卡片、行和收纳区用它的间距；Inbox 顶栏 48px，Spaces 标题和它对齐；底栏 44px。
  - **工作区**：`+` 和窗格按钮 24px、圆角 8；Home 的键帽照 T3；标签栏的控件按 T3 分组。
  - **Review**：Review 栏的控件、窗格顶栏、commit 列表、设置和文件树用同样的数值。打开设置子页不再让窗格渲染失败，Collapse test files 也有图标了。
  - **菜单照 T3 下垂**：Snooze 放得下时和时钟右缘对齐，放不下时翻到左缘、向右伸出侧栏；排序菜单从按钮下方打开，右缘对齐。关闭确认和 Delete 是红色，字段标签用正文颜色。
  - **更新**：复制 `mods/t3-*` 和 `layouts/herdr-t3.*`，用 Review 的话再复制扩展，并删掉已移除的文件（`rsync -a --delete`）。单独发布的 `t3-actions` 现在也包含关闭确认。
- Inbox 空间筛选的弹层改成 T3 和布局其他弹窗的尺寸：圆角 8、内边距 4、带阴影，行高 32 且紧贴排列（之前行距 34），搜索框也更矮。搜索文字照 T3 距图标 20px，因此比名字靠左 4px，仍在按钮左缘以内。
- 切到被 zoom 藏起的 pane 时，现在会直接显示它：zoom 移到这个 pane，旁边的 pane 继续隐藏。以前卡片亮了但画面还停在原来的 pane，键盘也失效，被 zoom 的 agent 还会丢掉未读的 done。通知和外部 `agent.focus` 仍会晚一帧修正，done 会还回来。
- Lists 和 Inbox 现在用同一套规则，只是组织方式不同：按项目，或按注意力。
  - **关闭和返回，Lists 也一样**：关掉正在看的 agent 回到 Home，关掉其他标签回到你原来的标签，回到一个 space 时显示你离开时的标签。
  - **`cmd-]` 和 `cmd-[`** 按侧栏的顺序走顶层 agent，到两端停住，Lists 下以前会绕回去。Inbox 走它画出来的行；Lists 也走折叠的组。
  - **Settle 到处生效**：`cmd-shift-s` 在 Lists 和隐藏侧栏时都能用，并回到 Home。已 Settle 或 Snooze 的 agent 在 Lists、标签、窗格标题和 Go to 里都不再显示 done 圆点；在 Lists 里它留在原位，显示为 idle。
  - **隐藏侧栏后模式继续生效**：按键继续按该模式的行走，这些行隐藏时也保持最新；`Settled, Undo` 显示在标签栏 5 秒。
- Review 属于 space，因为多个 agent 共用它的工作树。
  - **每个 space 一个**：Review 栏会跳到已开着的那个，在别的标签也一样，不再新开。`Open in` 决定新开时的位置。以前每个标签各开了一个 Review 窗格的，把多余的关掉：Review 栏优先用当前标签里的那个。每个 Review 都有 Inbox 卡片，分屏也有，焦点在它上面时点亮。
  - **Settle Review 会返回**：关掉或 Settle 正在看的 Review，回到打开它之前的地方，不去 Home，因为看完通常要回去跟 agent 说话。
  - **Review 栏只统计和打开**：`3 uncommitted │ 5 ahead of main │ ↑2 │ ↓1 │ logo`。计数增减时 logo 不动；计数不再有颜色（颜色在这里表示 agent 状态），窄窗口用图标区分。logo 菜单只用来选 review 什么。
  - **切换在窗格里**：`‹ Commit 2 of 5 ›` 和这份 diff 的 commit 列表移到了窗格自己的顶栏。
  - **Analyze automatically 只对点计数生效**：从菜单选择或切换 commit 不再触发付费分析。
- 关闭标签不再消耗旁边 agent 未读的 done。程序结束、space 关闭或 Send back 时，Herdr 会短暂显示相邻标签，以前这会把它标成已读；现在离开后会恢复成未读，被清掉的 Woke snooze 也会回来。右键菜单的 Close（标签和窗格）改为和 × 一样先确认、先离开，用的是 Herdr 菜单的副本（`t3-menu`）。
- 键盘模式不再卡住：以前关掉持有它的部分，或在单独停靠 Inbox 时在键盘模式中退出，之后点卡片和行会把键盘从终端抢走。Inbox 隐藏时菜单还开着，也不再让模式一直保持。
- 再次点击打开弹窗的按钮，现在会关闭弹窗，不再关了又开：Actions ▾；Inbox 的 Search、New tab、New space；Spaces 的 New tab、New space；Home 的 Go to、New tab。
- Review 面板的设置和折叠菜单可以用键盘操作，和其他弹窗一致。Model 页打开后可以直接打字，Enter 选中高亮的行；悬停会移动高亮；↑/↓ 能到 Default 和自定义模型。Language、Agent 页和折叠菜单支持 ↑/↓、Home、End、打字、Enter 和 Space。折叠菜单或分析状态开着时，`j`、`k`、`r`、`f`、`c`、`s` 不再作用到下层的 diff。
- Custom snooze 的日历支持方向键。以前在日期或翻月按钮上按 Enter 只会关掉日历，现在和点击效果相同；日历打开时定位到已选日期。
- Agents 分组的箭头和 Review 分组的类别图标，在指针离开事件丢失时不再一直亮着。
- Herdr 不是活动窗口时悬停也能正常工作：卡片的控件、提示和详情卡会留在屏幕上，不再闪一下就消失。
- 修复了整个布局里过期或互相矛盾的状态：
  - **隐藏侧栏时**：已 Settle 的 agent 有新工作会计入开关，done 圆点也会显示；`cmd-shift-b` 和 `cmd-shift-s` 正常工作或不响应，不再报错（请改你的按键，见「更新」）。Inbox 或 Lists 没显示期间结束的 agent，保持真实的顺序和时间。
  - **Inbox**：把已置顶且 Snooze 的 agent 拖出来只唤醒，保留置顶；Undo 不再丢掉之后新加的置顶；很快按 Undo 不再闪烁；拖动在收不到离开事件时也能结束，任何缩放下都跟手。
  - **Lists**：在 worktree 里 `cd` 不再打乱 space 顺序和 `ctrl-N`。用别的方式连上的机器会恢复显示。临时机器显示真实状态，机器状态立刻更新。拖出窗口的行会回到原位。`git status` 跑得更少，一台挂起的机器不再拖住其他机器。
  - **标签和 Home**：用键回到某个 space，显示你之前所在的标签，不再是 Herdr 选的邻居。Go to 的 Back 可以跨标签。在 Home 取消关闭不再改动布局，启动时也不会多建一个 Home。拖动中标签发生变化时，不再选错或移错。
  - **键盘**：关掉所在窗格会结束键盘模式，第一次显示 Lists 或 Inbox 不再中断它。
  - **Review**：Retry 不再让窗格卡死。关掉 review 窗格后，Review 栏不再显示计数和步进。关掉自动分析对所有窗格立即生效，别的窗格不会再启动付费分析。daemon 死掉时显示失败，不再一直转圈；窗口在后台时分析结束，标记保留到你回来。
- 所有弹窗列表的移动方式统一了。Inbox 空间筛选、Actions 菜单和 Review 面板的模型列表里，↑/↓ 现在让高亮始终可见，不再跑出列表底部；New 和 Go to 里悬停一行就会高亮它，滚轮也会带着高亮走，和其他菜单一致。排序菜单没有高亮时按 ↑ 现在会到最后一行。
- Home 默认页现在是三个按钮：Next agent、Go to 和 New tab，并标出各自的按键。New tab 取代了 New space，后者在这里只会在主目录新建一个 space。Next agent 没有可去之处时会变暗。
- 隐藏侧栏时 `cmd-]` 和 `cmd-[` 也能用，和 Lists 一样按 Herdr 的顺序走。它们现在是 `t3-tabs.next` 和 `.prev`：请在你的按键配置里修改（见「更新」）。
- Inbox 空间筛选的弹层照 T3 从筛选按钮左缘展开；搜索文字之前会超出按钮。
- 显示 Inbox 时，标签栏不再和侧栏抢注意力：只放当前 agent、它的子 agent 和不含 agent 的标签（在这些标签里时，你最后看的 agent 留在最左），不显示状态标记。`cmd-1…9`、上/下一个标签的键和滚轮按显示的标签走（请把新按键加进你的配置，见「更新」），关掉当前 agent 后回到 Home。关掉不含 agent 的标签会回到你刚才所在的标签，不再落到右邻，旁边 agent 未读的 done 也不会被消耗。Lists 不变。
- Settle 或 Snooze 当前查看的 agent 后，现在会回到 Home：一个只显示后续按键的安静页面，不再把你带到下一张卡片。在这里按 `cmd-]` 打开最上面的卡片，Undo 能带回刚才的 agent。`cmd-shift-h` 或新的房子按钮可随时进入。它不占 space 序号（请把新按键加进你的配置，见「更新」），也能分屏放入任意 mod 或程序。
- 焦点在一个旁边没有 agent 的 mod 窗格上时，agents 列表不再点亮第一个 agent。
- Spaces 和 Agents 现在和 Inbox 一样有动画。折叠、排序、新建或关闭 space、agent 结束时，行在 150ms 内滑动和淡入淡出，大多数情况以前是瞬间跳变。
- 拖动 space 时行会抬起跟随指针，列表在落点让出位置，不再只画一条线；checkout 会带上展开的 worktree。
- Lists 和 Inbox 的行有了按下反馈，Lists 的折叠箭头交叉淡变。
- 悬停提示和详情卡不再卡在屏幕上；窗口不活动时也不再弹出。
- 指针移进卡片的 Snooze 菜单时，Settle 不再消失，时钟和菜单也不再跳动：菜单开着时卡片保持悬停的样子。
- 在行内控件之间移动时，详情卡不再闪烁：指针离开控件后卡片就回来，在行的其他位置照常显示。
- 悬停提示和详情卡淡入淡出时会滑动 4px，不再突然消失：离开提示、移到行内控件、换到下一行，都会淡出。

- New、Go to 和 Actions 编辑框打开时直接显示内容；原来的淡入会让它们先空白一下。
- 子 agent 行有了自己的详情卡，父行的卡片不再停留在它旁边。
- 关掉 checkout 后，它的 worktree 不再散开。checkout 没开且有两个以上时，它们折叠在一行代表仓库的暗色行下：点击打开 checkout 并由它接替这一行，箭头负责折叠。折叠状态按仓库保存；折叠后仍显示当前所在的 worktree。
- Lists 的外观和交互照 T3 的侧栏，仍保留 Herdr 的 Spaces 和 Agents 两栏。Agent 行高 36px，不需要关注时变淡（工作中的 70% 不透明度），时间和置顶按钮交叉淡变，悬停显示详情卡。按 space 分组时，分组头照 T3 的项目文件夹：space 标记和名字，只在折叠时显示数量和状态点，右键打开 space 菜单。折叠的分组仍显示当前查看的行，查看被折叠的子 agent 时点亮父级。重排时行会滑动。Spaces 行高 32px。收纳区标题和机器行 32px；排序菜单淡入，按键或指针到达前不高亮。
- 标签的悬停卡片不再挡路：指针移到 `×` 时收起；名字完整显示又没有状态要说时不再弹出。`×` 有自己的 `Close tab` 提示，500ms 后出现。
- `t3-theme-export` 不再丢失写入期间发生的颜色变化；导出改为 `{ name, colors }`，去掉没人读的 `light`。请同时更新 `pi-herdr-theme`。

## 2026-11-05

### 按 T3 的数值绘制

- Lucide 图标描边 1.75px，同 T3 的 CSS 把 Lucide 的 2px 调细。每个 mod 都用自己的副本，Herdr 自带的那些也一样；只有加载转圈不是 Lucide，仍用自带的。
- Inbox 的密度和 T3 侧栏一致：已 Settle、已 Snooze 的行和 Show more 为 36px，收纳区标题 32px、数量用常规字重，卡片内边距 6、圆角 6。
- 撤销提示条放在侧栏底栏，同 T3，不再遮挡列表：显示 `Settled,`（或 `Settled 2,`）和 `Undo`；空间不够时截断摘要，`Undo` 始终显示。单独停靠、没有底栏时，Inbox 仍在第一个收纳区上方显示。
- Custom snooze 的时长改用带 − / + 的数字字段，单位用下拉选择，同 T3 的对话框。
- Snooze 菜单、New、Go to 和 Actions 编辑框改为淡入。T3 同时从 98% 放大，Herdr 做不了缩放动画。
- Inbox 顶栏的 Search 尺寸照 T3 的搜索框：32px 高、16px 图标。
- New 和 Go to 的搜索框、底栏内边距照 T3 的命令面板。
- Actions 编辑框改为 T3 的 512px 对话框，高度随内容；Actions 菜单行 28px，编辑按钮 24px。
- 关闭确认改用 T3 的措辞：`Close terminal "<名字>"?` 和 "This stops the running process and clears its history."；标签里有多个在运行时为 `Close 2 terminals?`。
- 标签要移动 6px 才开始拖动，同 T3；不到 6px 松手时选中按下的那个标签。
- 键盘焦点照 T3 的 focus-visible：用 `pane.go` 移到 Inbox、Spaces 或 Agents 后进入键盘模式，Tab 走遍侧栏、标签栏和窗格标题栏的控件，当前控件有 2px 内描边；键盘落在某行时，该行悬停才出现的控件也会出现；Enter 或 Space 触发。菜单支持 Home、End，没有搜索框的菜单还支持 T3 的字母 typeahead。鼠标操作不变：点击后键盘仍留在终端。`pane.go` 向左走到边缘时现在会进入侧栏。
- 更新：用 `mods/t3-*` 各文件夹覆盖已安装的；用 Review 的再复制 `extras/mods/review` 和 `extras/mods/pulls-review`。

### 图标统一为 Lucide

- 布局和 Review 扩展的图标都换成 Lucide，和 T3 Code、shadcn/ui 一样，同一套网格。改动的有搜索、机器图标、侧栏开关、窗格标题栏的分屏/缩放/关闭，以及 Review 的 Phosphor 图标（含分类图标）；程序图标、Review 的文件图标、Windows 窗口按钮和加载转圈不变。
- 更新时：覆盖已安装的 `mods/t3-*`，用 Review 的话再覆盖 `extras/mods/review` 和 `extras/mods/pulls-review`；遗留的旧图标（`review/ph/`、`t3-pane/split-*.svg`）可以删掉。

### 对齐

- 侧栏行和卡片里的按钮悬停只变亮、不加底色，和 T3 一致：Inbox 的时钟、Settle、撤销和 Wake，以及 Lists 里机器行的 `+`、worktree 和子 agent 的折叠、图钉；Snooze 菜单打开时时钟同样只是变亮。栏、标题行和标签的 `×` 保留底色，也和 T3 一致。
- 分组标题统一成一类，照 T3：Agents 列表的分组和 Inbox 的 shelf、Spaces 的机器行一样，12px 淡色标签，数量和箭头放在最右（展开朝下、折叠朝右），箭头和状态标记同列，悬停整行时变亮。分组标签不再用状态色。
- 窗格标题的图标和第一个词对齐到第一个标签的图标和文字，也和终端正文同列。
- 标签栏的 `+`、窗格最后一个按钮和状态标记同列，距窗口边缘 10px，和品牌栏按钮一致。`+` 改为 26px，与 recipe 写的一致。
- Lists 里，checkout 的折叠箭头和标题栏最后一个按钮、状态标记同列；折叠箭头统一为 12px；`New space here` 按 space 行排版。
- 更新：复制 `mods/t3-pane`、`mods/t3-tabs`、`mods/t3-spaces`、`mods/t3-agents` 和 `layouts/herdr-t3.json`。

### 新建：space 建在哪台机器，只有一条规则

- 侧栏的 New space 在机器多于一台时先问建在哪台，Inbox 和 Lists 都一样，和 New 菜单原有的行为一致。`cmd-n` 仍然不问，直接用当前 space 的机器；机器行的 `+` 用该行的机器。
- Spaces 标题栏和 Inbox 顶栏有同样的两个按钮：New space（`folder-plus`，原来是 `+`）和 New tab（先选 space）。
- 更新时：复制 `mods/t3-spaces`、`mods/t3-inbox`、`mods/t3-new-menu` 和 `layouts/herdr-t3.json`。

### 跳转：程序，以及回到上一处

- `cmd-p` 和 Inbox 的 Search 打开布局自己的跳转（`t3-picker`，改自 Herdr 的 picker），画法同新建菜单：T3 的命令面板，两行的行带 space 标记、程序和状态标记，底部是按键提示。每个窗格一行，名字和图标与窗格标题、标签一致，不再按标签列出 Herdr 自己的标签名：输入 `lazygit` 回车，就跳到那个窗格，不管它旁边有没有 agent、在哪个 space。标签名只有你命名过才参与搜索。ctrl+d 关闭这个窗格，有程序在运行时先确认。
- 第一行回到你上次从这里跳走前的窗格，打开时就选中它，所以 `cmd-p`、回车就能来回切换。
- Pi 退出后，终端不再沿用旧的 Pi 会话名：在原处启动的 lazygit，标签和窗格标题都显示 lazygit。
- 更新时：把 `mods/t3-picker` 也复制过去，并把 `"cmd-p": "mod.open:t3-picker"` 加进 `layout:herdr-t3` 的快捷键。

### Inbox：找回 review

- 独立标签里的 review 和 agent 一样有卡片：分析时在 Working，结束后回到 Active 顶部。从任何 space 点它都能回去，`cmd-]` 和 `cmd-[` 也会走到它。Settle 就是关闭，已审标记和分析结果都会保留，可以从 Review 栏重开。
- agent 旁边的 review 获得焦点时，点亮那个 agent 的卡片，快捷键从它继续走。
- Review 栏的菜单分成 Commits 和 Branches 两页，点击或按 Tab 切换，两者不再混在一起。分支行显示最后一条提交、比默认分支多几个提交和时间；悬停时出现和提交一样的卡片，另外列出作者、与上游的差距，以及它检出在哪个 worktree。
- 退出 Herdr 时正在分析的 review，重启后不再一直转圈到你打开它：Review 栏启动时清掉这个状态，还在跑的分析几秒内会重新显示。

### 动作和 Review 成为独立 mod

- 动作移出 `t3-tabs`，成为单独的 mod `mods/t3-actions`，随布局一起提供，也[单独发布](https://github.com/JinJieBeWater/herdr-t3-actions)给其他布局用。它属于更新时要覆盖的 `mods/t3-*`；已有的动作会保留。
- 单独发布的 Inbox 仓库改名为 [herdr-t3-inbox](https://github.com/JinJieBeWater/herdr-t3-inbox)，和里面的 mod 同名；旧的 herdr-t3-focus 地址会自动跳转过去。mod 仍叫 `t3-inbox`，已装的不受影响。
- pulls.review 扩展改成 Review 栏（`extras/mods/pulls-review`）和评审窗格（`extras/mods/review`），配合 [pulls.review fork](https://github.com/JinJieBeWater/pulls.review/tree/multi-repo) 的 `jin.review` 使用；也[单独发布](https://github.com/JinJieBeWater/herdr-pulls-review)了一份。它仍是可选的，见 README 的可选扩展。

### 视觉

- 悬停提示和 T3 一样在控件上方打开，卡片上的提示不再挡住标题。上方放不下的（品牌栏、标签栏及其中的 Actions 和 Review 栏、Inbox 筛选）仍在下方打开。
- 标签照 T3 的面板标签：24px 高，放得下时显示完整名字。放不下时最长的先让步，当前标签降到 240px、其他降到 144px，再放不下就滚动，并保持当前标签可见。名字很短的标签至少 96px，`Pi` 这样的标签不再只有一条。
- 侧栏底栏改成一排图标按钮。
- 新安装时先显示 Inbox。
- 悬停标签时图标不再变化：`×` 改到标签末尾，盖住状态标记，悬停提示里加上状态文字。这里和 T3 不同，T3 是图标变成 `×`。每个标签都为这个位置留出宽度，悬停时宽度不变。
- Active 为空时留白，和 T3 一样，不再显示 `Nothing needs you.`。只有整个列表为空才居中提示；筛选后没有内容时，提示里会写出空间名。
- 窗格背后改用和标签栏相同的 `chrome`：在 `canvas` 不同色的主题里，窗格上方不再露出一道 2px 窄条。Herdr T3 自带主题的外观不变。

### 交互

- 悬停标签时，图标变成 ×，并用一个安静的悬停提示显示完整名字，时机与 Inbox 行一致。
- 工作区窄于 1024px 时，动作和 Review 栏收成图标和数字。
- mod 窗格可以给所在的标签和窗格标题栏提供标题、图标和状态；评审窗格就这样显示分析状态。
- `cmd-]` / `cmd-[` 照 T3 在 Inbox 里走：按画出来的行的顺序，到两端停住；折叠的区只算当前查看的那一行。显示 Lists 时照旧用 Herdr 的 `agent.next`。更新后，在 `keys.json` 的 `layout:herdr-t3` 分区加上 `"cmd-]": "t3-chrome.next"` 和 `"cmd-[": "t3-chrome.prev"`。
- **Snooze**，照 T3：鼠标移到卡片上，点时钟打开菜单（In 1 hour、In 3 hours、This evening、Tomorrow、Next week、Custom…）。agent 进 Snoozed 收纳区等待，到点回到原位并标 `Woke`；需要你时会提前出现，撤销、Wake 或把它拖出收纳区都能立刻叫回。
- 已置顶的卡片也能 Settle，和 T3 相同：Settle 会取消置顶，Undo 放回原位。
- 查看没有自己行的子 agent 时，点亮它父 agent 的卡片，Settle 也作用在这张卡片上。
- 从别处切到被 space 筛选隐藏的 agent 时，筛选会放宽为全部 space。
- 关闭标签或窗格时，里面有程序在运行就先确认，空 shell 直接关闭：包括 × 和 `cmd-w` / `cmd-shift-w`。更新后，把仓库 `keys.json` 里的 `cmd-w`、`ctrl-alt-shift-x`、`cmd-shift-w`、`ctrl-alt-x` 四行加进你的 `layout:herdr-t3` 分区。Agent 和右键菜单的关闭不变。

### 修复

- 折叠或展开收起区时，区标题和行一起滑动，卡片不会再从它上面滑过。
- 撤销提示条里的 Undo 改成中粗，悬停时加下划线，和 T3 一致。
- 窗格标题栏里的长名字会用满标题栏的空间，不再止于 260px。

## 2026-11-04

一大堆修复和视觉打磨，更贴近 T3 Code。

### 远程机器

- **添加机器**：侧栏底部 Settings 那一行末尾的服务器图标，Lists 和 Inbox 里都有。
- **重连**：重建过的机器会显示 Connect，用原来的名字重新配对；配对失败会留在列表里并写明原因。
- 机器标题上的 `+` 和 New space there 会在那台机器上新建 Space，本机也一样。
- 其他机器上的 Inbox 卡片带服务器图标，悬停显示机器名，和 T3 一样。
- New 菜单会标出远程 Space，新建 Space 时先问建在哪台机器上。
- Space 图标在它所在的机器上查找。

### 视觉

- Space 显示仓库自己的 favicon；没有的话，按名字从 T3 的 18 种颜色里取色，在同色浅底上显示首字母，不再是实色方块上的白色首字母。中文名显示第一个字。
- Inbox 里需要你处理、已完成或正在看的标题会亮起，其余变暗。
- 卡片的程序图标和机器图标放到第三行末尾，标题独占一行。
- 已 Settle 的条目开头显示项目图标。
- 悬停按钮时，图标和文字一起变亮。
- 窗格按钮不再把标题栏挤动。

### 交互

- 所有图标和控件悬停都会显示 T3 风格的提示，带快捷键和补充说明；靠近窗口底部时向上弹出。
- 悬停 Inbox 条目，旁边会淡入它的详情，条目上的时间和按钮交叉淡入淡出。
- Inbox 条目会滑到新位置，新条目淡入、移除的淡出；拖放松手后从松手处滑回。
- Settle 和 Unpin 之后显示撤销提示，持续 5 秒。
- New 菜单改成 T3 命令面板的样式：只列 Space，列表跟着高亮项滚动，New space 和快捷键提示放在底部。
- 菜单、对话框和拖动行为统一：每个菜单都能用方向键，Clear 通过 Herdr 自带的确认框确认，拖动中的标签页变半透明，指针离开即结束拖动。

### 修复

- Space 的顺序和 `ctrl-N` 跟随嵌套显示，挂在主仓库下的 worktree 和快捷键顺序一致（来自 Herdr 官方 spaces mod 的修复）。
- 关掉 Clear 的确认框后，按钮不再一直亮着。
- pulls.review 扩展：不再弹出 Opening… 提示。

### 移除

- agent view。更新后从 `keys.json` 删掉 `"cmd-shift-a": "t3-tabs.view"`。
