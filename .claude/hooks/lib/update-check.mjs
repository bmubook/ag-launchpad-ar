/**
 * كاشف تحديثات AG Launchpad الآمن (قراءة وتنبيه فقط — لا يحمّل أو يعدّل أو ينفّذ أي كود خارجي).
 * يفحص رقم الإصدار فقط (X.Y.Z) من GitHub كل 24 ساعة بمهلة 2 ثانية، ويخزّنه محلياً في .claude/state/update-check.json.
 * للتعطيل: updateCheck: false في .claude/launchpad.json، أو AG_NO_UPDATE_CHECK=1، أو CI=true.
 */
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GUARD_KIT, readGuardConfig } from './kit.mjs';

export const REPO_URL = 'https://github.com/bmubook/ag-launchpad-ar';
export const VERSION_URL = 'https://raw.githubusercontent.com/bmubook/ag-launchpad-ar/main/.claude/version.json';
export const CACHE_FILE = '.claude/state/update-check.json';
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const FAIL_RETRY_MS = 60 * 60 * 1000;
export const FETCH_TIMEOUT_MS = 2000;
export const MAX_BODY_BYTES = 4096;

const SEMVER_RE = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;

export function isValidSemver(value) {
  return typeof value === 'string' && SEMVER_RE.test(value.trim());
}

/** يقارن إصدارَين بصيغة X.Y.Z: يعيد 1 إذا a > b، و -1 إذا a < b، و 0 عند التساوي أو الصيغة غير الصالحة. */
export function compareSemver(a, b) {
  if (!isValidSemver(a) || !isValidSemver(b)) return 0;
  const pa = a.trim().split('.').map(Number);
  const pb = b.trim().split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

const isEnvTrue = (v) => typeof v === 'string' && /^(1|true|yes)$/i.test(v.trim());
const isSymlink = (p) => { try { return lstatSync(p).isSymbolicLink(); } catch { return false; } };

export function isUpdateCheckEnabled(root, env = process.env) {
  if (isEnvTrue(env?.AG_NO_UPDATE_CHECK) || isEnvTrue(env?.CI)) return false;
  const cfg = readGuardConfig(root).updateCheck;
  if (cfg === false || (typeof cfg === 'string' && cfg.trim().toLowerCase() === 'false')) return false;
  return true;
}

/** يقرأ رقم الإصدار المثبّت محلياً (manifest للحارس، أو .claude/version.json ثم سجل تطوير القالب). */
export function readLocalVersion(root, isKit = GUARD_KIT) {
  if (isKit) {
    try {
      const manifest = JSON.parse(readFileSync(join(root, '.claude', 'launchpad', 'manifest.json'), 'utf8'));
      return isValidSemver(manifest?.version) ? manifest.version.trim() : null;
    } catch { return null; }
  }
  try {
    const verPath = join(root, '.claude', 'version.json');
    if (existsSync(verPath)) {
      const data = JSON.parse(readFileSync(verPath, 'utf8'));
      if (isValidSemver(data?.version)) return data.version.trim();
    }
  } catch { /* تالف — نسقط إلى سجل تطوير القالب */ }
  try {
    const logPath = join(root, 'docs', 'template-changelog.md');
    if (existsSync(logPath)) {
      const log = readFileSync(logPath, 'utf8');
      const matches = [...log.matchAll(/\|\s*v(\d{1,4}\.\d{1,4}\.\d{1,4})\s*\|/g)];
      const last = matches.length ? matches[matches.length - 1][1] : null;
      return isValidSemver(last) ? last : null;
    }
  } catch { /* ملف مفقود أو تالف */ }
  return null;
}

function readCache(root) {
  try {
    const path = join(root, CACHE_FILE);
    if (isSymlink(join(root, '.claude')) || isSymlink(join(root, '.claude', 'state')) || isSymlink(path)) return null;
    const data = JSON.parse(readFileSync(path, 'utf8'));
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function writeCache(root, payload) {
  try {
    const claudeDir = join(root, '.claude');
    const stateDir = join(claudeDir, 'state');
    const cachePath = join(root, CACHE_FILE);
    if (isSymlink(claudeDir) || isSymlink(stateDir) || isSymlink(cachePath)) return;
    mkdirSync(stateDir, { recursive: true });
    if (isSymlink(stateDir) || isSymlink(cachePath)) return;
    writeFileSync(cachePath, JSON.stringify(payload), 'utf8');
  } catch { /* الكاش اختياري: الفشل هنا لا يوقف الجلسة */ }
}

async function readBoundedText(response) {
  const reader = response.body?.getReader?.();
  if (!reader) {
    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) throw new Error('response too large');
    return text;
  }
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => undefined);
      throw new Error('response too large');
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/** يقرأ من الكاش المحلي فقط (بلا شبكة) لإظهار سطر التنبيه داخل ملخص بداية الجلسة. */
export function readCachedUpdate(root, { isKit = GUARD_KIT, env = process.env } = {}) {
  try {
    if (!isUpdateCheckEnabled(root, env)) return null;
    const current = readLocalVersion(root, isKit);
    const cache = readCache(root);
    if (current && isValidSemver(cache?.latest) && compareSemver(cache.latest, current) > 0) {
      return { current, latest: cache.latest.trim(), updateAvailable: true, checkedAt: typeof cache.checkedAt === 'number' ? cache.checkedAt : null };
    }
  } catch { /* كاش تالف لا يعطّل الملخص */ }
  return null;
}

/** يفحص GitHub (إن انتهت صلاحية الكاش أو مع force) ويعيد النتيجة دون تعديل أي ملف في المشروع. */
export async function checkForUpdate(root, { force = false, isKit = GUARD_KIT, env = process.env, fetchImpl = globalThis.fetch, now = Date.now(), timeoutMs = FETCH_TIMEOUT_MS } = {}) {
  const current = readLocalVersion(root, isKit);
  if (!force && !isUpdateCheckEnabled(root, env)) return { status: 'disabled', current, latest: null, updateAvailable: false, cached: false };
  const hasUpdate = (ver) => Boolean(current && ver && compareSemver(ver, current) > 0);
  const prev = readCache(root);
  const prevLatest = isValidSemver(prev?.latest) ? prev.latest.trim() : null;
  if (!force && prev && typeof prev.checkedAt === 'number') {
    const ttl = prev.ok ? CACHE_TTL_MS : FAIL_RETRY_MS;
    if (now - prev.checkedAt >= 0 && now - prev.checkedAt < ttl) {
      return { status: prev.ok ? 'ok' : 'offline', current, latest: prevLatest, updateAvailable: hasUpdate(prevLatest), cached: true, checkedAt: prev.checkedAt };
    }
  }
  if (typeof fetchImpl !== 'function') return { status: 'error', current, latest: null, updateAvailable: false, cached: false };
  try {
    const response = await fetchImpl(VERSION_URL, { redirect: 'error', signal: AbortSignal.timeout(timeoutMs), headers: { accept: 'application/json', 'user-agent': 'ag-launchpad-update-check' } });
    if (!response?.ok) throw new Error(`HTTP ${response?.status || 'error'}`);
    const data = JSON.parse(await readBoundedText(response));
    if (!isValidSemver(data?.version)) throw new Error('invalid version payload');
    const latest = data.version.trim();
    writeCache(root, { latest, checkedAt: now, ok: true });
    return { status: 'ok', current, latest, updateAvailable: hasUpdate(latest), cached: false, checkedAt: now };
  } catch {
    writeCache(root, { latest: prevLatest, checkedAt: now, ok: false });
    return { status: 'offline', current, latest: prevLatest, updateAvailable: hasUpdate(prevLatest), cached: false, checkedAt: now };
  }
}

/** تحديث صامت للكاش داخل الـ Hooks: أي خطأ يُتجاهَل كي لا تتعطل جلسة المستخدم. */
export async function maybeRefreshUpdateCache(root, opts = {}) {
  try {
    await checkForUpdate(root, opts);
  } catch { /* فشل مفتوح متعمَّد */ }
}
