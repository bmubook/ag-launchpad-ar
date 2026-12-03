#!/usr/bin/env node
/**
 * فحص اكتمال وصحة ملفات الترجمة في locales/*.json ومزامنة setup-guide/locales.js.
 * الاستخدام: node .claude/scripts/i18n-check.mjs [--sync]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORTED_ORDER } from '../hooks/lib/i18n.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const LOCALES_DIR = join(ROOT, 'locales');
const WIZARD_LOCALES_FILE = join(ROOT, 'setup-guide', 'locales.js');
const REF_CODE = 'en';

function flatten(obj, prefix = '', out = new Map()) {
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
    return out;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
    return out;
  }
  out.set(prefix, obj);
  return out;
}

const placeholders = (str) => new Set([...String(str).matchAll(/\{([A-Za-z0-9_]+)\}/g)].map((m) => m[1]));

function validateLocale(file, refFlat) {
  const errors = [];
  let data;
  try {
    data = JSON.parse(readFileSync(join(LOCALES_DIR, file), 'utf8'));
  } catch (err) {
    return { data: null, errors: [`${file}: invalid JSON (${err.message})`] };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { data: null, errors: [`${file}: root must be a JSON object`] };
  }
  if (!data.meta?.code || !data.meta?.nativeName || !['rtl', 'ltr'].includes(data.meta?.dir)) {
    errors.push(`${file}: meta must define code, nativeName, and dir ("rtl" or "ltr")`);
  }
  const flat = flatten(data);
  const missing = [...refFlat.keys()].filter((k) => !flat.has(k));
  const extra = [...flat.keys()].filter((k) => !refFlat.has(k));
  if (missing.length) errors.push(`${file}: missing keys (${missing.length}): ${missing.slice(0, 8).join(', ')}`);
  if (extra.length) errors.push(`${file}: extra keys (${extra.length}): ${extra.slice(0, 8).join(', ')}`);

  for (const [k, refVal] of refFlat.entries()) {
    if (!flat.has(k)) continue;
    const val = flat.get(k);
    if (typeof val !== typeof refVal) {
      errors.push(`${file}: type mismatch at ${k} (expected ${typeof refVal})`);
      continue;
    }
    if (typeof refVal === 'string') {
      const refVars = placeholders(refVal);
      const valVars = placeholders(val);
      for (const v of refVars) if (!valVars.has(v)) errors.push(`${file}: missing {${v}} at ${k}`);
      for (const v of valVars) if (!refVars.has(v)) errors.push(`${file}: unexpected {${v}} at ${k}`);
    }
  }
  return { data, errors };
}

function buildWizardBundle(locales) {
  const codes = Object.keys(locales).sort((a, b) => {
    const ra = SUPPORTED_ORDER.indexOf(a);
    const rb = SUPPORTED_ORDER.indexOf(b);
    return (ra === -1 ? 999 : ra) - (rb === -1 ? 999 : rb) || a.localeCompare(b);
  });
  const rows = codes.map((c) => `  ${JSON.stringify(c)}: ${JSON.stringify({ meta: locales[c].meta, wizard: locales[c].wizard })}`);
  return [
    '/* Auto-generated from locales/*.json by node .claude/scripts/i18n-check.mjs --sync */',
    `window.AGL_LOCALES = { order: ${JSON.stringify(codes)}, defaultLang: "en", locales: {\n${rows.join(',\n')}\n} };`,
  ].join('\n') + '\n';
}

function main() {
  const sync = process.argv.includes('--sync');
  const files = readdirSync(LOCALES_DIR).filter((f) => f.endsWith('.json')).sort();
  if (!files.includes(`${REF_CODE}.json`)) {
    console.error(`Missing reference locale: locales/${REF_CODE}.json`);
    process.exit(1);
  }
  const ref = JSON.parse(readFileSync(join(LOCALES_DIR, `${REF_CODE}.json`), 'utf8'));
  const refFlat = flatten(ref);
  const allErrors = [];
  const bundleLocales = {};

  for (const file of files) {
    const { data, errors } = validateLocale(file, refFlat);
    allErrors.push(...errors);
    if (data && !file.startsWith('_')) bundleLocales[file.slice(0, -5)] = data;
  }

  const expectedBundle = buildWizardBundle(bundleLocales);
  const currentBundle = existsSync(WIZARD_LOCALES_FILE) ? readFileSync(WIZARD_LOCALES_FILE, 'utf8') : '';
  if (sync) {
    if (currentBundle !== expectedBundle) {
      writeFileSync(WIZARD_LOCALES_FILE, expectedBundle, 'utf8');
      console.log(`Synced setup-guide/locales.js (${Object.keys(bundleLocales).join(', ')})`);
    }
  } else if (currentBundle !== expectedBundle) {
    allErrors.push('setup-guide/locales.js is out of sync with locales/*.json — run: node .claude/scripts/i18n-check.mjs --sync');
  }

  if (allErrors.length) {
    console.error(allErrors.join('\n'));
    process.exit(1);
  }
  console.log(`OK: ${files.length} locale file(s) validated (${Object.keys(bundleLocales).join(', ')}); ${refFlat.size} keys each.`);
}

main();
