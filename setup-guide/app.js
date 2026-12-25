/* منطق معالج الإقلاع متعدد اللغات: التبديل الفوري للغة والاتجاه، التنقل، التحقق، الحفظ، والمراجعة. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const form = $('wizardForm');
  const DRAFT_KEY = 'ag-launchpad-ar.draft';
  const FIELDS = ['env', 'name', 'type', 'idea', 'audience', 'style', 'colorMode', 'color', 'designRef', 'level', 'mode', 'callSign'];
  const { bundle: BUNDLE, storage, getLang, setLang, t } = window.AGLI18n;
  const ENV_LABELS = { claude: 'Claude Code', antigravity: 'Google Antigravity', cursor: 'Cursor', opencode: 'OpenCode' };
  const STEPS = [
    { id: 'env', required: ['env'] },
    { id: 'project', required: ['name', 'type', 'idea'] },
    { id: 'design', required: [], when: (d) => d.type !== 'backend' },
    { id: 'work', required: ['level', 'mode', 'callSign'] },
    { id: 'review', required: [] },
  ];
  let current = 0;

  function data() {
    const values = {};
    for (const name of FIELDS) {
      const el = form.elements[name];
      values[name] = el ? String(el.value || '').trim() : '';
    }
    return values;
  }

  const activeSteps = () => { const d = data(); return STEPS.filter((s) => !s.when || s.when(d)); };
  const stepTitle = (id) => t(`wizard.steps.${id}`);
  const labelFor = (map, key, fallback = '—') => (key && map[key] ? map[key] : fallback);

  function applyTranslations() {
    const lang = getLang();
    const meta = (BUNDLE.locales[lang] || {}).meta || { code: lang, dir: 'ltr' };
    document.documentElement.lang = meta.code || lang;
    document.documentElement.dir = meta.dir === 'rtl' ? 'rtl' : 'ltr';
    if (meta.fontFamily) document.documentElement.style.setProperty('--font-family', meta.fontFamily);
    document.title = t('wizard.pageTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-fill]').forEach((el) => { el.dataset.value = t(el.dataset.i18nFill); });

    const steps = activeSteps();
    if (current >= steps.length) current = steps.length - 1;
    renderProgress(steps);
    const step = steps[current];
    if (step) $('btnNext').textContent = step.id === 'review' ? t('wizard.nav.generate') : t('wizard.nav.next');
    if (step && step.id === 'review') renderReview();
    if (!$('result').hidden) generate({ focus: false });
  }

  function renderProgress(steps) {
    $('progressLabelText').textContent = t('wizard.progressStepOf', { now: current + 1, total: steps.length });
    $('stepName').textContent = stepTitle(steps[current].id);
    $('progressFill').style.inlineSize = `${((current + 1) / steps.length) * 100}%`;
    $('progressSteps').replaceChildren(...steps.map((s, i) => {
      const li = document.createElement('li');
      li.textContent = stepTitle(s.id);
      if (i < current) li.className = 'done';
      if (i === current) li.setAttribute('aria-current', 'step');
      return li;
    }));
  }

  function showStep(index, { focus = true } = {}) {
    const steps = activeSteps();
    current = Math.max(0, Math.min(index, steps.length - 1));
    const step = steps[current];
    document.querySelectorAll('.step').forEach((el) => { el.hidden = el.dataset.step !== step.id; });
    $('btnBack').hidden = current === 0;
    $('btnNext').textContent = step.id === 'review' ? t('wizard.nav.generate') : t('wizard.nav.next');
    if (step.id === 'review') renderReview();
    renderProgress(steps);
    saveDraft();
    if (focus) $(`h-${step.id}`).focus();
  }

  function setInvalid(name, invalid) {
    const wrapper = form.querySelector(`[data-field="${name}"]`);
    if (!wrapper) return;
    wrapper.classList.toggle('invalid', invalid);
    wrapper.querySelectorAll('input, textarea').forEach((el) => el.setAttribute('aria-invalid', String(invalid)));
  }

  function validate(step) {
    const d = data();
    const missing = step.required.filter((name) => !d[name]);
    step.required.forEach((name) => setInvalid(name, missing.includes(name)));
    if (missing.length) {
      const first = form.querySelector(`[data-field="${missing[0]}"] input, [data-field="${missing[0]}"] textarea`);
      if (first) first.focus();
    }
    return missing.length === 0;
  }

  function renderReview() {
    const d = data();
    const L = t('wizard.labels');
    const R = t('wizard.review');
    const goTo = (stepId) => () => showStep(activeSteps().findIndex((s) => s.id === stepId));
    const group = (stepId, rows) => window.AGLUI.reviewGroup(stepTitle(stepId), rows, goTo(stepId));
    const types = { web: L.typeWeb, flutter: L.typeFlutter, rn: L.typeRn, backend: L.typeBackend };
    const styles = { pro: L.stylePro, commerce: L.styleCommerce, creative: L.styleCreative, formal: L.styleFormal };
    const modes = { prototype: L.modeProto, production: L.modeProd };
    const levels = { beginner: L.levelBeginner, basics: L.levelBasics, developer: L.levelDev };
    const colors = { light: L.colorLight, dark: L.colorDark };
    const groups = [
      group('env', [[R.tool, labelFor(ENV_LABELS, d.env)]]),
      group('project', [[R.name, d.name], [R.type, labelFor(types, d.type)], [R.idea, d.idea]]),
    ];
    if (d.type !== 'backend') {
      groups.push(group('design', [
        [R.audience, d.audience || R.auto], [R.style, labelFor(styles, d.style, R.auto)],
        [R.colorMode, labelFor(colors, d.colorMode, R.auto)], [R.color, d.color || R.auto],
        [R.designRef, d.designRef || R.auto],
      ]));
    }
    groups.push(group('work', [[R.level, labelFor(levels, d.level)], [R.mode, labelFor(modes, d.mode)], [R.callSign, d.callSign]]));
    $('reviewList').replaceChildren(...groups);
  }

  function generate({ focus = true } = {}) {
    const d = data();
    const env = window.AGL[d.env] ? d.env : 'antigravity';
    $('output').textContent = window.AGL[env](d);
    $('resultLead').textContent = window.AGL.resultLead(env);
    $('nextSteps').replaceChildren(...window.AGL.nextSteps(env).map((s) => window.AGLUI.el('li', '', s)));
    form.hidden = true;
    document.querySelector('.progress').hidden = true;
    $('result').hidden = false;
    if (focus) $('h-result').focus();
  }

  const saveDraft = () => storage.set(DRAFT_KEY, JSON.stringify({ values: data(), step: activeSteps()[current].id }));

  function restoreDraft() {
    let draft = null;
    try { draft = JSON.parse(storage.get(DRAFT_KEY) || 'null'); } catch { draft = null; }
    if (!draft || !draft.values) return 0;
    for (const [name, value] of Object.entries(draft.values)) {
      const el = form.elements[name];
      if (!el || !value) continue;
      if (el instanceof RadioNodeList) { const r = [...el].find((x) => x.value === value); if (r) r.checked = true; }
      else el.value = value;
    }
    return Math.max(0, activeSteps().findIndex((s) => s.id === draft.step));
  }

  function resetAll() {
    if (!window.confirm(t('wizard.result.resetConfirm'))) return;
    storage.remove(DRAFT_KEY);
    form.reset();
    FIELDS.forEach((name) => setInvalid(name, false));
    form.hidden = false;
    document.querySelector('.progress').hidden = false;
    $('result').hidden = true;
    showStep(0);
  }

  function initLanguagePicker() {
    const select = $('langSelect');
    if (!select) return;
    select.replaceChildren(...BUNDLE.order.map((code) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = ((BUNDLE.locales[code] || {}).meta || {}).nativeName || code;
      return opt;
    }));
    select.value = getLang();
    select.addEventListener('change', () => { if (setLang(select.value)) applyTranslations(); });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const step = activeSteps()[current];
    if (step.id === 'review') generate();
    else if (validate(step)) showStep(current + 1);
  });
  $('btnBack').addEventListener('click', () => showStep(current - 1));
  form.addEventListener('input', (e) => { if (e.target.name) setInvalid(e.target.name, false); saveDraft(); });
  form.addEventListener('change', (e) => {
    if (e.target.name) setInvalid(e.target.name, false);
    if (e.target.name === 'type') renderProgress(activeSteps());
    saveDraft();
  });
  document.querySelectorAll('.chip[data-fill]').forEach((chip) => chip.addEventListener('click', () => {
    const input = $(chip.dataset.fill);
    input.value = chip.dataset.value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }));
  $('btnCopy').addEventListener('click', () => window.AGLUI.copyText($('output'), $('btnCopy')));
  $('btnEdit').addEventListener('click', () => {
    $('result').hidden = true;
    form.hidden = false;
    document.querySelector('.progress').hidden = false;
    showStep(activeSteps().length - 1);
  });
  $('btnReset').addEventListener('click', resetAll);

  initLanguagePicker();
  applyTranslations();
  showStep(restoreDraft(), { focus: false });
})();
