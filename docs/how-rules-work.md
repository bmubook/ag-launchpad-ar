<div dir="rtl">

> [← العودة إلى README](../README.ar.md)

## 🔁 كيف تعمل القواعد نفسها في البيئتين؟

| المفهوم في القواعد | Antigravity | Claude Code |
|---|---|---|
| ملف فرض القواعد | `.agents/AGENTS.md` | `CLAUDE.md` (يُحمَّل تلقائياً ويستورد الملفات الحاكمة بـ `@`) |
| بروتوكول بداية الجلسة | قراءة يدوية للملفات التسعة | الملفات 1-4 تُستورد عبر `CLAUDE.md`، والملف 5 عبر `.claude/rules/`، والملفات 6-9 يلخّصها Hook بداية الجلسة |
| بيئة العزل (Sandbox) | الـ Sandbox المدمج | فرع Git مؤقت + تشغيل الاختبارات عبر أداة Bash (+ `/sandbox` اختيارياً على macOS/Linux/WSL) |
| الطرفية عبر MCP | خادم MCP للطرفية | أداة Bash المدمجة |
| مجلد المهارات | `skills/` | `.claude/skills/<الاسم>/SKILL.md` |
| شبكة الإجماع | وكلاء فرعيون مستقلون في Antigravity App/CLI، أو تقمّص 3 شخصيات في النسخ التي لا تدعم الوكلاء الفرعيين | 3 وكلاء فرعيين مستقلين (`security-critic`, `performance-critic`, `ux-critic`) عبر `/consensus-gate` |
| العصف الذهني `/grill-me` | أمر Antigravity | مهارة `/grill-me` بأداة AskUserQuestion (أسئلة اختيار من متعدد) |
| نقطة التفتيش كل 15 رداً | التزام ذاتي | Hook تلقائي كل 15 رسالة وبعد ضغط السياق + `/checkpoint` |
| الترجيع | Git | Git + نقاط الاسترجاع المدمجة `/rewind` |
| البحث عن التوثيق الرسمي | مهارة البحث | WebSearch / WebFetch |

> 🖱️ **وفي Cursor:** ملف `AGENTS.md` في الجذر يحيل الوكيل إلى القواعد نفسها ويذكر مقابل كل أداة من أدوات Claude Code (القسم 2 منه)، و `.cursor/hooks.json` يشغّل الـ Hooks نفسها عبر طبقة تترجم مدخلات Cursor ومخرجاته.
>
> 🧩 **وفي OpenCode:** يقرأ `AGENTS.md` نفسه، وإضافة القالب `.opencode/plugins/ag-launchpad.js` تضع `CLAUDE.md` والملفات الحاكمة الأربعة في سياق الوكيل كما يستوردها Claude Code، وتشغّل الـ Hooks نفسها. الأوامر في `.opencode/commands/` تحمّل المهارات من `.claude/skills/`، ووكلاء المراجعة في `.opencode/agents/` يقرؤون تعليماتهم من `.claude/agents/`، فلا تُكرَّر القواعد في مكانين.

---

## 📂 محتويات القالب

```
ag-launchpad-ar/
├── 📄 CLAUDE.md               ← مدخل Claude Code (يُحمَّل تلقائياً ويستورد القواعد)
├── 📁 .claude/                ← طبقة Claude Code
│   ├── ⚙️ settings.json       ← الصلاحيات + الـ Hooks + سطر الحالة
│   ├── 📁 hooks/              ← سكربتات Node تنفّذ القواعد آلياً
│   ├── 📁 scripts/            ← الفحص البيئي + أحجام الملفات + قياس حجم المشروع (project-size.mjs) + بوابة الإثبات + تقرير الصحة + خارطة الطريق + فحص ما قبل الإطلاق
│   │                             + guard-install.mjs و guard-kit/ (تركيب حقيبة الحارس في مشروع قائم)
│   ├── 📁 agents/             ← وكلاء المراجعة الأربعة (الأمن / الأداء / تجربة المستخدم / قارئ العقد)
│   ├── 📁 skills/             ← المهارات الـ 17 (/kickoff، /next، /fix ...)
│   ├── 📁 rules/              ← قواعد الواجهات (تُحمَّل عند العمل على ملفات UI)
│   ├── 📁 tests/              ← اختبارات طبقة الإنفاذ (node .claude/tests/hooks.test.mjs)
│   └── 📊 statusline.mjs      ← سطر الحالة (في الطرفية)
├── 📁 .agents/                ← مجلد التخصيص الحاكم لـ Antigravity
│   └── 📄 AGENTS.md           ← ملف فرض القواعد تلقائياً (يُحقن في سياق الوكيل)
├── 📄 AGENTS.md               ← مدخل Cursor والأدوات التي تقرأ AGENTS.md من الجذر
├── 📁 .cursor/
│   └── ⚙️ hooks.json          ← تسجيل Hooks القالب في Cursor
├── 🙈 .cursorignore           ← يحجب ملفات الأسرار عن وكيل Cursor
├── 📁 .opencode/              ← طبقة OpenCode
│   ├── 📁 plugins/            ← إضافة القالب: تشغّل الـ Hooks وتحمّل القواعد
│   ├── 📁 commands/           ← الأوامر الـ 17 في قائمة / (تحمّل المهارات من .claude/skills)
│   └── 📁 agents/             ← وكلاء المراجعة الأربعة (يقرؤون تعليماتهم من .claude/agents)
├── ⚙️ opencode.json           ← صلاحيات OpenCode: منع ملفات الأسرار وسؤالك قبل الأوامر الخطرة
├── 📁 blueprints/             ← مخططات تقنية جاهزة (مشتركة بين البيئتين)
│   ├── 📄 README.md           ← فهرس المخططات وكيف تختار
│   ├── 🌐 web.md              ← تطبيق ويب متجاوب
│   ├── 📱 flutter.md          ← تطبيق جوال Flutter و Dart
│   ├── 📱 react-native.md     ← تطبيق جوال React Native
│   ├── 🗄️ backend.md          ← باك إند وقاعدة بيانات فقط
│   ├── 🐘 supabase.md         ← أساس بيانات بديل لأي مخطط: Supabase بدل Firebase
│   └── 🤖 ai-layer.md         ← طبقة اختيارية لأي مخطط فيه ميزات ذكاء اصطناعي
├── 📁 docs/
│   ├── 📖 glossary.md         ← قاموس المصطلحات (يكبر مع مشروعك)
│   ├── 🎨 design-skills.md    ← دليل مهارات التصميم القابلة للتركيب بأمان
│   ├── 🧩 idea-decomposition.md ← دليل تفكيك الأفكار (3 عدسات × 4 محطات) قبل الكود
│   ├── 🎛️ tool-controls-and-shortcuts.md ← دليل أوضاع الموافقة (Auto/Accept Edits/Turbo) وأوامر زر /
│   ├── 🤝 egm-integration.md  ← دليل التكامل مع Elephant-Goldfish Model (EGM)
│   ├── 🎯 beginner-success.md ← رحلة المبتدئ وماذا تفعل عندما...؟
│   ├── 🛡️ guard-kit.md        ← دليل حقيبة الحارس للمشاريع القائمة
│   ├── 🏗️ adopt-existing-project.md ← دليل التبنّي الكامل لمشروع قائم (قياس الحجم + SubQ 4M أو 4 وكلاء)
│   ├── 🧪 testing-and-security.md ← الاختبارات الفعلية وجدول حقن الأوامر
│   ├── 🚧 known-limits.md     ← الحدود المعروفة لكل بيئة
│   ├── 🗺️ roadmap.html        ← خارطة الطريق المرئية (تُنشأ بعد الإقلاع وتتحدث تلقائياً)
│   ├── 🕘 template-changelog.md ← سجل تطوير القالب نفسه (سجل مشروعك يبقى نظيفاً)
│   └── 🖼️ images/             ← صور الصفحة
├── 🖥️ SETUP_GUIDE.html       ← مولّد الإقلاع: معالج خطوة بخطوة للبيئتين (افتحه بالنقر المزدوج)
├── 📁 setup-guide/            ← ملفات المولّد: tokens.css، styles.css، theme.js، prompts.js، ui.js، app.js، locales.js
├── 📁 locales/                ← ملفات الترجمة (ar.json، en.json، zh-CN.json، _template.json)
├── 📄 SETUP_GUIDE.md          ← دليل الإقلاع النصّي للبيئتين
├── 📜 master_rules.md         ← الدستور الرئيسي (فهرس + أولويات + اسم النداء + RTL)
├── 🔒 rules_security.md      ← قواعد الأمن السيبراني
├── 📐 rules_code_quality.md   ← جودة الكود + 12 معيار حديث
├── 🔄 rules_workflow.md       ← سير العمل + وعي معماري + استشعار نمو
├── 🎨 rules_ui.md             ← واجهات + أداء + i18n + توطين ثقافي
├── 📊 project_map.md          ← خريطة المشروع (14 قسماً، آخرها فهرس التدفقات ودروس المشروع)
├── 📝 changelog.md            ← سجل تغييرات مشروعك (Conventional Commits) — يصل فارغاً ويبدأ من الإقلاع
├── 🐛 bugs_log.md             ← سجل الأخطاء (مع أولويات ومحاولات)
├── 💡 decisions_log.md        ← سجل القرارات التقنية (ADR)
├── 🔑 .env.example            ← قالب المتغيرات البيئية
└── 🚫 .gitignore              ← استثناءات Git
```

---


</div>
