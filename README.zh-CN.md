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
  <img src="https://img.shields.io/badge/Version-4.33-f59e0b?style=for-the-badge" alt="Version 4.33">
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
| 从想法到上线的完整协作流程。<br>模板目录本身就是你的项目目录。<br><br>**[👇 开始新项目](#new-project)** | 任意体量的现成项目，在不覆盖代码的前提下启用完整治理、**`SubQ Savant`（4M 长上下文）**或 4 代理审查。<br><br>**[👇 完整接入已有项目](#adopt-existing)** | 仅接入轻量化安全防线与验证门禁（3 KB），阻止未验证就说“已完成”并保护 `.env`。<br><br>**[👇 仅安装守卫套件](#guard-kit)** |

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

在已有项目中安全接入治理规则与 **`SubQ Savant`（4M Token 长上下文审查）**或 4 个本地只读代理，将以下提示词粘贴到**新对话**：

```text
请以安全方式将 AG Launchpad 完整接入这个已有项目，切勿覆盖我的现有代码：
1. 先创建新的 Git 分支 chore/adopt-ag-launchpad（如有未提交改动或尚未初始化 Git，请停止并告知我）。
2. 将 https://github.com/bmubook/ag-launchpad-ar 克隆到项目外的临时目录（git clone --depth 1）并阅读其中的 docs/adopt-existing-project.md。
3. 合并前先做 3 项安全检查，有冲突立刻暂停询问我：
   - 若存在 .claude/launchpad/（旧版 Guard Kit），请从临时目录运行 guard-install.mjs 并传入本项目路径和 --remove 卸载。
   - 检查 git check-ignore -q .claude：若 .claude/ 被忽略，先备份 .claude/settings.json 并提醒我切换分支不会回滚它。
   - 忽略大小写检查是否已有治理体系（如 MASTER_RULES.md、PROJECT_MAP.md 或已有 Stop Hook）：若存在，先暂停问我，勿叠加两套冲突规则或双 Stop Hook。
4. 无冲突则按安全合并表仅做增量合并（绝不运行 /kickoff，不覆盖业务代码、README.md、.env、.gitignore、CLAUDE.md、.claude/settings.json），删除临时目录后运行 node .claude/scripts/project-size.mjs . --json。
5. 用通俗简短的语言汇报（≤ 12 行，不列出不适合当前体量的选项）并提示我开启新对话。请区分实际代码目录与文档/参考目录：若代码 > 500K Token，优先推荐 SubQ Savant（API 支持 4M Token / 最高 25 MiB，排除 .temp/，须在 dryRun: true 后检查 MCP 封装上限，仅在超上限时分批 — 并提醒我 SubQ 深度审计本身通常超过 3 分钟，3 分钟只是本地 MCP 的默认超时而非 SubQ 限制，优先调高本地 MCP 超时，无法调高时再按层分批，超时后切勿自动重试以保护额度，且仅显示脱敏文件名等待第二次确认）— 若未接入 subq_audit_files 则用 3 步说明如何在 https://console.subq.ai 注册接入 — 并将 4 个只读子代理作为本地/保密备选；未经同意勿改业务代码。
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
| **自动化测试（1,144 项断言 / 16 个测试套件）与安全防护** | [`docs/testing-and-security.md`](docs/testing-and-security.md) |
| **在线主页（`SEO`/`AEO`/`GEO`）与 AI 索引（`llms.txt`）** | [在线页面](https://bmubook.github.io/ag-launchpad-ar/) · [`llms.txt`](llms.txt) |
| **入门指南、规则与 Hook 机制（阿拉伯语）** | [`SETUP_GUIDE.md`](SETUP_GUIDE.md) · [`docs/how-rules-work.md`](docs/how-rules-work.md) |
| **想法拆解框架、设计技能与工具审批指南（阿拉伯语）** | [`docs/idea-decomposition.md`](docs/idea-decomposition.md) · [`docs/design-skills.md`](docs/design-skills.md) · [`docs/tool-controls-and-shortcuts.md`](docs/tool-controls-and-shortcuts.md) |
| **已有项目接入与 `SubQ Savant`（4M 长上下文）、EGM 与已知限制（阿拉伯语）** | [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md) · [`docs/egm-integration.md`](docs/egm-integration.md) · [`docs/known-limits.md`](docs/known-limits.md) |
| **多语言翻译、贡献指南与开源许可（MIT）** | [`TRANSLATING.md`](TRANSLATING.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`LICENSE`](LICENSE) |
