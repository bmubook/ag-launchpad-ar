<h3 align="center">
  🌐 <a href="README.ar.md">العربية</a> &nbsp;|&nbsp;
  <a href="README.md">English</a> &nbsp;|&nbsp;
  <strong>简体中文（当前页面）</strong> &nbsp;|&nbsp;
  <a href="TRANSLATING.md">🌍 添加你的语言</a>
</h3>

<p align="center">
  <img src="https://img.shields.io/badge/Claude_Code-Supported-d97757?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/OpenCode-Beta-3b82f6?style=for-the-badge" alt="OpenCode (Beta)">
  <img src="https://img.shields.io/badge/Cursor-Beta-111111?style=for-the-badge" alt="Cursor (Beta)">
  <img src="https://img.shields.io/badge/Antigravity_2.0-Template-6c63ff?style=for-the-badge&logo=google&logoColor=white" alt="Antigravity 2.0">
  <img src="https://img.shields.io/badge/Multi--Language-AR_|_EN_|_ZH-2dd4a8?style=for-the-badge" alt="Multi-Language">
  <img src="https://img.shields.io/badge/Firebase-Standard-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/Supabase-Supported-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Version-4.31-f59e0b?style=for-the-badge" alt="Version 4.31">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License">
</p>

<h1 align="center">⚡ AG Launchpad</h1>

<p align="center">
  <strong>支持多语言的 AI 编程启动模板与自动守卫套件（Guard Kit）</strong><br>
  用 37 条治理规则、零依赖 Node.js Hook 与 4 个独立只读审查子代理，约束 <strong>Claude Code</strong>、<strong>OpenCode</strong>、<strong>Cursor</strong> 与 <strong>Google Antigravity 2.0</strong>。
</p>

---

<a id="choose"></a>

## 🧭 选择你的路径

| 🆕 从零开始新项目 | 🏗️ 已有项目（完整接入） | 🛡️ 已有项目（仅安装守卫套件） |
|:---|:---|:---|
| 从想法到上线的完整协作流程。<br>模板目录本身就是你的项目目录。<br><br>**[👇 开始新项目](#new-project)** | 任意体量的现成项目，在不覆盖代码的前提下启用完整治理、体量评估与 4 代理审查。<br><br>**[👇 完整接入已有项目](#adopt-existing)** | 仅接入轻量化安全防线与验证门禁（3 KB），阻止未验证就说“已完成”并保护 `.env`。<br><br>**[👇 仅安装守卫套件](#guard-kit)** |

---

<a id="new-project"></a>
<a id="quick-start"></a>

## 🆕 从零开始新项目（3 步）

| # | 步骤 | 操作方式 |
|:-:|:-----|:---------|
| 1 | **获取模板** | 点击 **Code → Download ZIP** 解压并重命名（或 `git clone https://github.com/bmubook/ag-launchpad-ar.git <your-project-name>`）。 |
| 2 | **打开启动向导** | 双击 [`SETUP_GUIDE.html`](SETUP_GUIDE.html)（离线可用，选择 **简体中文** / **العربية** / **English**），完成 5 步后点击 **生成启动提示词**。 |
| 3 | **粘贴并开始** | 在 **Claude Code**、**OpenCode**、**Cursor** 或 **Antigravity** 中打开项目根目录，粘贴提示词发送。 |

> 💡 **命令行一键切换语言：** `node .claude/scripts/set-lang.mjs <zh-CN|en|ar> --init-templates`

---

<a id="adopt-existing"></a>

## 🏗️ 已有项目 — 完整接入（任意体量）

在 **Claude Code**、**OpenCode**、**Cursor** 或 **Antigravity** 中打开已有项目根目录，将下面这段提示词粘贴到**新对话**中：

```text
请以安全方式将 AG Launchpad 完整接入这个已有项目，切勿覆盖我的现有代码：
1. 先创建新的 Git 分支 chore/adopt-ag-launchpad（如有未提交改动或尚未初始化 Git，请先停止并告知我）。
2. 将 https://github.com/bmubook/ag-launchpad-ar 克隆到本项目之外的新建临时目录（git clone --depth 1）。
3. 阅读模板中的 docs/adopt-existing-project.md 并严格按安全合并表执行：若已安装 Guard Kit 先运行 guard-install.mjs . --remove 卸载；绝不运行 /kickoff；绝不覆盖我的代码、README.md、.env、.gitignore、CLAUDE.md 或 .claude/settings.json（仅按需合并），完成后删除临时目录（或告诉我路径以便我手动删除）。
4. 运行 node .claude/scripts/project-size.mjs . --json，向我汇报文件数、估算 Token 数、体量分级（small / large / massive）及 topDirs。
5. 到此暂停，提示我开启一个新对话以干净加载新规则和 Hook，并在任何外部发送前让我选择：直接扫描、可选的 SubQ Savant（须在 dryRun: true 后暂停等待第二次确认）或 4 个只读子代理分层审计；未经我同意不要修改既有业务代码。
```

> 💡 **合并完成后：** 请开启一个**新对话**以确保新规则与 Hook 生效。完整指南（阿拉伯语）：[`docs/adopt-existing-project.md`](docs/adopt-existing-project.md)。

---

<a id="guard-kit"></a>

## 🛡️ 已有项目 — 仅安装守卫套件（Guard Kit）

支持 Node、Flutter、Python、Go、Rust、Java/Kotlin、.NET、PHP、Ruby、Swift，不修改你的业务代码、`CLAUDE.md` 或 `AGENTS.md`：

```bash
# 安装或更新（同时支持 Claude Code + OpenCode + Cursor）：
node .claude/scripts/guard-install.mjs /path/to/your-project --lang zh-CN

# 彻底卸载：
node .claude/scripts/guard-install.mjs /path/to/your-project --remove
```

> 📖 详细说明（阿拉伯语）：[`docs/guard-kit.md`](docs/guard-kit.md)。

---

## 🧰 支持的 AI 编程工具

| 工具 | 强制执行级别 | 核心能力 |
|:-----|:-------------|:---------|
| 🟠 **Claude Code** | 🟢 **完整自动强制执行** | 全部 Hook、**17 个斜杠命令**、**4 个独立子代理**、状态栏、学习模式 |
| 🧩 **OpenCode** (测试版) | 🟡 **自动执行 + 审批** | 同一套 Hook 与审批弹窗、`17 个斜杠命令`、`4 个独立子代理` |
| 🖱️ **Cursor** (测试版) | 🟡 **自动执行** | 原生 `.cursor/hooks.json` 守卫（无弹窗），通过名称触发命令 |
| 🟣 **Google Antigravity 2.0** | ⚪ **规则引导** | 通过 `.agents/AGENTS.md` 遵循 37 条规则，App/CLI 支持 `invoke_subagent` |

> 📋 **运行要求：** **Node.js 18+** 与 **Git**（Windows 配合 Claude Code 需 Git for Windows）。配备 4 个独立只读审查子代理（契约审查、安全、性能、用户体验）。

---

## 📚 完整文档与蓝图索引

| 主题 | 链接 |
|:-----|:-----|
| **技术蓝图（Web / Flutter / React Native / 后端 / AI 层）** | [`blueprints/README.md`](blueprints/README.md) · [`blueprints/ai-layer.md`](blueprints/ai-layer.md) |
| **自动化测试（1,124 项断言 / 16 个测试套件）与安全防护** | [`docs/testing-and-security.md`](docs/testing-and-security.md) |
| **入门指南、规则与 Hook 机制（阿拉伯语）** | [`SETUP_GUIDE.md`](SETUP_GUIDE.md) · [`docs/how-rules-work.md`](docs/how-rules-work.md) |
| **想法拆解框架、设计技能与工具审批指南（阿拉伯语）** | [`docs/idea-decomposition.md`](docs/idea-decomposition.md) · [`docs/design-skills.md`](docs/design-skills.md) · [`docs/tool-controls-and-shortcuts.md`](docs/tool-controls-and-shortcuts.md) |
| **已有项目完整接入、EGM 集成与已知限制（阿拉伯语）** | [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md) · [`docs/egm-integration.md`](docs/egm-integration.md) · [`docs/known-limits.md`](docs/known-limits.md) |
| **多语言翻译、贡献指南与开源许可（MIT）** | [`TRANSLATING.md`](TRANSLATING.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`LICENSE`](LICENSE) |
