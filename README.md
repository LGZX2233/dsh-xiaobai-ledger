# dsh-xiaobai-ledger（xiaobai 工程账本工作台）

面向多模块项目的本地 SQLite 工程账本与工作台：理清模块上下游依赖、红绿对照需求版本差异、记录人工审批与跨会话文件漂移。

Local SQLite engineering ledger and workbench for DeepSeek Harness (DSH): module dependency map, requirement version diff, human approval snapshots, and SHA-256 cross-session handoffs.

## 安装 / Installation

1. **在 DSH 中安装插件 / Install plugin in DSH**

```bash
dsh plugin add dsh-xiaobai-ledger
# 或从 GitHub 安装 / Or install from GitHub:
dsh plugin add github:LGZX2233/dsh-xiaobai-ledger
```

2. **准备本地 Python 内核环境 / Prepare Python 3.12+ backend (one-time)**

```bash
npx dsh-xiaobai-setup
```

或直接指向现有 Python 3.12+ 虚拟环境：`pip install "project-kernel[mcp]"` 并设置环境变量 `XIAOBAI_DSH_PYTHON`。
未配置后端时，插件会安全降级保持静默启用状态，不会阻塞 DSH 启动。

## 主要能力 / Features

- **L0/L1 两层账本与模块依赖图**：将全局需求基线、验收条目和模块级职责留在对话窗外。
- **版本升版与红绿差异处置**：需求或接口修订后按行展示差异与受影响工作，逐项确认沿用或重验。
- **审批快照防失效**：上游需求变更后，既有人审批准自动标记 `superseded`。
- **跨会话轻指针（`__handoff_v3__`）**：基于文件 SHA-256 仅提示真正变更过的文档。
- **内置协作技能**：附带 `$records` / `$sync` / `$grow`（见 `vendor/skills/`）。

## 使用边界 / Status

- 源码与更多文档见主仓库：<https://github.com/LGZX2233/xiaobai>
- 开源协议：MIT（当前整体发布标识 `release_approved=false`，框架技能处于 `trial / not_validated`）。

## 免责与素材说明 / Affiliation & Assets

- 本插件为独立开源社区项目，与 DeepSeek 官方或任何商业发行方无隶属关系。
- 随包内置的 `whale` / `cat` / `xiaobai` 桌宠图片属于 AI 辅助生成的社区装饰素材，仅用于视觉状态提示，不代表官方背书；用户可随时在界面设置关闭或自行替换。
