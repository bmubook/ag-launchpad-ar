<div dir="rtl">

<h3 align="center">
  🌐 <strong>العربية (الحالية)</strong> &nbsp;|&nbsp;
  <a href="README.md">English</a> &nbsp;|&nbsp;
  <a href="README.zh-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="TRANSLATING.md">🌍 أضف لغتك</a>
</h3>

<p align="center">
  <img src="https://img.shields.io/badge/Claude_Code-Supported-d97757?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/OpenCode-Beta-3b82f6?style=for-the-badge" alt="OpenCode (Beta)">
  <img src="https://img.shields.io/badge/Cursor-Beta-111111?style=for-the-badge" alt="Cursor (Beta)">
  <img src="https://img.shields.io/badge/Antigravity_2.0-Template-6c63ff?style=for-the-badge&logo=google&logoColor=white" alt="Antigravity 2.0">
  <img src="https://img.shields.io/badge/Arabic_First-AR_|_EN_|_ZH-2dd4a8?style=for-the-badge" alt="Arabic First">
  <img src="https://img.shields.io/badge/Firebase-Standard-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase">
  <img src="https://img.shields.io/badge/Supabase-Supported-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Version-4.33-f59e0b?style=for-the-badge" alt="Version 4.33">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License">
</p>

<h1 align="center">⚡ AG Launchpad AR</h1>

<p align="center">
  <strong>قالب إقلاع عربي وطبقة حماية آلية لوكلاء البرمجة بالذكاء الاصطناعي</strong><br>
  يحوّل <strong>Claude Code</strong> و<strong>OpenCode</strong> و<strong>Cursor</strong> و<strong>Google Antigravity 2.0</strong> إلى مهندس برمجيات منضبط بـ 37 بنداً حاكماً و4 وكلاء مراجعة مستقلين.
</p>

---

<a id="choose"></a>

## 🧭 اختر مسارك مباشرةً

| 🆕 مشروع جديد | 🏗️ لديّ مشروع قائم (التبنّي الكامل) | 🛡️ لديّ مشروع قائم (الحارس فقط) |
|:---|:---|:---|
| تبدأ فكرة من الصفر وتريد رحلة كاملة من العصف الذهني حتى الإطلاق.<br>القالب نفسه يصير مجلد مشروعك.<br><br>**[👇 ابدأ مشروعاً جديداً](#new-project)** | مشروع شغّال (أياً كان عمره أو حجمه) وتريد حوكمة كاملة وفحصاً بالسياق الطويل عبر خدمة خارجية اختيارية **`SubQ Savant` (حتى 4M توكن — وحدة قياس نص النموذج)** أو 4 وكلاء محليين مجانيين دون لمس كودك.<br><br>**[👇 تبنّي القالب في مشروع قائم](#adopt-existing)** | مشروع شغّال وتريد فرامل أمان يومية فقط (3 كيلوبايت — حجم ملف قواعد الحارس في السياق) تمنع «تم» بلا اختبار وتحمي `.env`.<br><br>**[👇 ركّب الحارس فقط](#guard-kit)** |

---

<a id="new-project"></a>
<a id="quick-start"></a>

## 🆕 مشروع جديد (3 خطوات)

| # | الخطوة | كيف |
|:-:|:-------|:----|
| 1 | **حمّل القالب** | اضغط **Code ← Download ZIP** أعلى الصفحة وفك الضغط باسم مشروعك بالإنجليزية (أو `git clone https://github.com/bmubook/ag-launchpad-ar.git <your-project-name>`) — **القالب نفسه يصير مجلد مشروعك**. |
| 2 | **شغّل معالج الإقلاع** | افتح **`SETUP_GUIDE.html`** بالنقر المزدوج (5 خطوات، يعمل دون إنترنت، يدعم العربية والإنجليزية والصينية)، أو تجاوز ذلك للخطوة 3 واكتب `/kickoff`. |
| 3 | **ابدأ البناء** | افتح المجلد الجذري في **Claude Code** أو **OpenCode** أو **Cursor** أو **Antigravity**، والصق النص المولَّد (أو اكتب `/kickoff` أو «السلام عليكم») ليقودك خطوة بخطوة حتى الإطلاق. |

<p align="center">
  <img src="docs/images/setup-wizard-light.png" alt="مولّد الإقلاع — الوضع الفاتح" width="49%">
  <img src="docs/images/setup-wizard-dark.png" alt="مولّد الإقلاع — الوضع الداكن" width="49%">
</p>

> 💡 **التفاصيل الكاملة لكل بيئة والمتطلبات:** [`SETUP_GUIDE.md`](SETUP_GUIDE.md) · لتبديل اللغة من الطرفية: `node .claude/scripts/set-lang.mjs <ar|en|zh-CN>`

---

<a id="adopt-existing"></a>

## 🏗️ لديّ مشروع قائم — التبنّي الكامل (أياً كان حجمه)

لدمج الحوكمة الكاملة وقياس الحجم وفحص الكود بالسياق الطويل عبر **`SubQ Savant` (سياق 4 ملايين توكن)** أو 4 وكلاء محليين دون الكتابة فوق كودك، افتح مشروعك في برنامجك والصق هذه الرسالة في **محادثة جديدة**:

```text
أريد تبنّي قالب AG Launchpad على هذا المشروع القائم بأمان تام دون المساس بكودي الحالي:
1. أنشئ أولاً فرع Git جديد باسم chore/adopt-ag-launchpad (وتوقّف وأخبرني لو كانت هناك تعديلات غير محفوظة أو لم يكن Git مهيأً).
2. انسخ القالب https://github.com/bmubook/ag-launchpad-ar إلى مجلد مؤقت جديد خارج هذا المشروع (git clone --depth 1) واقرأ ملف docs/adopt-existing-project.md داخله.
3. قبل أي دمج، افحص 3 شروط أمان وتوقّف لتسألني فوراً إن ظهر تعارض:
   - إن وُجد مجلد .claude/launchpad/ (حقيبة الحارس) فاستأذنني أولاً، وبعد موافقتي أزِله بتشغيل guard-install.mjs من المجلد المؤقت مع مسار مشروعي و --remove.
   - افحص git check-ignore -q .claude: إن كان .claude/ مستثنى في .gitignore خذ نسخة احتياطية من .claude/settings.json أولاً ونبّهني لأن Git لن يتراجع عنه تلقائياً.
   - افحص (دون حساسية لحالة الأحرف على Windows) إن كان لمشروعي حوكمة مسبقة (مثل MASTER_RULES.md أو PROJECT_MAP.md أو Hook توقف قائم): توقّف واسألني قبل دمج نظامين متصادمين أو بوابتَي Stop معاً.
4. إذا لم يوجد تعارض، ادمج اللازم فقط حسب جدول الدمج (لا تشغّل /kickoff، ولا تستبدل كودي أو README.md أو .env أو .gitignore أو CLAUDE.md أو .claude/settings.json)، ثم احذف المجلد المؤقت وشغّل node .claude/scripts/project-size.mjs . --json.
5. اعرض لي خلاصة قصيرة وبسيطة للمبتدئ (12 سطراً كحد أقصى بلا تعقيد ولا خيارات غير مناسبة لحجم مشروعي)، واطلب مني فتح محادثة جديدة. افصل مجلدات الكود الفعلي عن مجلدات المراجع/الوثائق: إذا تجاوز الكود 500K توكن أوصِ بـ SubQ Savant أولاً (4M توكن / حتى 25 MiB في الـ API، مع استبعاد .temp/، والتوقف بعد dryRun: true للتحقق من سقوف غلاف MCP وتقسيم الدفعات فقط إن تجاوزت سقوف الغلاف — مع تنبيهي أن SubQ يستغرق بطبيعته أكثر من 3 دقائق وأن حد 3 دقائق افتراضي في MCP المحلي لا SubQ فارفع المهلة المحلية إن أمكن أو قسّم فقط عند تعذّر رفعها — وعدم إعادة المحاولة تلقائياً عند انقطاع المهلة حمايةً للرصيد، وعرض أسماء الملفات المنقّحة فقط دون قيمها قبل الموافقة الثانية) — وإذا لم تكن أداة subq_audit_files مربوطة بعد فاشرح لي بـ 3 خطوات كيف أسجّل في https://console.subq.ai وأربطها، مع عرض الـ 4 وكلاء المحليين كبديل محلي/للسرية — ولا تعدّل أي كود تشغيلي قبل موافقتي.
```

> 💡 **بعد انتهاء الدمج:** افتح **محادثة جديدة** داخل مشروعك لتُحمَّل القواعد والـ Hooks نظيفاً، ثم اختر مسار الفحص المناسب. التفاصيل الكاملة (شاملة `SubQ Savant` حتى 4M توكن وجدول الدمج): [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md).

---

<a id="guard-kit"></a>

## 🛡️ لديّ مشروع قائم — الحارس فقط (Guard Kit)

فرامل أمان خفيفة (**3 كيلوبايت** — حجم ملف قواعد الحارس في السياق) لـ **Claude Code** و**OpenCode** و**Cursor** بأي لغة برمجة، دون تعديل كودك أو `CLAUDE.md` — تمنع إعلان «تم» قبل نجاح الاختبارات وتحمي ملفات `.env`. افتح مشروعك والصق هذه الجملة لوكيلك:

```text
ركّب «حارس AG Launchpad» في هذا المشروع: انسخ القالب https://github.com/bmubook/ag-launchpad-ar إلى مجلد مؤقت جديد خارج هذا المشروع (git clone --depth 1)، ثم شغّل من مجلد القالب: node .claude/scripts/guard-install.mjs ومعه المسار الكامل لهذا المشروع. بعدها أخبرني بما طبعه الأمر بكلمات بسيطة.
```

> 📖 اللغات العشر المدعومة وأمر الإزالة (`--remove`): [`docs/guard-kit.md`](docs/guard-kit.md).

---

<a id="supported-apps"></a>

## 🧰 التطبيقات المدعومة

| التطبيق | مستوى الإنفاذ | أبرز ما تحصل عليه | البدء |
|:--------|:-------------|:-----------------|:------|
| 🟠 **Claude Code** | 🟢 **فرض آلي كامل** | Hooks تمنع المخالفة، **17 أمراً**، **4 وكلاء مراجعة مستقلون**، وضع التعلّم، سطر الحالة | [SETUP_GUIDE.md](SETUP_GUIDE.md#claude-code-path) |
| 🧩 **OpenCode** (تجريبي) | 🟡 **فرض آلي + موافقة** | نفس الـ Hooks مع نافذة موافقة، `17 أمراً` في `/`، `4 وكلاء مراجعة مستقلون` | [SETUP_GUIDE.md](SETUP_GUIDE.md#opencode-path) |
| 🖱️ **Cursor** (تجريبي) | 🟡 **فرض آلي** | نفس الحواجز (المشكوك فيه يُمنع بلا نافذة موافقة)، الأوامر بالاسم | [SETUP_GUIDE.md](SETUP_GUIDE.md#cursor-path) |
| 🟣 **Google Antigravity 2.0** | ⚪ **قواعد مكتوبة** | الـ 37 بنداً عبر `.agents/AGENTS.md` والمخططات ووكلاء فرعيون مستقلون في App/CLI | [SETUP_GUIDE.md](SETUP_GUIDE.md#antigravity-path) |

> 📋 **المتطلبات الأساسية:** **Node.js 18+** و **Git** (على ويندوز مع Claude Code: **Git for Windows**).

---

<a id="tested"></a>
<a id="known-limits"></a>

## 📚 التوثيق والأدلة الكاملة

| الموضوع | الرابط |
|:--------|:-------|
| **دليل الإقلاع والبيئات والمتطلبات** | [`SETUP_GUIDE.md`](SETUP_GUIDE.md) |
| **الأوامر الـ 17، والـ Hooks التلقائية، وهيكلة الملفات** | [`docs/how-rules-work.md`](docs/how-rules-work.md) ([الأوامر](docs/how-rules-work.md#commands) · [الـ Hooks](docs/how-rules-work.md#auto-hooks)) |
| **المخططات التقنية (Firebase / Supabase / طبقة AI)** | [`blueprints/README.md`](blueprints/README.md) · [`blueprints/ai-layer.md`](blueprints/ai-layer.md) |
| **رحلة المبتدئ، خارطة الطريق، وحماية Supabase** | [`docs/beginner-success.md`](docs/beginner-success.md) |
| **تفكيك الأفكار قبل الكود (3 عدسات × 4 محطات)** | [`docs/idea-decomposition.md`](docs/idea-decomposition.md) |
| **تصميم الواجهات ومكافحة التصاميم المكرّرة (`Anti-AI-Slop`) والمهارات الاختيارية** | [`docs/design-skills.md`](docs/design-skills.md) |
| **أوضاع الموافقة وأوامر زر `/` (`/goal` و`/btw`)** | [`docs/tool-controls-and-shortcuts.md`](docs/tool-controls-and-shortcuts.md) |
| **التبنّي الكامل للمشاريع القائمة وفحص السياق الطويل عبر `SubQ Savant` (`4M` توكن)** | [`docs/adopt-existing-project.md`](docs/adopt-existing-project.md) |
| **التكامل مع Elephant-Goldfish Model (EGM)** | [`docs/egm-integration.md`](docs/egm-integration.md) |
| **الاختبارات الفعلية (`1,144` تحققاً في 16 مجموعة) وحقن الأوامر** | [`docs/testing-and-security.md`](docs/testing-and-security.md) |
| **صفحة المشروع الحية (`SEO`/`AEO`/`GEO`) ودليل النماذج (`llms.txt`)** | [الموقع المباشر](https://bmubook.github.io/ag-launchpad-ar/) · [`llms.txt`](llms.txt) |
| **الحدود المعروفة لكل بيئة** | [`docs/known-limits.md`](docs/known-limits.md) |
| **الترجمة والمساهمة والرخصة (`MIT`)** | [`TRANSLATING.md`](TRANSLATING.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`LICENSE`](LICENSE) |

---

<div dir="ltr">

**AG Launchpad** is an Arabic-first, multi-language starter template (`ar`, `en`, `zh-CN`) for **Claude Code**, **OpenCode 2**, **Cursor**, and **Google Antigravity 2.0** — shipping 37 governance rules, automated Node.js hooks, four independent review subagents, Firebase/Supabase blueprints, and an optional AI app layer. See [English README](README.md). MIT licensed.

</div>

</div>
