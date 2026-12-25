---
paths:
  - "**/*.{html,htm,css,scss,sass,less,jsx,tsx,vue,svelte,astro,dart}"
  - "**/tokens.*"
  - "**/{styles,components,pages,screens,widgets,layouts,theme,ui}/**"
  - "**/locales/**"
  - "**/app/**/{page,layout}.{js,ts,jsx,tsx}"
---

# قواعد الواجهات — تحميل تلقائي عند العمل على ملفات الواجهات

<!-- يُحمَّل هذا الملف فقط عندما يقرأ Claude ملفاً يطابق الأنماط أعلاه، لإبقاء سياق الجلسة ضمن ميزانية CLAUDE.md. -->

> [!IMPORTANT]
> أنت تعمل الآن على ملفات واجهات. **قبل أي تعديل** اقرأ `rules_ui.md` كاملاً إن لم تكن قرأته في هذه الجلسة، والتزم بالمسار الإلزامي لبناء الواجهات بترتيبه الحتمي.

<div dir="rtl">

* مصدر القيم الوحيد: ملف المتغيرات ثلاثي الطبقات (البند 32 — `tokens.css` للويب، `lib/core/theme/app_tokens.dart` لـ Flutter، `src/theme/tokens.ts` لـ React Native) مشتقاً من الاتجاه المختار في `docs/design-preview.html`. لا ألوان ولا خطوط ولا تباعد مكتوبة يدوياً.
* الاتجاه واللغة: `<html dir="..." lang="...">` مطابق للغة المشروع النشطة، و CSS Logical Properties (`margin-inline-start` لا `margin-left`، و`text-align: start`)، و `line-height` مناسب للغة (≥ 1.7 للعربية، ≥ 1.6 للصينية، ≥ 1.5 للاتينية).
* لا نصوص مكتوبة داخل المكونات — كل النصوص في `locales/<lang>.json` (البند 30).
* التزم بالحرفة البصرية ومنع البهتان (البند 32.هـ — `rules_ui.md`)، وقبل اعتماد أي تعديل كبير على الواجهات: `/consensus-gate` (يُفعّل `ux-critic` تلقائياً).

</div>
