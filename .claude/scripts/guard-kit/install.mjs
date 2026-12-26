/**
 * تركيب حقيبة الحارس في مشروع قائم وتحديثها وإزالتها (يستدعيها guard-install.mjs).
 * تنسخ طبقة الإنفاذ من هذا القالب إلى .claude/launchpad/، وتدمج إعداداتها لـ Claude Code و OpenCode و Cursor،
 * وتضيف قواعد الوكيل القصيرة. لا تمس كود المشروع ولا CLAUDE.md ولا AGENTS.md؛ وكل ما تضيفه مسجّل في manifest.json
 * لتُزيله --remove وحده.
 */
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, parse, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectChecks } from '../../hooks/lib/checks.mjs';
import { hasLocale, listLocales } from '../../hooks/lib/i18n.mjs';
import {
  KitError, addBlock, isObject, list, readConfigJson, readJsonFile, removeBlock, removeIfEmpty, writeJson,
} from './common.mjs';
import { HOST_PATHS, applyHosts, prepareHosts, removeHosts } from './hosts.mjs';
import { kitSettings, mergeSettings, removeSettings } from './settings.mjs';

export { KitError };

export const TEMPLATE = fileURLToPath(new URL('../../../', import.meta.url));
export const KIT_DIR = '.claude/launchpad';
export const RULES_FILE = '.claude/rules/launchpad-guard.md';
export const CONFIG_FILE = '.claude/launchpad.json';
const SETTINGS_FILE = '.claude/settings.json';
const MANIFEST_FILE = `${KIT_DIR}/manifest.json`;
const STATE_DIR = '.claude/state';
const SCHEMA = 'https://json.schemastore.org/claude-code-settings.json';
const GITIGNORE_BLOCK = ['# AG Launchpad — حالة الحارس المحلية (لا تُرفع)', '.claude/state/'];
const ALREADY_IGNORED = /^\/?\.claude(\/state)?\/?[ \t]*$/m;
// ما يُنسخ من القالب: [المصدر، الهدف داخل المشروع]. الخارطة والمهارات والملفات الحاكمة تبقى للقالب الكامل
const PAYLOAD = [
  ['.claude/hooks', `${KIT_DIR}/hooks`],
  ['.claude/scripts/verify.mjs', `${KIT_DIR}/scripts/verify.mjs`],
  ['.claude/scripts/check-update.mjs', `${KIT_DIR}/scripts/check-update.mjs`],
  ['.claude/statusline.mjs', `${KIT_DIR}/statusline.mjs`],
  ['locales', `${KIT_DIR}/locales`],
];
// كل ما يُكتب أو يُحذف: لا يُتبع رابط رمزي في أي منها حتى لا تمتد الكتابة خارج المشروع
const WRITTEN_PATHS = [
  '.claude', KIT_DIR, `${KIT_DIR}/hooks`, `${KIT_DIR}/scripts`, `${KIT_DIR}/locales`, `${KIT_DIR}/statusline.mjs`, MANIFEST_FILE,
  '.claude/rules', RULES_FILE, SETTINGS_FILE, CONFIG_FILE, STATE_DIR, '.gitignore', ...HOST_PATHS,
];

export const DEFAULT_CONFIG = {
  _help: 'mode: production أو prototype — ceilings: تنبيه سقف حجم الملفات (true أو false) — updateCheck: فحص تحديثات الحارس للتنبيه فقط كل 24 ساعة (true أو false) — checks: أوامر الفحص مثل [{"step": "test", "run": "pytest -q"}]، وتركها فارغة يعني الاكتشاف التلقائي',
  mode: 'production',
  ceilings: false,
  checks: [],
};

const isLink = (path) => { try { return lstatSync(path).isSymbolicLink(); } catch { return false; } };

/** إصدار القالب: .claude/version.json أولاً، ثم آخر مدخل في سجل تطويره (يصلح لـ git clone و zip). */
export function templateVersion() {
  try {
    const ver = JSON.parse(readFileSync(join(TEMPLATE, '.claude', 'version.json'), 'utf8'))?.version;
    if (typeof ver === 'string' && /^\d+\.\d+\.\d+$/.test(ver.trim())) return ver.trim();
  } catch { /* fallback to template-changelog.md */ }
  const log = existsSync(join(TEMPLATE, 'docs', 'template-changelog.md')) ? readFileSync(join(TEMPLATE, 'docs', 'template-changelog.md'), 'utf8') : '';
  const versions = [...log.matchAll(/\|\s*v(\d+\.\d+\.\d+)\s*\|/g)];
  return versions.length ? versions[versions.length - 1][1] : '0.0.0';
}

/** هل child هو parent نفسه أو داخله؟ (relative في Windows لا يفرّق بين حالة الأحرف) */
function isWithin(parent, child) {
  const rel = relative(parent, child);
  return !rel || (!rel.startsWith('..') && !isAbsolute(rel));
}

function checkTarget(target) {
  if (!existsSync(target) || !statSync(target).isDirectory()) throw new KitError(`لم أجد مجلد المشروع: ${target}`);
  // ~/.claude هو مجلد إعدادات Claude Code العامة: التركيب فيه يفرض الحواجز على كل مشاريع الجهاز
  if (!relative(homedir(), target) || parse(target).root === target) {
    throw new KitError('هذا مجلدك الشخصي أو جذر القرص، وفيه إعدادات Claude Code لكل مشاريعك. ركّب الحقيبة في مجلد مشروع واحد.');
  }
  if (isWithin(TEMPLATE, target)) {
    throw new KitError('هذا مجلد القالب نفسه أو مجلد داخله. ركّب الحقيبة في مشروعك: node .claude/scripts/guard-install.mjs <مسار مشروعك>');
  }
  if (isWithin(join(target, KIT_DIR), TEMPLATE)) throw new KitError(`القالب نفسه داخل ${KIT_DIR} في هذا المشروع؛ انقله إلى مكان آخر أولاً.`);
  if (existsSync(join(target, 'master_rules.md')) && existsSync(join(target, '.claude', 'hooks', 'stop-gate.mjs'))) {
    throw new KitError('هذا المشروع يعمل بالقالب الكامل، وحواجزه فيه أصلاً؛ لا حاجة إلى الحقيبة.');
  }
  const link = WRITTEN_PATHS.find((rel) => isLink(join(target, rel)));
  if (link) throw new KitError(`${link} رابط رمزي (symlink)، فلا أكتب عبره احتياطاً. أزل الرابط ثم أعد الأمر.`);
}

/** إعدادات المشروع، أو null إن لم توجد. ملف تالف، أو بشكل لا تفهمه الحقيبة، يوقف كل شيء قبل أي تغيير. */
function readSettings(path) {
  const value = readConfigJson(path, SETTINGS_FILE);
  if (value) assertSettingsShape(value);
  return value;
}

/** hooks كائن قوائم، و permissions كائن قوائم: غير ذلك لا يُدمج فيه ولا يُحذف منه شيء. */
function assertSettingsShape(settings) {
  const unexpected = (field) => new KitError(`${SETTINGS_FILE}: الحقل ${field} بشكل غير متوقع، فلم أغيّر شيئاً. أصلحه ثم أعد الأمر.`);
  if (settings.hooks !== undefined && !isObject(settings.hooks)) throw unexpected('hooks');
  for (const [event, groups] of Object.entries(settings.hooks || {})) if (!Array.isArray(groups)) throw unexpected(`hooks.${event}`);
  if (settings.permissions !== undefined && !isObject(settings.permissions)) throw unexpected('permissions');
  for (const key of ['allow', 'deny', 'ask']) {
    if (settings.permissions?.[key] !== undefined && !Array.isArray(settings.permissions[key])) throw unexpected(`permissions.${key}`);
  }
}

/** يضيف سطر .claude/state/ إلى .gitignore إن لم يكن متجاهَلاً. خارج مستودع Git بلا .gitignore لا يُنشأ ملف. */
function addGitignoreBlock(target) {
  const path = join(target, '.gitignore');
  const exists = existsSync(path);
  if (!exists && !existsSync(join(target, '.git'))) return false;
  if (exists && ALREADY_IGNORED.test(readFileSync(path, 'utf8'))) return false;
  return addBlock(path, GITIGNORE_BLOCK);
}

/** ملفات الحالة التي تكتبها Hooks الحقيبة وحدها. */
function removeState(target) {
  const dir = join(target, STATE_DIR);
  for (const name of list(dir)) if (name === 'quality.json' || name === 'update-check.json' || /^session-.+\.json$/.test(name)) rmSync(join(dir, name), { force: true });
  removeIfEmpty(dir);
}

const sameConfig = (a, b) => isObject(a) && ['mode', 'ceilings', 'checks', 'lang'].every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]));

/** يركّب الحقيبة أو يحدّثها. يعيد ما يلزم لملخص المستخدم، ومنه أوامر الفحص التي اكتُشفت. */
export function install(target, { lang = null } = {}) {
  checkTarget(target);
  if (lang && !hasLocale(lang)) {
    throw new KitError(`Unsupported language: ${lang}. Available: ${listLocales().join(', ')}`);
  }
  const previous = readJsonFile(join(target, MANIFEST_FILE)) || {};
  // مجلد بالاسم نفسه لم تركّبه الحقيبة: لا يُحذف منه شيء ولا يُكتب فوقه
  if (!previous.version && list(join(target, KIT_DIR)).length) {
    throw new KitError(`${KIT_DIR} موجود في المشروع وليس من تركيب سابق للحقيبة (لا manifest.json فيه)، فلم أغيّر شيئاً. انقله أو أعد تسميته ثم أعد الأمر.`);
  }
  const settingsPath = join(target, SETTINGS_FILE);
  const existing = readSettings(settingsPath);
  const templateSettings = readJsonFile(join(TEMPLATE, SETTINGS_FILE));
  if (!isObject(templateSettings)) throw new KitError('لم أجد إعدادات القالب (.claude/settings.json). حمّل القالب كاملاً ثم أعد المحاولة.');
  const created = previous.created || {
    claudeDir: !existsSync(join(target, '.claude')),
    rulesDir: !existsSync(join(target, '.claude', 'rules')),
    settings: !existing,
    config: !existsSync(join(target, CONFIG_FILE)),
    gitignore: !existsSync(join(target, '.gitignore')),
  };
  const { settings, added } = mergeSettings(existing || {}, kitSettings(templateSettings), previous.added);
  const hostPlan = prepareHosts(target, TEMPLATE, previous.hosts);

  // التحديث يستبدل الحواجز كلها، فلا يبقى ملف حذفه القالب في إصدار أحدث
  for (const dir of ['hooks', 'scripts', 'locales']) rmSync(join(target, KIT_DIR, dir), { recursive: true, force: true });
  for (const [from, to] of PAYLOAD) {
    mkdirSync(dirname(join(target, to)), { recursive: true });
    cpSync(join(TEMPLATE, from), join(target, to), { recursive: true });
  }
  const rulesText = readFileSync(join(TEMPLATE, '.claude', 'scripts', 'guard-kit', 'guard-rules.md'), 'utf8');
  mkdirSync(join(target, '.claude', 'rules'), { recursive: true });
  writeFileSync(join(target, RULES_FILE), rulesText);
  const configCreated = !existsSync(join(target, CONFIG_FILE));
  if (configCreated) writeJson(join(target, CONFIG_FILE), lang ? { ...DEFAULT_CONFIG, lang } : DEFAULT_CONFIG);
  writeJson(settingsPath, existing ? settings : { $schema: SCHEMA, ...settings });
  const hosts = applyHosts(hostPlan, rulesText);
  const gitignoreAdded = addGitignoreBlock(target);
  const version = templateVersion();
  const now = new Date().toISOString();
  writeJson(join(target, MANIFEST_FILE), {
    version, installedAt: previous.installedAt || now, updatedAt: now, created, added,
    gitignore: gitignoreAdded || Boolean(previous.gitignore), hosts,
    installedLang: configCreated ? (lang || null) : (previous.installedLang || null),
  });
  return {
    version, previousVersion: previous.version || null, configCreated, gitignoreAdded, opencodeJsonc: hosts.opencodeJsonc,
    ownStatusLine: Boolean(existing?.statusLine) && !added.statusLine, checks: detectChecks(target),
  };
}

/** يزيل الحقيبة وكل ما أضافته؛ إعدادات صاحب المشروع وملف أوامره المعدّل يبقيان. */
export function remove(target) {
  checkTarget(target);
  const manifest = readJsonFile(join(target, MANIFEST_FILE));
  if (!isObject(manifest)) throw new KitError(`لم أجد حقيبة الحارس في هذا المشروع (${MANIFEST_FILE}).`);
  const settingsPath = join(target, SETTINGS_FILE);
  const existing = readSettings(settingsPath);
  if (existing) {
    const cleaned = removeSettings(existing, manifest.added);
    if (manifest.created?.settings && Object.keys(cleaned).every((key) => key === '$schema')) rmSync(settingsPath, { force: true });
    else writeJson(settingsPath, cleaned);
  }
  removeHosts(target, manifest.hosts);
  rmSync(join(target, KIT_DIR), { recursive: true, force: true });
  rmSync(join(target, RULES_FILE), { force: true });
  removeState(target);
  if (manifest.gitignore) removeBlock(join(target, '.gitignore'), GITIGNORE_BLOCK, manifest.created?.gitignore);
  const configPath = join(target, CONFIG_FILE);
  const expectedDefault = manifest.installedLang ? { ...DEFAULT_CONFIG, lang: manifest.installedLang } : DEFAULT_CONFIG;
  if (manifest.created?.config && sameConfig(readJsonFile(configPath), expectedDefault)) rmSync(configPath, { force: true });
  if (manifest.created?.rulesDir) removeIfEmpty(join(target, '.claude', 'rules'));
  if (manifest.created?.claudeDir) removeIfEmpty(join(target, '.claude'));
  return { configKept: existsSync(configPath) };
}
