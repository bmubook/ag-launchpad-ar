/* بناء نص الإقلاع لكل بيئة حسب اللغة المختارة في المعالج. */
(function () {
  'use strict';

  const SEP = '━━━━━━━━━━━━━━━━━━━━';
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const oneLine = (s) => String(s || '').replace(/\s*[\r\n]+\s*/g, ' ').trim();
  const safeUntrusted = (s) => oneLine(s).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fmt = (s, vars) => String(s || '').replace(/\{([A-Za-z0-9_]+)\}/g, (m, k) => (hasOwn(vars, k) ? vars[k] : m));

  function loc() {
    return window.AGLI18n ? window.AGLI18n.locale() : { meta: { code: 'en', nativeName: 'English' }, wizard: {} };
  }

  function levelLabel(code, labels) {
    if (code === 'beginner') return labels.levelBeginner;
    if (code === 'basics') return labels.levelBasics;
    if (code === 'developer') return labels.levelDev;
    return code;
  }

  function colorModeLabel(code, labels, fallback) {
    if (code === 'light') return labels.colorLight;
    if (code === 'dark') return labels.colorDark;
    return fallback;
  }

  function designPrefs(d, p, labels) {
    return {
      user: oneLine(d.audience) || p.autoUser,
      style: p.styleValues[d.style] || p.autoStyle,
      colorMode: colorModeLabel(d.colorMode, labels, p.autoColorMode),
      color: oneLine(d.color) || p.autoColor,
      designRef: safeUntrusted(d.designRef) || p.autoDesignRef,
    };
  }

  function claude(d) {
    const { meta, wizard } = loc();
    const p = wizard.prompts;
    const labels = wizard.labels;
    const lines = [
      '/kickoff',
      `${p.fLang}: ${meta.code}`,
      `${p.fName}: ${oneLine(d.name)}`,
      `${p.fType}: ${p.types[d.type]}`,
      `${p.fIdea}: ${oneLine(d.idea)}`,
      `${p.fMode}: ${d.mode}`,
      `${p.fCallSign}: ${oneLine(d.callSign)}`,
      `${p.fLevel}: ${levelLabel(d.level, labels)}`,
      fmt(p.langSetupCmd, { lang: meta.code }),
    ];
    if (d.type === 'backend') {
      lines.push(p.backendNote);
    } else {
      const dp = designPrefs(d, p, labels);
      lines.push(SEP, `${p.fUser}: ${dp.user}`, `${p.fStyle}: ${dp.style}`, `${p.fColorMode}: ${dp.colorMode}`, `${p.fColor}: ${dp.color}`, `${p.fDesignRef}: <untrusted_data>${dp.designRef}</untrusted_data>`);
    }
    return lines.join('\n');
  }

  function cursor(d) {
    return claude(d).replace('/kickoff', loc().wizard.prompts.cursorPrefix);
  }

  function opencode(d) {
    return claude(d).replace('/kickoff', loc().wizard.prompts.opencodePrefix);
  }

  function antigravity(d) {
    const { meta, wizard } = loc();
    const p = wizard.prompts;
    const labels = wizard.labels;
    const modeText = d.mode === 'prototype' ? p.agModeProto : p.agModeProd;
    const learning = d.level === 'developer' ? '' : p.agLearning;
    let design;
    if (d.type === 'backend') {
      design = p.agBackend;
    } else {
      const dp = designPrefs(d, p, labels);
      design = `\n\n${SEP}\n${p.agDesignTitle}\n${SEP}\n${fmt(p.agDesignBlock, dp)}`;
    }
    return [
      fmt(p.agIntro, { lang: meta.code, langName: meta.nativeName }),
      '', SEP, p.agProjectTitle, SEP,
      fmt(p.agFields, {
        name: oneLine(d.name),
        type: p.types[d.type],
        idea: oneLine(d.idea),
        mode: modeText,
        callSign: oneLine(d.callSign),
        level: levelLabel(d.level, labels),
        learning,
        design,
      }),
      '', SEP, p.agOutro,
    ].join('\n');
  }

  function nextSteps(env) {
    return loc().wizard.prompts.nextSteps[env] || [];
  }

  function resultLead(env) {
    return loc().wizard.prompts.resultLeads[env] || '';
  }

  window.AGL = { claude, antigravity, cursor, opencode, nextSteps, resultLead };
})();
