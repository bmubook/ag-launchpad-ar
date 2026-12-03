/* أدوات العرض المشتركة والتدويل لمولّد الإقلاع: i18n، إنشاء العناصر بأمان، بطاقات المراجعة، التنبيه، والنسخ. */
(function () {
  'use strict';

  const LANG_KEY = 'ag-launchpad-ar.lang';
  const BUNDLE = window.AGL_LOCALES || { order: ['en'], defaultLang: 'en', locales: {} };
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* غير متاح */ } },
    remove(key) { try { localStorage.removeItem(key); } catch { /* تجاهل */ } },
  };
  let currentLang = storage.get(LANG_KEY);
  if (!currentLang || !BUNDLE.locales[currentLang]) currentLang = BUNDLE.defaultLang || BUNDLE.order[0] || 'en';

  const lookup = (obj, path) => path.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), obj);
  const fmt = (str, vars) => String(str).replace(/\{([A-Za-z0-9_]+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  function t(key, vars) {
    const val = lookup(BUNDLE.locales[currentLang], key) ?? lookup(BUNDLE.locales.en, key);
    return typeof val === 'string' ? fmt(val, vars) : (val !== undefined ? val : key);
  }
  function setLang(code) {
    if (!BUNDLE.locales[code]) return false;
    currentLang = code;
    storage.set(LANG_KEY, code);
    return true;
  }
  window.AGLI18n = {
    bundle: BUNDLE,
    storage,
    getLang: () => currentLang,
    setLang,
    locale: () => BUNDLE.locales[currentLang] || BUNDLE.locales.en,
    t,
  };

  /** إنشاء عنصر بنص آمن (textContent) — بيانات المستخدم لا تمر عبر innerHTML أبداً. */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** بطاقة مراجعة: عنوان + زر تعديل + قائمة (التسمية / القيمة). */
  function reviewGroup(title, rows, onEdit) {
    const edit = el('button', 'btn-link', t('wizard.review.edit'));
    edit.type = 'button';
    edit.setAttribute('aria-label', t('wizard.review.editAria', { title }));
    edit.addEventListener('click', onEdit);
    const head = el('div', 'review-head');
    head.append(el('h3', '', title), edit);
    const dl = el('dl');
    rows.forEach(([label, value]) => dl.append(el('dt', '', label), el('dd', '', value)));
    const group = el('div', 'review-group');
    group.append(head, dl);
    return group;
  }

  function toast(message) {
    const box = document.getElementById('toast');
    box.textContent = message;
    box.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => box.classList.remove('show'), 2600);
  }

  function selectText(node) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    toast(t('wizard.result.selectToast'));
  }

  function copyText(node, button) {
    if (!navigator.clipboard) { selectText(node); return; }
    navigator.clipboard.writeText(node.textContent).then(() => {
      button.textContent = t('wizard.result.copied');
      button.classList.add('copied');
      toast(t('wizard.result.copyToast'));
      setTimeout(() => { button.textContent = t('wizard.result.copy'); button.classList.remove('copied'); }, 3000);
    }, () => selectText(node));
  }

  window.AGLUI = { el, reviewGroup, toast, copyText };
})();
