<p align="center">
  <a href="README.ar.md"><img src="https://img.shields.io/badge/العربية-اقرأ_بالعربية-2dd4a8?style=for-the-badge" alt="العربية"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/English-Current-4f46e5?style=for-the-badge" alt="English"></a>
  <a href="README.zh-CN.md"><img src="https://img.shields.io/badge/简体中文-说明文档-f59e0b?style=for-the-badge" alt="简体中文"></a>
  <a href="TRANSLATING.md"><img src="https://img.shields.io/badge/🌍_Translate-Add_Your_Language-64748b?style=for-the-badge" alt="Translate"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Claude_Code-Supported-d97757?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/OpenCode-Beta-3b82f6?style=for-the-badge" alt="OpenCode (Beta)">
  <img src="https://img.shields.io/badge/Cursor-Beta-111111?style=for-the-badge" alt="Cursor (Beta)">
  <img src="https://img.shields.io/badge/Antigravity_2.0-Template-6c63ff?style=for-the-badge&logo=google&logoColor=white" alt="Antigravity 2.0">
  <img src="https://img.shields.io/badge/Multi--Language-AR_|_EN_|_ZH-2dd4a8?style=for-the-badge" alt="Multi-Language">
  <img src="https://img.shields.io/badge/Firebase-Standard-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/Supabase-Supported-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License">
</p>

<h1 align="center">⚡ AG Launchpad</h1>

<p align="center">
  <strong>Arabic-First, Multi-Language Starter Template &amp; Automated Guard Kit for AI Coding Agents</strong><br>
  <em>Built for Claude Code, OpenCode, Cursor, and Google Antigravity 2.0</em>
</p>

<p align="center">
  Start any software project with 37 governance rules, an automated enforcement layer, a living project map, and a visual roadmap —<br>
  designed for both beginners ("vibe coders") and professional developers.
</p>

---

## 🤔 What is AG Launchpad?

**AG Launchpad** turns an AI coding agent from an ad-hoc assistant into a **disciplined software engineer** bound by 37 rules and automated Node.js hooks (zero external dependencies):

- 🔒 **Security First** — `.env` and service-account protection, shell secret scanning, prompt-injection detection, Firebase Security Rules, and Supabase RLS policies hardened from 96 real-world vulnerabilities.
- 📐 **Code Quality & Proof Gate** — Graduated file-size ceilings, shortcut/placeholder detection (`TODO`, skipped tests, swallowed errors, fake fallbacks), orphan-module detection, and a Stop Gate that blocks declaring "done" until real checks pass.
- 🔥 **Proven Tech Blueprints** — Ready-to-use blueprints for Web (Next.js), Flutter, React Native (Expo), and Backend ([`blueprints/`](blueprints/README.md)), using Firebase by default or Supabase when relational data/SQL/pgTAP fits better, plus an optional AI app layer ([`blueprints/ai-layer.md`](blueprints/ai-layer.md)).
- 🔄 **Structured Workflow** — One-flow-at-a-time contract design, 3-lens × 4-station idea decomposition ([`docs/idea-decomposition.md`](docs/idea-decomposition.md), Arabic guide), 4 independent read-only subagents (`contract-reviewer`, `security-critic`, `performance-critic`, `ux-critic`), and automatic environment auditing.
- 🎨 **Intentional UI & Anti-Slop Craft** — No forced default purple palette; generates 3 distinct live visual directions (`docs/design-preview.html`), enforces 3-layer design tokens, locale-aware typography and `RTL`/`LTR` direction, and WCAG 2.1 AA, plus a safe guide for pluggable design skills ([`docs/design-skills.md`](docs/design-skills.md), Arabic guide).
- 🗺️ **Visual Roadmap & Learning Mode** — Auto-updating offline [`docs/roadmap.html`](.claude/scripts/roadmap/template.html), plain-language explanations, and an adaptive setup wizard (`SETUP_GUIDE.html`).
- 🌍 **Multi-Language Ready (`ar`, `en`, `zh-CN` + 1-File Translation)** — Switch languages instantly in `SETUP_GUIDE.html` or via CLI, or add your own language by translating a single JSON file ([`TRANSLATING.md`](TRANSLATING.md)).

<a id="supported-apps"></a>

### 🧰 Supported AI Coding Tools

| Tool | Enforcement Level | What You Get | Requirements | Quick Start |
|:-----|:------------------|:-------------|:-------------|:------------|
| 🟠 **Claude Code** | 🟢 **Full Automated Enforcement** | All hooks (`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`), 17 slash commands, 4 independent subagents, status line, Learning Mode | Paid Claude plan + Node.js 18+ (+ Git Bash on Windows) | [`#how-to-start`](#how-to-start) |
| 🧩 **OpenCode** | 🟡 **Beta Automated Enforcement** | Same `.claude/hooks/` via `.opencode/plugins/ag-launchpad.js`, approval permissions, 17 `/` commands, 4 subagents (no status line) | OpenCode 2+ + Node.js 18+ | [`#opencode-start`](#opencode-start) |
| 🖱️ **Cursor** | 🟡 **Beta Automated Enforcement** | Native `.cursor/hooks.json` running the same guards; commands triggered by name (`"run next"`), no approval dialog or status line | Cursor (Agent mode) + Node.js 18+ | [`#cursor-start`](#cursor-start) |
| 🟣 **Google Antigravity 2.0** | ⚪ **Rule-Guided** | All 37 governance rules via `.agents/AGENTS.md`, blueprints, setup wizard, visual roadmap generator (no host hooks), and independent subagents in App/CLI via `invoke_subagent` | Google Antigravity account | [`#antigravity-start`](#antigravity-start) |

<a id="choose"></a>

### 🧭 Where Should You Start?

- **Starting a brand-new project?** → Download or clone this repository as your project folder: [Start in 3 Steps](#quick-start).
- **Already have an existing project and want lightweight daily guards?** → Install only the **Guard Kit** with one command — no governance bloat, no changes to your `CLAUDE.md` or `AGENTS.md`: [Guard Kit for Existing Projects](#guard-kit).
- **Already have an existing project and want full governance & audit (any size)?** → Paste the one-step adoption prompt to merge safely on a new branch and measure project size (`project-size.mjs` → optional `SubQ Savant` 4M-token scan or 4-agent layered audit): [Full Brownfield Adoption](#adopt-existing) ([Arabic guide](docs/adopt-existing-project.md)).

---

<a id="quick-start"></a>

## ⚡ Quick Start in 3 Steps

| # | Step | How |
|:-:|:-----|:----|
| 1 | **Get the template** | Clone this repo or click **Code → Download ZIP** and rename the folder to your project name. |
| 2 | **Open the Setup Wizard (`SETUP_GUIDE.html`)** | Double-click [`SETUP_GUIDE.html`](SETUP_GUIDE.html) (works offline!). Pick your language at the top (**العربية**, **English**, or **简体中文**), answer 5 short steps, and click **Generate Kickoff Prompt**. |
| 3 | **Paste into your AI coding tool** | Open the project root in **Claude Code**, **OpenCode**, **Cursor**, or **Antigravity**, paste the generated prompt, and answer the brainstorming questions one by one. |

<p align="center">
  <img src="docs/images/setup-wizard-light.png#gh-light-mode-only" alt="AG Launchpad Setup Wizard" width="760">
  <img src="docs/images/setup-wizard-dark.png#gh-dark-mode-only" alt="AG Launchpad Setup Wizard Dark" width="760">
</p>

> 💡 **Switch project language anytime via CLI:**
> ```bash
> node .claude/scripts/set-lang.mjs en --init-templates     # English (LTR)
> node .claude/scripts/set-lang.mjs ar --init-templates     # العربية (RTL)
> node .claude/scripts/set-lang.mjs zh-CN --init-templates  # 简体中文 (LTR)
> ```

---

<a id="how-to-start"></a>

### 🟠 Claude Code Setup
1. Install **Node.js 18+** (and **Git for Windows** if on Windows, since Claude Code runs hooks via Git Bash).
2. Open the **project root folder** in Claude Desktop (**Code** tab) or run `claude` in the terminal. Accept **Trust Folder** when prompted.
3. Paste the prompt from `SETUP_GUIDE.html` (or type `/kickoff` directly in chat).

<a id="opencode-start"></a>

### 🧩 OpenCode Setup (Beta)
1. Install **OpenCode 2+** and **Node.js 18+**, then open the project root folder.
2. Paste the OpenCode prompt generated by `SETUP_GUIDE.html`. Use `/` anytime to trigger commands like `/next`.

<a id="cursor-start"></a>

### 🖱️ Cursor Setup (Beta)
1. Install **Node.js 18+**, open the project root folder in Cursor, and open an **Agent** chat.
2. Paste the Cursor prompt generated by `SETUP_GUIDE.html`. Trigger commands by name, e.g. `"run next"`.

<a id="antigravity-start"></a>

### 🟣 Google Antigravity 2.0 Setup
1. Open the project folder in **Google Antigravity 2.0** and start a new agent chat.
2. Paste the Antigravity prompt generated by `SETUP_GUIDE.html`.

---

<a id="guard-kit"></a>

## 🛡️ Guard Kit — For Existing Projects

Want only the automated safety and quality guards inside an existing repository (Node, Flutter, Python, Go, Rust, Java/Kotlin, .NET, PHP, Ruby, or Swift)?

```bash
# Install or update Guard Kit in any existing project (Claude Code + OpenCode + Cursor):
node .claude/scripts/guard-install.mjs /path/to/your-project --lang en

# Supported --lang values: ar | en | zh-CN (or any locale in locales/)
# Uninstall cleanly (restores settings.json, opencode.json, .cursor/hooks.json):
node .claude/scripts/guard-install.mjs /path/to/your-project --remove
```

What Guard Kit gives you without touching your existing code, `CLAUDE.md`, or `AGENTS.md`:
- **Proof Gate (`verify.mjs` + `stop-gate.mjs`)**: Auto-detects your project's lint/typecheck/test/build commands (or uses `.claude/launchpad.json`), blocks declaring "done" until checks pass, and flags drops in passing test counts.
- **Shortcut & Orphan Detector**: Catches `TODO`/`FIXME`, skipped tests, empty `catch` blocks, ignored errors, and newly created modules imported by nothing.
- **Secrets & Prompt-Injection Guard**: Blocks reading `.env` / Firebase admin keys, detects hardcoded API keys/JWTs, and warns on suspicious instructions in fetched web/MCP content.

---

<a id="adopt-existing"></a>

## 🏗️ Full Brownfield Adoption — For Existing Projects (Any Size)

Open your existing project in **Claude Code**, **OpenCode**, **Cursor**, or **Antigravity**, and paste this prompt into a new chat:

```text
Adopt AG Launchpad into this existing project safely without overwriting my code:
1. First create a new Git branch named chore/adopt-ag-launchpad (stop and tell me if there are uncommitted changes or Git is not initialized).
2. Clone https://github.com/bmubook/ag-launchpad-ar into a fresh temporary folder outside this project (git clone --depth 1).
3. Read docs/adopt-existing-project.md inside the cloned template and follow the safe-merge table strictly: if Guard Kit is installed, remove it first (guard-install.mjs . --remove); never run /kickoff; never overwrite my code, README.md, .env, .gitignore, CLAUDE.md, or .claude/settings.json (merge only what is needed); then delete the temp folder (or give me its path to delete).
4. Run node .claude/scripts/project-size.mjs . --json and report file count, estimated tokens, tier (small / large / massive), and topDirs.
5. Stop here, ask me to open a fresh chat session so the new rules/hooks load cleanly, and let me choose before any external upload between direct scan, optional SubQ Savant (stopping after dryRun: true for a second approval), or 4 parallel read-only audit subagents. Do not modify legacy production code without my approval.
```

> 💡 **After the merge finishes:** open a **new chat session** inside your project so the newly added rules and hooks load cleanly. Full details (merge table, `SubQ Savant` privacy rules, and 4-agent audit): [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md).

---

## 🌍 Languages & Adding Your Own Translation

Every user-facing hook message, CLI script, Setup Wizard label, Roadmap page, and starter template is powered by a single JSON file per language in [`locales/`](locales/):

| Code | Language | Direction | Status |
|:-----|:---------|:----------|:-------|
| `ar` | العربية | RTL | Built-in (Option 1 in Wizard) |
| `en` | English | LTR | Built-in (Wizard default) |
| `zh-CN` | 简体中文 | LTR | Built-in |

Want to add French, Spanish, Turkish, Japanese, Urdu, or any other language? **Copy [`locales/_template.json`](locales/_template.json), translate the values, run `node .claude/scripts/i18n-check.mjs --sync`, and open a PR.** Full 4-step guide in [`TRANSLATING.md`](TRANSLATING.md).

---

## ⌨️ Claude Code Commands (17 Skills)

| Command | When to Use | What It Does |
|:--------|:------------|:-------------|
| `/kickoff` | First session | Records project info, language, experience level, runs `/env-audit`, populates `project_map.md` |
| `/grill-me` | New idea or feature | Multiple-choice brainstorming (max 2 questions at a time) → proposes `/blueprint` and `/quality-setup` |
| `/blueprint` | Choosing tech stack | Recommends matching blueprint (`web`, `flutter`, `react-native`, `backend` + Firebase/Supabase + optional `ai-layer.md`) |
| `/quality-setup` | After stack approval | Configures formatter, linter, first real test, `lint`/`test`/`build` scripts, and GitHub CI |
| `/next` | "What should I build next?" | Picks top-priority task, finalizes 4-sentence flow contract (reviewed by `contract-reviewer`), and builds it |
| `/fix` | Bug or unexpected behavior | Reproduces bug, finds root cause, works on `fix/...` branch, writes regression test (3–5 retry cap) |
| `/launch-check` | Before production release | Audits build, security rules, leaked keys in bundle, live headers, accessibility, and RTL/LTR → `docs/launch-report.md` |
| `/env-audit` | After kickoff or new machine | Audits OS, Node/Python/Git/Java/Docker/Supabase CLI, and 16 local ports |
| `/consensus-gate` | Before major changes | Runs 3 independent read-only reviewers in parallel (`security-critic`, `performance-critic`, `ux-critic`) |
| `/document` | After verified code edits | Updates `changelog.md`, `project_map.md`, `bugs_log.md`, `decisions_log.md`, and regenerates `docs/roadmap.html` |
| `/checkpoint` | Long conversation | Forces rule re-read and prints current phase/mode anchor |
| `/import-skill` | Importing external skills | Security-scans external skills against prompt injection before installation |
| `/health-check` | End of phase | Computes objective health metrics and saves `docs/health-report.md` |
| `/db-change` | Schema or rules changes | Updates Firebase rules/indexes (tested on emulator) or Supabase SQL + pgTAP tests on local DB |
| `/supabase-security` | Any Supabase table/RPC/policy | Applies 96-vulnerability checklist across RLS, grants, storage, auth, and payments |
| `/explain` | Unfamiliar term/file/error | Plain-language explanation with analogy and updates `docs/glossary.md` |
| `/project-status` | Anytime | Read-only status dashboard + 6 architectural bloat signals |

---

<a id="tested"></a>

## 🧪 Automated Enforcement & Real Tests

Everything in the enforcement layer is tested with a zero-dependency Node.js test suite (`node .claude/tests/hooks.test.mjs` — **1,124 assertions across 16 test suites**, covering hooks, host bridges, attack vectors, prompt injection, ReDoS protection, roadmap generation, Guard Kit, template drift guard, and i18n).

<a id="requirements"></a>

## 📋 Requirements

- **Node.js 18+** (required for all hooks and scripts)
- **Git** (on Windows with Claude Code: **Git for Windows** is required so hooks run under Git Bash)
- **AI Tool**: Claude Code (Desktop or CLI), OpenCode 2+, Cursor (Agent mode), or Google Antigravity 2.0
- *(Later, for backend/data phases)*: Firebase CLI + **JDK 21+** for Firebase Emulators, **or** Supabase CLI + Docker Desktop for local pgTAP testing

<a id="known-limits"></a>

## 🚧 Known Limits

- **Antigravity 2.0** has no hook mechanism, so rules are honored by the agent reading `.agents/AGENTS.md` rather than enforced by Node hooks.
- **Cursor** lacks interactive approval prompts in hooks; commands requiring approval in Claude Code are denied cleanly in Cursor.
- Detailed limits & security test tables (Arabic docs): [`docs/known-limits.md`](docs/known-limits.md), [`docs/testing-and-security.md`](docs/testing-and-security.md), [`README.ar.md`](README.ar.md).

## 📚 Additional Guides (Arabic)

- Pairing with **Elephant-Goldfish Model (EGM)** for large features: [`docs/egm-integration.md`](docs/egm-integration.md).
- Idea decomposition framework (3 lenses × 4 stations): [`docs/idea-decomposition.md`](docs/idea-decomposition.md).
- Tool controls, permission modes & slash (`/`) commands guide: [`docs/tool-controls-and-shortcuts.md`](docs/tool-controls-and-shortcuts.md).
- Brownfield adoption guide for large existing projects (`project-size.mjs`, optional `SubQ` 4M-token scan, or 4-agent layered audit): [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md).

---

## 🤝 Contributing & License

Contributions, bug reports, new skills/rules, and language translations are welcome!
- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines and [`TRANSLATING.md`](TRANSLATING.md) to add a new language.
- Licensed under the [MIT License](LICENSE).
