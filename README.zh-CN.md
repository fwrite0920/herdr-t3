# Herdr T3

[English](README.md) · 中文

给 [Herdr App](https://herdr.dev) 用的一套布局：同时开着很多 agent，只看需要你的那几个。

![Herdr T3](preview.png)

## 为什么做它

> It's so nice to have 14 threads running and zero visible. Why let working threads get in the way of things that need your attention?
>
> —— [Theo](https://x.com/theo/status/2114131018575962496)

我在 T3 Code 里用过这种工作方式：在跑的看不见，需要我的才出现，看完收起，有新动静它自己回来。我想在 Herdr 里也这样工作，所以把 T3 Code 的 Inbox 和外观搬了过来，并让它适应 Herdr 的标签、窗格和多台机器。

## 功能

- **Inbox 和 Lists**：两种侧栏，一键切换。Inbox 按什么需要你来排，带 T3 式的 Settle 和 Snooze；Lists 按项目排 space，agent 按优先级或按 space 分组，不带 Inbox 的 Settle 和 Snooze。
- **Home**：收起正在看的 agent 后，回到一个安静的页面，不会自动跳到下一张卡片。下一步看什么由你决定。也可以在设置（`cmd-shift-,`）里改成跳到下一张卡片，或者把 Home 换成终端或你自己的 mod。
- **同一个名字，同一套标记**：卡片、列表、标签和窗格标题用同样的方式给终端取名、标状态。
- **跳转**（`cmd-p` / `ctrl-shift-p`）：按名字跳到任何窗格，agent 和普通程序都行。
- **全局搜索 Better Search**（`cmd-alt-p` / `ctrl-alt-p`）：一个弹窗搜遍所有标签、Agent（`@`）、命令（`>`）、仓库文件（`/`，直接联动打开右侧 `t3-files` 面板）、Space（`~`）和 Agent 历史输出（`?`），支持快速预览以及直接向 Agent 发送消息或递交文件。
- **动作**：类似 T3 Code 的运行按钮，运行你自己的命令，在新标签或分屏里。
- **窄标签、带框窗格**，照 T3 Code 的外观。
- **其他机器**：它们的 space 按机器分组，Inbox 卡片带机器标记；Lists 中悬停 Agents 行查看机器名。
- **Files 与终端路径直达**：在窗口右侧面板中以**上下分栏**只读浏览 space 文件夹：上方全宽文件树与 `Files | Text` 搜索（支持路径模糊搜索 + `:line[:col]` 行号定位，以及基于 ripgrep 的只读全文检索、区分大小写/正则开关和 `@path:L<line>` 一键递交 Agent；可拖拽分隔线调高、未打开文件时自动撑满整高、打开文件后可一键收起实现全高阅读），下方全宽代码 / Markdown / 图片预览；打开多个文件时自动出现最近文件快捷切换标签，并在顶栏提供一键 Mention、复制路径、VS Code 打开、换行与关闭按钮。在终端中 Cmd/Ctrl-Click 任意项目内文件路径（如 `src/app.ts:42:7`、`src/app.ts#L42`）可直接在此打开并定位到该行（`t3-links`）。切换标签时面板不动，换到别的 space 时跟着换；隐藏时停止刷新，每页只缓存最近三个 space 的完整数据。
- **Sessions（巡检与会话）**：右侧面板内置的实时 Agent 遥测与历史浏览器。支持 Google Antigravity、OpenAI Codex、Oh-My-Prompt、Pi 等多 Agent 协议；呈现 2x2 HUD 仪表盘（上下文余量/告警、缓存命中率、累计/当轮费用、速度与延迟）、Token 四色动态构成、实时调用动态流；展开工具库时高亮已调用的工具（翡翠绿 `ACTIVE` 徽标与独立“已调用”过滤）；自动识别当前主机（LOCAL / WSL / 远端 SSH），切端连续累计运行时长不归零；全新的历史会话浏览器支持多 Agent 分类切换、时间段分组与一键终端恢复。
- **Git 雷达（`t3-changes`）**：面向多 Agent 工作流的只读项目追踪与一键 Agent 交接视图。顶栏展示当前分支、上游 `↑`/`↓`/`synced` 状态、冲突提示与只读 Fetch；下方切换 **Changes**（严格分离暂存与未暂存的语法着色/行内词对比 Diff、可拖拽上下分栏、列表/树状视图、自动换行、`j/k` 翻看、单文件历史跳转与 `@` 递交 Agent）、**Log**（标记 `↑ local` 未推送提交、回车全库检索 `path:`/`author:`/关键词/SHA、可拖拽分栏与提交 Diff 检视）以及 **Branches**（点击 Worktree 直切 Space、点击任意本地/远程分支只读查看该分支 Log 而不改动工作区、只读查看 Stash 着色 Diff）。
- **Review**（可选）：同一个面板的另一页，看当前 worktree 待评审的内容。Files 和 Review 各记文件、阅读位置、换行和树宽，切页恢复各自的状态。

每项的详细说明见[使用指南](docs/user/guide.zh-CN.md)。

## 安装

### 方式一：一键脚本安装 / 更新（推荐）

克隆仓库并运行更新脚本：

**macOS / Linux**：
```sh
git clone https://github.com/JinJieBeWater/herdr-t3.git
cd herdr-t3
./scripts/update.sh
```

**Windows**（PowerShell / Git Bash）：
```pwsh
git clone https://github.com/JinJieBeWater/herdr-t3.git
cd herdr-t3
& "C:\Program Files\Git\bin\sh.exe" ./scripts/update.sh
```

脚本会自动完成：
1. 将所有内置 mod（`mods/t3-*` 与 `mods/better-search`，包括 `t3-sessions`、`t3-inbox`、`t3-agents`、`t3-tabs`、`t3-pane`、`t3-chrome`、`t3-files`、`t3-changes`、`t3-tools` 等）完整同步至 Herdr 配置目录。
2. 安装 `layouts/herdr-t3.json` 布局文件和矢量图标。
3. 安全合并快捷键 `keys.json`（保留你现有的个性化快捷键映射）。
4. 完好保留你的置顶、已收起卡片、动作按钮、自定义主题和聚焦边框。

---

### 方式二：手动安装

如果希望手动放置文件，请找到你的 Herdr App 用户配置目录：
- **Windows**：`%USERPROFILE%\.config\herdr-app\`（即 `C:\Users\<你的用户名>\.config\herdr-app\`）
- **macOS / Linux**：`~/.config/herdr-app/`

1. **安装布局**：将仓库中 `layouts/herdr-t3.json` 和 `layouts/herdr-t3.svg` 复制到配置目录下的 `layouts/` 文件夹中。
2. **安装 Mods**：将仓库中 `mods/` 下的所有 `t3-*` 文件夹整目录复制到配置目录下的 `mods/` 文件夹中。
3. **合并快捷键**：将仓库中的 `keys.json` 合并进配置目录下的 `keys.json`（如无该文件直接复制即可）。

---

### 启用布局

安装完成后：
1. 打开 **Herdr App**。
2. 按 `Cmd-K`（macOS）或 `Ctrl-K`（Windows）打开命令面板，输入并执行 `layout`，选择 **Herdr T3**（或点击窗口顶部的布局切换器图标选择 `herdr-t3`）。
3. 界面立即切换到 T3 风格，右上角面板选择 `Sessions` 即可查看会话巡检仪表盘与历史记录。

> **环境依赖**：
> - Herdr App 及其命令行工具 `hc`。
> - [Node.js](https://nodejs.org/)（会话遥测、多 Agent 上下文计算与历史记录实时解析依赖 Node.js 执行）。
> - 自动化安装脚本依赖 `jq`、`rsync` 和 `sh`（Windows 用户建议通过 Git for Windows 自带的 `sh.exe` 运行）。

只想要 Inbox？它也单独发布了一份：[herdr-t3-inbox](https://github.com/JinJieBeWater/herdr-t3-inbox)。

## 快速上手

1. `cmd-shift-b`（或侧栏右上角的按钮）在 Inbox 和 Lists 之间切换。
2. 在 Inbox 里，鼠标移到已结束的卡片上，点 `✓ Settle` 把它 Settle；有新工作时它会自己回来。`cmd-shift-s` Settle 当前查看的 agent 并回到 Home。
3. 在 Home 按 `cmd-]` 打开最上面的卡片，可以逐张处理。
4. 鼠标移到卡片上，点时钟，可以把它 Snooze 到你选的时间。

拖动、划过多行、置顶等用法见[日常用法](docs/user/guide.zh-CN.md#日常用法)。

## 快捷键

| 快捷键 (macOS / Windows) | 作用 |
| --- | --- |
| `cmd-shift-b` / `ctrl-shift-b` | 侧栏在 Inbox 和 Lists 之间切换 |
| `cmd-shift-s` / `ctrl-shift-s` | Settle 当前查看的 agent 并回到 Home，已 Settle 的则取回 |
| `cmd-]` / `ctrl-shift-]`、`cmd-[` / `ctrl-shift-[` | 按侧栏的顺序到下一个或上一个 agent |
| `cmd-ctrl-left` / `ctrl-alt-left`、`cmd-ctrl-right` / `ctrl-alt-right` | 跨 space 在最近访问过的标签与窗格间后退／前进（亦支持 `Alt + 鼠标侧键`） |
| `cmd-p` / `ctrl-shift-p` | 跳到任一窗格 |
| `cmd-alt-p` / `ctrl-alt-p` | Better Search 全局搜索（标签、Agent、命令、文件、Space、输出） |
| `cmd-shift-h` / `ctrl-shift-h` | 回到 Home |
| `cmd-shift-,` / `ctrl-shift-,` | 布局的设置 |
| `cmd-alt-b` / `ctrl-alt-b` | 打开或关闭 space 面板，停在上次的页面 |
| `cmd-shift-g` / `ctrl-shift-g` | 打开 Review；面板正显示 Review 时关闭面板（Review 扩展） |
| `cmd-t` / `ctrl-shift-t` | 在当前位置新建标签；在 Home 时先选 space |

完整列表见[快捷键](docs/user/guide.zh-CN.md#快捷键)。

## 更新

```sh
git clone --depth 1 https://github.com/JinJieBeWater/herdr-t3 && herdr-t3/scripts/update.sh
```

它会覆盖布局和 mod，并合并 `keys.json`；你的置顶、已收起的 agent、动作、主题和聚焦边框都会保留。保留和不保留哪些，见[更新](docs/user/guide.zh-CN.md#更新)。

## 它会运行什么

- `t3-spaces`：在各 space 的目录里运行只读的 `git status` / `git rev-parse`，监听这些仓库的变化（`watchFolder`），运行 `hc machine ls --json`。点重装机器的 Connect 时运行 `hc machine rm` 和 `hc machine add`。
- `t3-inbox`：Settle 或取消 Settle 时运行 `hc label <agent> settled=<ms>:<turn>`。
- `t3-inbox`：Snooze 或唤醒时运行 `hc label <agent> snoozed=<ms>`。
- `t3-tabs`：关闭终端前运行 `hc get`，看里面有没有程序在跑。用 `cmd-shift-s` Settle 或取回 agent 时运行 `hc label`；Herdr 显示了你没选的标签、清掉了未读的 done（`herdr.seen`）或 Woke 标记（`snoozed`）时，也用它还回去；这一轮失败或查看时有新工作结束 Snooze 时，运行 `hc label <agent> snoozed=`。
- `t3-agents`：置顶一个 Snooze 中的 agent、结束它的 Snooze 时，运行 `hc label <agent> snoozed=`。
- `t3-chrome`：macOS 上缩放变化时，改写已安装的 `layouts/herdr-t3.json` 里的窗口按钮位置，让按钮留在品牌栏的中线上。
- `t3-files`：只读，在 space 所在的机器上执行：`git rev-parse`、`git status`、`git check-ignore` 和 `git ls-files`（带 `--no-optional-locks`，不会往 `.git` 里写东西），用 `sh` 列文件夹，在其他机器上也用它查文件大小、搜路径；不在 Git 里时用 `find`；其他机器上的图片用 `base64` 传回。显示的图片复制到 `cache/t3-files/`，mod 停止时删掉。右键菜单：Reveal in Finder（Windows 上为 Reveal in File Explorer）和 Open in default app（macOS 执行 `open`，Linux 执行 `xdg-open`，Windows 调起系统默认程序）；Mention in agent 会自动聚焦目标 Agent/终端并粘贴 `@<path> `，随后恢复原有文本剪贴板。在 WSL 机器上（机器名带 `wsl`），Copy Windows path 以及该行的 Reveal／Open 会向机器自己的 `wslpath -w` 查询，得到 `\\wsl.localhost\<发行版>\home\...` 后可直接在 Windows 打开。
- `t3-spaces`、`t3-agents`、`t3-inbox`、`t3-new-menu`、`t3-picker`：为每个 space 的图标，在 space 所在的位置（它的机器上）运行 `git rev-parse --show-toplevel`、`sh` 文件检测和 `base64`；找到的图标复制到 `cache/t3-icons/`。
- `t3-sessions`：只读。每 1.5 秒通过 Node.js 解析当前焦点 Agent 会话的遥测数据（Antigravity、Codex、Omp、Pi 或系统终端）；跨机器时通过 `hc exec` 读取远端或 WSL 状态；每 4 秒扫描多 Agent 历史会话列表；为终端计时器保持独立运行时间。不写磁盘数据，不发外部网络请求。
- `t3-changes`：以只读为主。可见时运行只读 `git` 查询（`status -b`、`diff`、`diff --cached`、`rev-list @{u}..HEAD`、`log`、`diff-tree`、`show`、`for-each-ref`、`stash list`、`stash show`、`worktree list`，均带 `--no-optional-locks`）；仅在点击 Fetch 时运行只读 `git fetch --prune`，不修改工作区或切换分支。点击 `@` 会聚焦当前 Agent/终端粘贴文件/提交/冲突/Stash 上下文并恢复原文本剪贴板。
- `better-search`：按 `/` 搜索文件时运行 `git rev-parse --show-toplevel` 与 `git ls-files`；通过 `hc machine ls --json`、`hc read` 读取在线机器、阻塞提问和 `?` 输出搜索；仅在你明确提交消息或递交文件给 Agent 时执行 `hc send`。

不发网络请求。

## 可选扩展

- **pulls.review**：Review 栏和面板里的 Review 页。
- **给 Pi 用的主题导出**：让 Pi 的配色跟着 Herdr 走。
- **asciicn 壁纸**：Home 的配色跟着主题：自带 4 张画，也能先用 Braille、Blocks 或 Dots 预览自己的图片再应用，或导入 Studio 的 `.ans`，支持 Unicode、短横开头和隐藏文件名。Apply 失败会保留预览供重试；删除加进来的壁纸前会再次确认，并停止它的转换。见[可选扩展](docs/user/extras.zh-CN.md#asciicn-壁纸)。
- **主题**：Omarchy、Catppuccin、T3 Code（各有明暗两套），以及面向反光办公屏的哑光浅色主题（`matte-paper`、`matte-mist`）。

安装方法见[可选扩展](docs/user/extras.zh-CN.md)。

## 致谢与许可证

`t3-chrome`、`t3-spaces`、`t3-agents`、`t3-tabs`、`t3-pane`、`t3-new-menu`、`t3-picker` 和布局本身，分别基于 Herdr App 自带的 `workspace-chrome`、`spaces`、`agents`、`tabs`、`pane`、`new-menu`、`picker` 和 `main` 修改。Settle 参照 T3 Code 的设计。Catppuccin 主题使用 [Catppuccin](https://github.com/catppuccin/catppuccin) 色板（MIT 许可证，Copyright (c) 2021 Catppuccin）；T3 Code 主题取自 [T3 Code](https://github.com/pingdotgg/t3code) 的默认配色（MIT 许可证，Copyright (c) 2026 T3 Tools Inc.）。图标来自 [Lucide](https://lucide.dev)（ISC 许可证，Copyright (c) Lucide Contributors）；Files 和 Review 里的文件、文件夹图标来自 [Catppuccin 的 VS Code 图标](https://github.com/catppuccin/vscode-icons)（MIT 许可证，Copyright (c) 2023 Catppuccin、Copyright (c) 2023 thang-nm）。Files 用 [uFuzzy](https://github.com/leeoniya/uFuzzy) 给搜索结果排序（MIT 许可证，Copyright (c) 2022 Leon Sorokin）。Review 用 [get-east-asian-width](https://github.com/sindresorhus/get-east-asian-width) 的表计算字符宽度（MIT 许可证，Copyright (c) Sindre Sorhus）。`better-search` 改编自 [munza/herdr-mods](https://github.com/munza/herdr-mods)（Apache-2.0 许可证）。许可证与 Herdr App 相同，为 Apache-2.0。

## 更多

- [herdr-t3-inbox](https://github.com/JinJieBeWater/herdr-t3-inbox)：本布局的 Inbox 侧栏，单独作为 mod 发布。
- [herdling](https://github.com/JinJieBeWater/herdling)：Herdr 的 macOS 菜单栏伴侣。
- [pi-stuff](https://github.com/JinJieBeWater/pi-stuff)：我写的 Pi 扩展和 Skills。
