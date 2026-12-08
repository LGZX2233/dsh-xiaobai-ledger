# dsh-xiaobai-ledger（xiaobai 工程账本工作台）

![MIT License](https://img.shields.io/badge/license-MIT-blue.svg) ![DSH Engine](https://img.shields.io/badge/dsh-%3E%3D0.2.0-0f766e.svg) ![Node](https://img.shields.io/badge/node-%3E%3D22-339933.svg) ![Python](https://img.shields.io/badge/python-%3E%3D3.12-3776AB.svg) [![dsh.so](https://cdn.dsh.so/badge/dsh-xiaobai-ledger-lgzx2233.svg)](https://www.dsh.so/zh/artifact/dsh-xiaobai-ledger-lgzx2233/)

面向多模块、长周期 AI 协作项目的 **DeepSeek Harness (DSH)** 本地 SQLite 工程账本与工作台插件。它把项目目标、模块上下游边界、需求版本差异、人工审批快照与经验复盘留在对话窗口之外，跨会话交接时仅传递轻指针并按需回溯原文。

Local SQLite engineering ledger and workbench plugin for DeepSeek Harness (DSH): module dependency map, requirement version diff, human approval snapshots, and SHA-256 cross-session handoffs.

> **主项目公开仓库（Main Repository）**：<https://github.com/LGZX2233/xiaobai2233>  
> 本仓库是面向 DSH 插件生态自动打包生成的独立轻量分发仓（仅含运行时、工作台资源与内置技能，免克隆主仓庞大测试/文档历史）。

---

## 一、解决什么问题与适用边界

单次脚本或孤立局部修改可以直接在 DSH 对话里完成。当你面对**需要跨模块落实、多轮返工交接或交付前需人工逐项核验依据**的工程时，建议启用 `dsh-xiaobai-ledger`：

| 长期工程痛点 | 本插件如何处理 |
| :--- | :--- |
| **约束和交接遗漏** | 两层账本把全局基线、验收条件与未决事项留在窗外，跨会话按轻量指针续接，不再反复丢约束。 |
| **模块职责与依赖不清** | 显式登记模块职责、`depends_on` / `related_to` 边界，改动前即可定位受影响的上下游模块。 |
| **需求改版后旧审批失真** | 上游契约升版后，系统按行展示红绿版本差异，既有人审批准自动标记 `superseded`，要求沿用或重验。 |
| **多会话/返工上下文膨胀** | 会话间仅携带 SHA-256 轻指针索引与水位，仅提示真实发生变化的文档与工作项，正文按需查取。 |
| **排错经验难以复用** | 随包提供 `$records` / `$sync` / `$grow` 技能框架与本地技能库界面，记录适用前提与失效反例。 |

---

## 二、工作台实机预览

| 工作台首页：项目目标、影响收件箱与领域模块概览 | 架构依赖画布：按领域查看模块边界与上下游 |
| :---: | :---: |
| ![工作台首页](docs/images/01-home.webp) | ![架构依赖画布](docs/images/03-arch-canvas.webp) |

| 需求与架构版本对照：升版后的红绿差异与受影响范围 | 工作执行与候选对比：多轮交付、分支与集成核验 |
| :---: | :---: |
| ![版本差异对比](docs/images/04-versions.webp) | ![候选对比与执行](docs/images/05-execution-candidates.webp) |

| 不可变人工审批快照：溯源依据与过期标记 | 技能与反例库：管理项目/全局经验与失效反例 |
| :---: | :---: |
| ![人工审批快照](docs/images/06-approval-card.webp) | ![技能与反例库](docs/images/08-skills.webp) |

---

## 三、快速安装与初始化（Quick Start）

### 1. 在 DSH 中安装插件

```bash
# 从 GitHub 仓库直接安装（推荐）
dsh plugin --profile web add github:LGZX2233/dsh-xiaobai-ledger

# 或在 DSH CLI 默认 profile 下安装
dsh plugin add github:LGZX2233/dsh-xiaobai-ledger
```

> **L5 安全降级设计**：在未配置本地 Python 后端时，`auto-config.mjs` 会安静返回 `enabled: false`，仅打印一条提示日志，**不会阻断或崩溃 DSH 启动**。

### 2. 初始化本地 Python 3.12+ 后端（一次性）

插件的 SQLite 账本核心由主仓库中的 `project-kernel[mcp]` 提供（需 Python `>=3.12`）：

```bash
# 方式 A：使用随包提供的初始化 CLI（自动探测 python3/python，创建 ~/.dsh/xiaobai-data/runtime 虚拟环境）
npx dsh-xiaobai-setup

# 方式 B：如果你手头已有从主仓库源码/Release 构建的 .whl 安装包
npx dsh-xiaobai-setup --wheel /path/to/project_kernel-0.52.0-py3-none-any.whl
```

如果你已经安装好了现成的 Python `3.12+` 环境（里面装有 `mcp` 与 `project_kernel`），直接通过环境变量指向该解释器即可：

```bash
# Linux / macOS
export XIAOBAI_DSH_PYTHON="/path/to/venv/bin/python"

# Windows PowerShell
$env:XIAOBAI_DSH_PYTHON = "D:\path\to\venv\Scripts\python.exe"
```

> 主项目完整源码安装说明、独立桌面端 `xiaobai-mcp` 及跨平台打包包见主仓：<https://github.com/LGZX2233/xiaobai2233>。

---

## 四、插件结构与内置能力

本包通过根目录 `package.json` 中的 `dsh.bundle.patch` 声明 [`cordis.patch.yml`](cordis.patch.yml)，自动挂载两个协同插件：

| 挂载条目 | 入口文件 | 职责说明 |
| :--- | :--- | :--- |
| `xiaobai-native-tools` | [`native-tools.mjs`](native-tools.mjs) | 向绑定的项目会话注册精简短名工程工具与 DSH 原生子代理边界守卫 |
| `xiaobai-workbench` | [`workbench/index.mjs`](workbench/index.mjs) | 挂载 `/project-kernel/workbench` Web 工作台视图、收件箱数据源与协作 API |

### 对话内可调用工具面

- **轻量交接预设（ordinary）**：`handoff_read`、`handoff_write`
- **完整账本预设（compact short）**：`discover`、`query`、`command`、`sync`、`pull`、`commit`、`deployment`、`capture`、`context`、`prepare`、`snapshot`、`impact`、`integrate`、`check_candidate`、`outline`

### 内置工程协作技能（[`vendor/skills/`](vendor/skills/)）

- **`$records`**（[`vendor/skills/records/SKILL.md`](vendor/skills/records/SKILL.md)）：保留原始需求、已验证检查和下游待交接事项。
- **`$sync`**（[`vendor/skills/sync/SKILL.md`](vendor/skills/sync/SKILL.md)）：追踪跨模块设计变更、接口升版与影响范围重读。
- **`$grow`**（[`vendor/skills/grow/SKILL.md`](vendor/skills/grow/SKILL.md)）：基于实际排查沉淀可复用方法、前提约束与反例。

---

## 五、配置项与环境变量

| 配置 / 环境变量 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `DSH_HOME` | `~/.dsh` | 数据默认目录基准，插件数据默认落盘在 `$DSH_HOME/xiaobai-data` |
| `XIAOBAI_DSH_PYTHON` | 自动依次探测 `$DSH_HOME/xiaobai-data/runtime`、`.venv`、`python3`、`python` | 手动指定 Python `3.12+`（含 `mcp` 与 `project_kernel`）解释器绝对路径 |
| `autoConfigure` | `true`（在 `cordis.patch.yml` 中开启） | 由 [`auto-config.mjs`](auto-config.mjs) 自动解析资源根目录与 Python 后端 |
| `projectDataRoot` | `$DSH_HOME/xiaobai-data` | 指定项目账本 SQLite 数据库与导入项目状态的存储路径 |
| `requestTimeoutMs` | `180000` | 单次工具 RPC 请求超时时间（毫秒） |
| `maxResponseBytes` | `2097152` | 单次协议响应字节上限（2 MiB） |
| `outlineName` | `'short'`（`outline`） | 大纲工具命名模式，可选 `'short'` 或 `'legacy'`（`kernel_project_outline`） |

---

## 六、隐私、安全与本地子进程说明

- **100% 本地闭环**：所有账本记录、文件哈希索引与工作台状态均存储在用户本机目录，**不上传任何代码、不接入第三方遥测分析**。
- **无 shell 注入风险**：包内所有本地 Python 调用均收敛于 [`python-runner.mjs`](python-runner.mjs)、[`auto-config.mjs`](auto-config.mjs) 与 [`bin/setup.mjs`](bin/setup.mjs)，一律使用 `execFile` / `execFileSync` / `spawn` / `spawnSync` 的参数数组形式（不拉起系统 shell，亦不拼接 `python -c` 字符串）。
- **目录白名单与路径校验**：所有解释器与工作区路径在执行前均通过 `realpathSync` 与文件类型校验；仅在你显式运行 `npx dsh-xiaobai-setup` 时才会创建本地虚拟环境并执行 `pip install --no-compile`。

---

## 七、版本状态、开源许可与非官方声明

- **当前版本**：`v0.52.0`（主仓库开发状态：`release_approved=false`，框架技能处于 `trial / not_validated` 阶段）。
- **主仓库与完整文档**：<https://github.com/LGZX2233/xiaobai2233>
- **开源许可**：[MIT License](LICENSE)（`Copyright (c) 2026 LGZX2233 / xiaobai contributors`）。
- **社区独立声明**：本项目为独立开源社区插件，与 DeepSeek 官方或任何商业发行方无隶属或官方背书关系。
- **素材说明**：包内附带的 `whale` / `cat` / `xiaobai` 桌宠装饰图属于 AI 辅助生成的社区开源创作素材，仅作界面的明暗状态提示，用户可在设置中随时关闭或自行替换。
