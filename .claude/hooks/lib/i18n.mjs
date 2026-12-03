/**
 * محرك التدويل الخفيف (i18n): يحمّل ملف اللغة من locales/<lang>.json دون اعتماديات خارجية.
 * الأولوية: متغير LAUNCHPAD_LANG ثم .claude/launchpad.json ثم project_map.md ثم الافتراضي 'ar' للتوافق الرجعي.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readGuardConfig } from './kit.mjs';

export const SUPPORTED_ORDER = ['ar', 'en', 'zh-CN'];
export const DEFAULT_LANG = 'ar';
const SAFE_CODE = /^[A-Za-z0-9_-]{2,20}$/;

function findLocalesDir() {
  const candidates = [
    fileURLToPath(new URL('../../../locales', import.meta.url)),
    fileURLToPath(new URL('../../locales', import.meta.url)),
  ];
  return candidates.find((dir) => existsSync(dir)) || candidates[0];
}

export const LOCALES_DIR = findLocalesDir();
const cache = new Map();

export function hasLocale(code) {
  if (!SAFE_CODE.test(String(code || ''))) return false;
  return existsSync(join(LOCALES_DIR, `${code}.json`));
}

export function listLocales() {
  if (!existsSync(LOCALES_DIR)) return [];
  const found = readdirSync(LOCALES_DIR)
    .filter((name) => name.endsWith('.json') && !name.startsWith('_'))
    .map((name) => name.slice(0, -5));
  const rank = (code) => {
    const idx = SUPPORTED_ORDER.indexOf(code);
    return idx === -1 ? SUPPORTED_ORDER.length : idx;
  };
  return found.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

function readLangFromMap(root) {
  try {
    const map = readFileSync(join(root, 'project_map.md'), 'utf8');
    const marker = map.match(/<!--\s*lang:([A-Za-z0-9_-]+)\s*-->/);
    if (marker && hasLocale(marker[1])) return marker[1];
    const anchor = map.match(/\*\*(?:لغة المشروع|Project Language|项目语言|Language):\*\*[ \t]*([A-Za-z0-9_-]+)/i);
    if (anchor && hasLocale(anchor[1])) return anchor[1];
  } catch { /* project_map.md غير موجود بعد */ }
  return null;
}

export function resolveLang(root = process.env.CLAUDE_PROJECT_DIR || process.cwd()) {
  const envLang = process.env.LAUNCHPAD_LANG;
  if (hasLocale(envLang)) return envLang;
  const cfgLang = readGuardConfig(root).lang;
  if (hasLocale(cfgLang)) return cfgLang;
  const mapLang = readLangFromMap(root);
  if (mapLang) return mapLang;
  return DEFAULT_LANG;
}

export function loadLocale(code) {
  const safe = hasLocale(code) ? code : DEFAULT_LANG;
  if (cache.has(safe)) return cache.get(safe);
  try {
    const data = JSON.parse(readFileSync(join(LOCALES_DIR, `${safe}.json`), 'utf8'));
    cache.set(safe, data);
    return data;
  } catch {
    return {};
  }
}

function lookup(obj, key) {
  return key.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), obj);
}

function format(str, vars) {
  return String(str).replace(/\{([A-Za-z0-9_]+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

/** يعيد { lang, dir, meta, raw, t(key, vars) } مع fallback تلقائي إلى en ثم ar. */
export function getLocale(root, explicitLang = null) {
  const lang = explicitLang && hasLocale(explicitLang) ? explicitLang : resolveLang(root);
  const primary = loadLocale(lang);
  const en = lang === 'en' ? primary : loadLocale('en');
  const ar = lang === 'ar' ? primary : loadLocale('ar');
  const meta = primary.meta || en.meta || ar.meta || { code: lang, dir: 'ltr', dateLocale: 'en-US' };
  const t = (key, vars = {}) => {
    const val = lookup(primary, key) ?? lookup(en, key) ?? lookup(ar, key);
    if (typeof val === 'string') return format(val, vars);
    return val !== undefined ? val : key;
  };
  return { lang, dir: meta.dir === 'rtl' ? 'rtl' : 'ltr', meta, raw: primary, t };
}
