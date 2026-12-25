<h3 align="center">
  🌐 <a href="README.ar.md">العربية (اقرأ الصفحة بالعربية)</a> &nbsp;|&nbsp;
  <strong>English</strong> &nbsp;|&nbsp;
  <a href="README.zh-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="TRANSLATING.md">🌍 Add Your Language</a>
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
  <strong>Multi-Language Starter Template &amp; Automated Guard Kit for AI Coding Agents</strong><br>
  Turns <strong>Claude Code</strong>, <strong>OpenCode</strong>, <strong>Cursor</strong>, and <strong>Google Antigravity 2.0</strong> into a disciplined engineer with 37 rules &amp; zero-dependency hooks.
</p>

---

<a id="choose"></a>

## 🧭 Choose Your Path

| 🆕 Start a New Project | 🏗️ Existing Project (Full Adoption) | 🛡️ Existing Project (Guard Kit Only) |
|:---|:---|:---|
| Building from scratch and want the full guided workflow from idea to launch.<br>The template becomes your project folder.<br><br>**[👇 Start a new project](#new-project)** | Active repo (any age or size) needing full governance, size audit &amp; 4 independent review subagents without overwriting code.<br><br>**[👇 Adopt into existing project](#adopt-existing)** | Active repo wanting lightweight daily safety guards (3 KB) that block "done" without tests &amp; protect `.env`.<br><br>**[👇 Install Guard Kit only](#guard-kit)** |

---

<a id="new-project"></a>
<a id="quick-start"></a>

## 🆕 Start a New Project (3 Steps)

| # | Step | How |
|:-:|:-----|:----|
| 1 | **Get the template** | Click **Code → Download ZIP** (or `git clone https://github.com/bmubook/ag-launchpad-ar.git <your-project-name>`) and rename the folder to your project. |
| 2 | **Open the Setup Wizard** | Double-click [`SETUP_GUIDE.html`](SETUP_GUIDE.html) (offline, 5 short steps — pick **العربية**, **English**, or **简体中文**) and click **Generate Kickoff Prompt**. |
| 3 | **Paste &amp; build** | Open the project root in **Claude Code**, **OpenCode**, **Cursor**, or **Antigravity**, paste the prompt, and follow the guided steps to launch. |

<p align="center">
  <img src="docs/images/setup-wizard-light.png#gh-light-mode-only" alt="AG Launchpad Setup Wizard" width="760">
  <img src="docs/images/setup-wizard-dark.png#gh-dark-mode-only" alt="AG Launchpad Setup Wizard Dark" width="760">
</p>

> 💡 **Switch language anytime via CLI:** `node .claude/scripts/set-lang.mjs <en|ar|zh-CN> --init-templates`

---

<a id="adopt-existing"></a>

## 🏗️ Existing Project — Full Adoption (Any Size)

Open your existing project in **Claude Code**, **OpenCode**, **Cursor**, or **Antigravity**, and paste this prompt into a **new chat**:

```text
Adopt AG Launchpad into this existing project safely without overwriting my code:
1. First create a new Git branch named chore/adopt-ag-launchpad (stop and tell me if there are uncommitted changes or Git is not initialized).
2. Clone https://github.com/bmubook/ag-launchpad-ar into a fresh temporary folder outside this project (git clone --depth 1).
3. Read docs/adopt-existing-project.md inside the cloned template and follow the safe-merge table strictly: if Guard Kit is installed, remove it first (guard-install.mjs . --remove); never run /kickoff; never overwrite my code, README.md, .env, .gitignore, CLAUDE.md, or .claude/settings.json (merge only what is needed); then delete the temp folder (or give me its path to delete).
4. Run node .claude/scripts/project-size.mjs . --json and report file count, estimated tokens, tier (small / large / massive), and topDirs.
5. Stop here, ask me to open a fresh chat session so the new rules/hooks load cleanly, and let me choose before any external upload between direct scan, optional SubQ Savant (stopping after dryRun: true for a second approval), or 4 parallel read-only audit subagents. Do not modify legacy production code without my approval.
```

> 💡 **After the merge finishes:** open a **new chat session** inside your project so the newly added rules and hooks load cleanly. Full details (Arabic guide): [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md).

---

<a id="guard-kit"></a>

## 🛡️ Existing Project — Guard Kit Only (3 KB)

Lightweight safety &amp; proof-gate hooks for Node, Flutter, Python, Go, Rust, Java/Kotlin, .NET, PHP, Ruby, and Swift — zero changes to your code, `CLAUDE.md`, or `AGENTS.md`:

```bash
# Install or update (Claude Code + OpenCode + Cursor):
node .claude/scripts/guard-install.mjs /path/to/your-project --lang en

# Clean uninstall:
node .claude/scripts/guard-install.mjs /path/to/your-project --remove
```

- **Proof Gate (`verify.mjs` + `stop-gate.mjs`)** · **Shortcut &amp; Orphan Detector** · **Secrets &amp; Prompt-Injection Guard** — full details: [`docs/guard-kit.md`](docs/guard-kit.md).

---

<a id="supported-apps"></a>

## 🧰 Supported AI Tools

| Tool | Enforcement | Highlights |
|:-----|:------------|:-----------|
| 🟠 **Claude Code** | 🟢 **Full Automated** | All hooks, **17 slash commands**, **4 independent subagents**, status line, Learning Mode |
| 🧩 **OpenCode** (Beta) | 🟡 **Automated + Approval** | Same `.claude/hooks/`, approval prompts, `17 slash commands`, `4 independent subagents` |
| 🖱️ **Cursor** (Beta) | 🟡 **Automated** | Native `.cursor/hooks.json` guards (no approval dialog), commands triggered by name |
| 🟣 **Google Antigravity 2.0** | ⚪ **Rule-Guided** | 37 rules via `.agents/AGENTS.md`, blueprints, independent subagents in App/CLI |

> 📋 **Requirements:** **Node.js 18+** &amp; **Git** (on Windows with Claude Code: **Git for Windows**). All 4 independent read-only subagents (`contract-reviewer`, `security-critic`, `performance-critic`, `ux-critic`) run in clean isolated contexts.

---

<a id="tested"></a>
<a id="known-limits"></a>

## 📚 Docs, Blueprints &amp; Guides

| Topic | Link |
|:------|:-----|
| **Blueprints (Web, Flutter, React Native, Backend, Firebase/Supabase, AI Layer)** | [`blueprints/README.md`](blueprints/README.md) · [`blueprints/ai-layer.md`](blueprints/ai-layer.md) |
| **Test Suite (`1,124` assertions / 16 suites) &amp; Security Guards** | [`docs/testing-and-security.md`](docs/testing-and-security.md) |
| **Setup, 17 Commands, Auto-Hooks &amp; Architecture (Arabic)** | [`SETUP_GUIDE.md`](SETUP_GUIDE.md) · [`docs/how-rules-work.md`](docs/how-rules-work.md) |
| **Idea Decomposition, UI Skills &amp; Tool Controls (Arabic)** | [`docs/idea-decomposition.md`](docs/idea-decomposition.md) · [`docs/design-skills.md`](docs/design-skills.md) · [`docs/tool-controls-and-shortcuts.md`](docs/tool-controls-and-shortcuts.md) |
| **Brownfield Adoption, EGM Integration &amp; Known Limits (Arabic)** | [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md) · [`docs/egm-integration.md`](docs/egm-integration.md) · [`docs/known-limits.md`](docs/known-limits.md) |
| **Translations (`ar` / `en` / `zh-CN`), Contributing &amp; License (`MIT`)** | [`TRANSLATING.md`](TRANSLATING.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`LICENSE`](LICENSE) |
