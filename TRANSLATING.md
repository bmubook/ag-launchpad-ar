# Translating AG Launchpad | ترجمة القالب إلى لغتك

[English](#english) | [العربية](#العربية)

---

## English

Anyone can add a new language to **AG Launchpad** by translating **one JSON file** — no code changes required. All hooks, scripts, the Setup Wizard (`SETUP_GUIDE.html`), the visual Roadmap (`docs/roadmap.html`), Guard Kit CLI, and project templates automatically adapt to your language and text direction (`rtl` or `ltr`).

### Supported Languages
1. **العربية (`ar`)** — RTL (Option 1 in Setup Wizard)
2. **English (`en`)** — LTR (Default Setup Wizard interface)
3. **简体中文 (`zh-CN`)** — LTR

### Add a New Language in 4 Steps

1. **Copy the template file**
   ```bash
   cp locales/_template.json locales/fr.json
   ```
   *(Replace `fr` with your ISO language code, e.g. `es`, `de`, `ja`, `tr`, `pt-BR`.)*

2. **Translate `locales/fr.json`**
   - Update `meta`: set `code` (`"fr"`), `name` (`"French"`), `nativeName` (`"Français"`), `dir` (`"ltr"` or `"rtl"`), `dateLocale` (`"fr-FR"`), and `fontFamily`.
   - Translate all string values.
   - **Keep `{placeholders}` intact** (such as `{count}`, `{name}`, `{file}`, `{run}`, `{lang}`).
   - Do not change JSON keys.

3. **Sync and validate**
   ```bash
   node .claude/scripts/i18n-check.mjs --sync
   node .claude/tests/i18n.test.mjs
   ```
   `i18n-check.mjs --sync` verifies key parity, placeholder parity, and rebuilds `setup-guide/locales.js` so `SETUP_GUIDE.html` includes your language offline.

4. **Open a Pull Request**
   Commit `locales/fr.json` and `setup-guide/locales.js`, then open a Pull Request against `main`.

### Switching Project Language
- **Full Template:** `node .claude/scripts/set-lang.mjs en --init-templates` (or `zh-CN`, `ar`, etc.)
- **List Available Languages:** `node .claude/scripts/set-lang.mjs --list`
- **Guard Kit (existing projects):** `node .claude/scripts/guard-install.mjs <your-project> --lang en`

---

<div dir="rtl">

## العربية

يمكن لأي مساهم إضافة لغة جديدة إلى **AG Launchpad** بترجمة **ملف JSON واحد فقط** دون أي تعديل على الكود. تتكيف جميع الخطافات والسكربتات ومعالج الإقلاع (`SETUP_GUIDE.html`) وخارطة الطريق (`docs/roadmap.html`) وحقيبة الحارس وقوالب المشروع تلقائياً مع اللغة واتجاه الكتابة (`rtl` أو `ltr`).

### اللغات المدعومة حالياً
1. **العربية (`ar`)** — من اليمين لليسار (الخيار الأول في معالج الإقلاع)
2. **English (`en`)** — من اليسار لليمين (الافتراضي في واجهة معالج الإقلاع)
3. **简体中文 (`zh-CN`)** — الصينية المبسطة، من اليسار لليمين

### إضافة لغة جديدة في 4 خطوات

1. **انسخ الملف المرجعي**
   ```bash
   cp locales/_template.json locales/fr.json
   ```
   *(استبدل `fr` برمز لغتك مثل `es` أو `tr` أو `ur` أو `id`.)*

2. **ترجم القيم داخل `locales/fr.json`**
   - عدّل قسم `meta`: `code` و`name` و`nativeName` و`dir` (`"rtl"` أو `"ltr"`) و`dateLocale` و`fontFamily`.
   - ترجم النصوص فقط، ولا تغيّر أسماء المفاتيح.
   - **حافظ على المتغيرات `{...}` كما هي** (مثل `{count}` و`{name}` و`{file}` و`{run}` و`{lang}`).

3. **افحص وزامن المعالج**
   ```bash
   node .claude/scripts/i18n-check.mjs --sync
   node .claude/tests/i18n.test.mjs
   ```
   يتأكد السكربت من تطابق المفاتيح والمتغيرات ويدمج لغتك تلقائياً في `setup-guide/locales.js` لتعمل في `SETUP_GUIDE.html` دون إنترنت.

4. **أرسل Pull Request**
   ارفع ملف الترجمة و`setup-guide/locales.js` وافتح Pull Request إلى `main`.

### تبديل لغة المشروع
- **القالب الكامل:** `node .claude/scripts/set-lang.mjs ar --init-templates` (أو `en` أو `zh-CN`)
- **عرض اللغات المتوفرة:** `node .claude/scripts/set-lang.mjs --list`
- **حقيبة الحارس (لمشروع قائم):** `node .claude/scripts/guard-install.mjs <مسار-مشروعك> --lang en`

</div>
