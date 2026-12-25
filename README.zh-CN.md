<p align="center">
  <a href="README.ar.md"><img src="https://img.shields.io/badge/العربية-اقرأ_بالعربية-2dd4a8?style=for-the-badge" alt="العربية"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/English-README-4f46e5?style=for-the-badge" alt="English"></a>
  <a href="README.zh-CN.md"><img src="https://img.shields.io/badge/简体中文-当前页面-f59e0b?style=for-the-badge" alt="简体中文"></a>
  <a href="TRANSLATING.md"><img src="https://img.shields.io/badge/🌍_Translate-添加你的语言-64748b?style=for-the-badge" alt="翻译贡献"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Claude_Code-支持-d97757?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/OpenCode-测试版-3b82f6?style=for-the-badge" alt="OpenCode (Beta)">
  <img src="https://img.shields.io/badge/Cursor-测试版-111111?style=for-the-badge" alt="Cursor (Beta)">
  <img src="https://img.shields.io/badge/Antigravity_2.0-模板-6c63ff?style=for-the-badge&logo=google&logoColor=white" alt="Antigravity 2.0">
  <img src="https://img.shields.io/badge/多语言-AR_|_EN_|_ZH-2dd4a8?style=for-the-badge" alt="多语言">
  <img src="https://img.shields.io/badge/Firebase-默认栈-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/Supabase-支持-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License">
</p>

<h1 align="center">⚡ AG Launchpad</h1>

<p align="center">
  <strong>支持多语言的 AI 编程启动模板与自动守卫套件（Guard Kit）</strong><br>
  <em>支持 Claude Code、OpenCode、Cursor 与 Google Antigravity 2.0</em>
</p>

<p align="center">
  用 37 条治理规则、自动化 Hook 防线、实时项目状态图与可视化路线图开启任何软件项目 ——<br>
  无论是零基础新手（Vibe Coders）还是专业开发者都能快速上手。
</p>

---

## 🤔 什么是 AG Launchpad？

**AG Launchpad** 将 AI 编程助手从“随性写代码”约束为**纪律严明的软件工程师**，通过 37 条规范与零外部依赖的 Node.js 自动化 Hook 实现全流程护航：

- 🔒 **安全优先** —— 自动保护 `.env` 与服务账号密钥、拦截终端命令泄露、检测提示词注入、内置基于 96 个真实漏洞总结的 Firebase 安全规则与 Supabase RLS 防护。
- 📐 **代码质量与验证门禁** —— 按文件类型设定行数上限、扫描偷懒捷径（`TODO`、跳过测试、空 `catch`、假数据兜底）、检测孤立未引用文件，并在未通过实际构建/测试前阻止 Agent 宣布“已完成”。
- 🔥 **成熟技术蓝图** —— 内置 Web（Next.js）、Flutter、React Native（Expo）和后端 4 套蓝图（[`blueprints/`](blueprints/README.md)），默认采用 Firebase，关系型场景支持切换为 Supabase + 本地 pgTAP 测试，并附可选的 AI 应用层（覆盖 6 层架构：[`blueprints/ai-layer.md`](blueprints/ai-layer.md)）。
- 🔄 **结构化协作流** —— 每次只推进一个业务流程并先确立 4 句契约，结合“三视角 × 四阶段”想法拆解框架（[`docs/idea-decomposition.md`](docs/idea-decomposition.md)，阿拉伯语指南），配备 4 个独立只读审查子代理（契约审查、安全、性能、用户体验）与自动环境审计。
- 🎨 **高质量界面与反模板化设计** —— 不再强制默认紫色渐变；先按项目语言与方向（`RTL`/`LTR`）生成 3 套实时视觉方向供挑选（`docs/design-preview.html`），结合三层设计令牌、反 AI 廉价感清单与 WCAG 2.1 AA，并附安全可选的设计技能指南（[`docs/design-skills.md`](docs/design-skills.md)，阿拉伯语指南）。
- 🗺️ **可视化路线图与学习模式** —— 自动更新的离线网页 [`docs/roadmap.html`](.claude/scripts/roadmap/template.html)、通俗解释模式，以及交互式启动向导（`SETUP_GUIDE.html`）。
- 🌍 **原生多语言（阿拉伯语 / 英语 / 简体中文 + 单文件扩展）** —— 在 `SETUP_GUIDE.html` 或命令行一键切换语言；任何人只需翻译 1 个 JSON 文件即可贡献新语言（详见 [`TRANSLATING.md`](TRANSLATING.md)）。

### 🧰 支持的 AI 编程工具

| 工具 | 强制执行级别 | 核心能力 | 运行要求 |
|:-----|:-------------|:---------|:---------|
| 🟠 **Claude Code** | 🟢 **完整自动强制执行** | 全部 Hook（`SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PostToolUse`、`Stop`）、17 个斜杠命令、4 个独立子代理、状态栏、学习模式 | Claude 付费计划 + Node.js 18+（Windows 需 Git Bash） |
| 🧩 **OpenCode** | 🟡 **测试版自动执行** | 通过 `.opencode/plugins/ag-launchpad.js` 调用同一套守卫 Hook、权限审批、17 个 `/` 命令与 4 个子代理（无状态栏） | OpenCode 2+ + Node.js 18+ |
| 🖱️ **Cursor** | 🟡 **测试版自动执行** | 原生 `.cursor/hooks.json` 调用同一套守卫；通过名称触发命令（如 `"run next"`），无审批弹窗与状态栏 | Cursor（Agent 模式）+ Node.js 18+ |
| 🟣 **Google Antigravity 2.0** | ⚪ **规则引导** | 通过 `.agents/AGENTS.md` 遵循 37 条规则，使用蓝图、启动向导与路线图生成器（工具本身无 Hook；App/CLI 可通过 `invoke_subagent` 启动独立子代理） | Google Antigravity 账号 |

---

## ⚡ 3 步快速开始

| # | 步骤 | 操作方式 |
|:-:|:-----|:---------|
| 1 | **获取模板** | 克隆本仓库，或点击页面顶部 **Code → Download ZIP** 解压并重命名为你的项目目录。 |
| 2 | **打开启动向导（`SETUP_GUIDE.html`）** | 双击 [`SETUP_GUIDE.html`](SETUP_GUIDE.html)（支持完全离线打开）。在右上角选择 **简体中文**（或 **العربية** / **English**），回答 5 个简单问题后点击 **生成启动提示词**。 |
| 3 | **粘贴给 AI 工具** | 在 **Claude Code**、**OpenCode**、**Cursor** 或 **Antigravity** 中打开项目根目录，粘贴提示词发送，然后逐个回答头脑风暴问题即可。 |

> 💡 **随时通过命令行切换项目语言：**
> ```bash
> node .claude/scripts/set-lang.mjs zh-CN --init-templates  # 简体中文 (LTR)
> node .claude/scripts/set-lang.mjs en --init-templates     # English (LTR)
> node .claude/scripts/set-lang.mjs ar --init-templates     # العربية (RTL)
> ```

---

## 🛡️ 守卫套件（Guard Kit）—— 用于已有项目

如果你已经有一个现成项目（支持 Node、Flutter、Python、Go、Rust、Java/Kotlin、.NET、PHP、Ruby、Swift），只想接入安全防护与验证门禁，而不想引入完整模板或修改 `CLAUDE.md` / `AGENTS.md`：

```bash
# 在任意已有项目中安装或更新守卫套件（同时支持 Claude Code + OpenCode + Cursor）：
node .claude/scripts/guard-install.mjs /path/to/your-project --lang zh-CN

# 支持的 --lang：ar | en | zh-CN（以及 locales/ 下的任意社区语言）
# 彻底卸载（自动还原 settings.json、opencode.json 与 .cursor/hooks.json）：
node .claude/scripts/guard-install.mjs /path/to/your-project --remove
```

---

<a id="adopt-existing"></a>

## 🏗️ 完整接入已有项目（任意体量）

如果你想在已有项目中启用完整治理规则与四代理审查（不覆盖现有代码），在 **Claude Code**、**OpenCode**、**Cursor** 或 **Antigravity** 中打开已有项目根目录，将下面这段提示词直接粘贴到新对话中：

```text
请以安全方式将 AG Launchpad 完整接入这个已有项目，切勿覆盖我的现有代码：
1. 先创建新的 Git 分支 chore/adopt-ag-launchpad（如有未提交改动或尚未初始化 Git，请先停止并告知我）。
2. 将 https://github.com/bmubook/ag-launchpad-ar 克隆到本项目之外的新建临时目录（git clone --depth 1）。
3. 阅读模板中的 docs/adopt-existing-project.md 并严格按安全合并表执行：若已安装 Guard Kit 先运行 guard-install.mjs . --remove 卸载；绝不运行 /kickoff；绝不覆盖我的代码、README.md、.env、.gitignore、CLAUDE.md 或 .claude/settings.json（仅按需合并），完成后删除临时目录（或告诉我路径以便我手动删除）。
4. 运行 node .claude/scripts/project-size.mjs . --json，向我汇报文件数、估算 Token 数、体量分级（small / large / massive）及 topDirs。
5. 到此暂停，提示我开启一个新对话以干净加载新规则和 Hook，并在任何外部发送前让我选择：直接扫描、可选的 SubQ Savant（须在 dryRun: true 后暂停等待第二次确认）或 4 个只读子代理分层审计；未经我同意不要修改既有业务代码。
```

> 💡 **合并完成后：** 请在项目中开启一个**新对话**，确保新加入的规则与 Hook 生效。完整指南（阿拉伯语）：[`docs/adopt-existing-project.md`](docs/adopt-existing-project.md)。

---

## 🌍 多语言与翻译贡献

所有面向用户的 Hook 提示、CLI 脚本、启动向导、可视化路线图以及初始模板文件均由 [`locales/`](locales/) 中的单个 JSON 文件驱动：

| 语言代码 | 语言 | 排版方向 | 状态 |
|:---------|:-----|:---------|:-----|
| `ar` | العربية | RTL | 内置（向导第一项） |
| `en` | English | LTR | 内置（向导默认界面） |
| `zh-CN` | 简体中文 | LTR | 内置 |

想贡献法语、日语、西班牙语、韩语或其他语言？**只需复制 [`locales/_template.json`](locales/_template.json)，翻译其中文本，运行 `node .claude/scripts/i18n-check.mjs --sync`，然后提交 PR。** 详细 4 步指南请见 [`TRANSLATING.md`](TRANSLATING.md)。

---

## ⌨️ Claude Code 核心命令（17 个技能）

- **主流程：** `/kickoff`（初始化）→ `/grill-me`（头脑风暴）→ `/blueprint`（技术栈蓝图）→ `/quality-setup`（质量基线）→ `/next`（契约与逐个功能实现）→ `/fix`（根因定位修复）→ `/launch-check`（上线前审计）。
- **辅助与安全：** `/env-audit`、`/consensus-gate`（三方独立审查）、`/document`、`/checkpoint`、`/import-skill`、`/health-check`、`/db-change`、`/supabase-security`、`/explain`、`/project-status`。

---

## 📋 环境要求、测试与许可

- **Node.js 18+**（所有 Hook 与脚本依赖）。
- **Git**（Windows 下配合 Claude Code 需安装 **Git for Windows** 以提供 Git Bash）。
- 完整自动化测试套件（`node .claude/tests/hooks.test.mjs`）包含 16 个测试文件、1,124 项断言（无外部依赖）。
- 大型功能可配合 **Elephant-Goldfish Model (EGM)**（设计前评审）使用，详见阿拉伯语指南：[`docs/egm-integration.md`](docs/egm-integration.md)。
- 想法拆解框架（Web / 移动端 / AI Agent 三视角 × 四阶段，阿拉伯语指南）：[`docs/idea-decomposition.md`](docs/idea-decomposition.md)。
- 工具审批模式与斜杠（`/`）命令新手指南（阿拉伯语指南）：[`docs/tool-controls-and-shortcuts.md`](docs/tool-controls-and-shortcuts.md)。
- 已有大型项目完整接入指南（`project-size.mjs` 体量评估 + 可选 `SubQ` 4M 上下文全量扫描或 4 代理分层审计，阿拉伯语指南）：[`docs/adopt-existing-project.md`](docs/adopt-existing-project.md)。
- 欢迎通过 [`CONTRIBUTING.md`](CONTRIBUTING.md) 与 [`TRANSLATING.md`](TRANSLATING.md) 参与贡献。本项目基于 [MIT 协议](LICENSE) 开源。
