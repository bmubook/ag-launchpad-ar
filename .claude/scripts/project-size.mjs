#!/usr/bin/env node
/**
 * قياس حجم مشروع قائم وتقدير التوكنز بأمان قبل تبنّي AG Launchpad.
 * لا يفتح أو يقرأ محتوى ملفات الأسرار القياسية أو الروابط الرمزية أو الملفات الأكبر من 2MB.
 * الاستخدام: node .claude/scripts/project-size.mjs [مسار المشروع] [--json]
 */
import { closeSync, constants, existsSync, fstatSync, lstatSync, openSync, readdirSync, readSync, realpathSync, statSync } from 'node:fs';
import { basename, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isRealEnvFile, isServiceAccountFile } from '../hooks/lib/common.mjs';
import { IGNORED_DIRS, MAX_SCAN, walkFiles, walkWasTruncated } from '../hooks/lib/files.mjs';
import { KEY_MATERIAL, PROJECT_KEY_FILES, SECRET_STORES } from '../hooks/lib/patterns.mjs';
import { canonicalPath } from '../hooks/lib/threats.mjs';

const MAX_TEXT_BYTES = 2 * 1024 * 1024;
const SMALL_TOKEN_LIMIT = 100_000;
const SUBQ_TOKEN_LIMIT = 4_000_000;
const BINARY_PROBE_BYTES = 512;

const PERSONAL_SETTINGS_RE = /(?:^|\/)\.claude\/settings\.local\.json$/i;
const EXTRA_SENSITIVE_RE = /(?:^|\/)(?:\.envrc|\.npmrc|\.htpasswd|\.pgpass|credentials\.json|token\.json|secrets\.(?:json|ya?ml))$/i;
const DB_DUMP_RE = /\.(?:sqlite3?|sqlite-(?:wal|shm|journal)|db3?|db-(?:wal|shm|journal)|rdb|duckdb|mdb|accdb|dump|tfvars|tfstate(?:\.backup)?|ppk|ovpn|kdbx|log)$/i;
const KEY_PROPS_RE = /(?:^|\/)key\.properties$/i;
const BINARY_EXT_RE = /\.(?:png|jpe?g|gif|webp|avif|bmp|ico|tiff?|svgz|mp[34]|wav|ogg|m4a|flac|mov|avi|webm|mkv|zip|tar|gz|tgz|bz2|xz|7z|rar|woff2?|ttf|otf|eot|exe|dll|so|dylib|bin|class|jar|war|pyc|pyo|o|a|wasm|pdf|docx?|xlsx?|pptx?|apk|ipa|aab|map)$/i;
const MINIFIED_RE = /\.min\.(?:js|mjs|cjs|css)$/i;
const LOCK_FILE_RE = /(?:^|\/)(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|pubspec\.lock|Cargo\.lock|poetry\.lock|Pipfile\.lock|composer\.lock|Gemfile\.lock|Podfile\.lock)$/i;
const UNC_RE = /^(?:\\\\|\/\/)/;

/** يصنّف المسار النسبي إلى sensitive أو binaryOrLock أو text بعد توحيد صيغ Windows. */
export function classifyFile(relPath) {
  const rel = canonicalPath(String(relPath || '').replace(/\\/g, '/'));
  if (
    isRealEnvFile(rel) || isServiceAccountFile(rel) || PERSONAL_SETTINGS_RE.test(rel)
    || EXTRA_SENSITIVE_RE.test(rel) || DB_DUMP_RE.test(rel) || KEY_PROPS_RE.test(rel)
    || PROJECT_KEY_FILES.some((re) => re.test(rel)) || KEY_MATERIAL.test(rel) || SECRET_STORES.some((re) => re.test(rel))
  ) {
    return 'sensitive';
  }
  if (BINARY_EXT_RE.test(rel) || MINIFIED_RE.test(rel) || LOCK_FILE_RE.test(rel)) return 'binaryOrLock';
  return 'text';
}

/** يحدّد فئة التبنّي حسب تقدير التوكنز وما إذا كان المسح جزئياً. */
export function recommendTier(estimatedTokens, truncated = false) {
  if (truncated || estimatedTokens > SUBQ_TOKEN_LIMIT) return 'massive';
  if (estimatedTokens >= SMALL_TOKEN_LIMIT) return 'large';
  return 'small';
}

function isInsideRoot(realRoot, targetPath) {
  const rel = relative(realRoot, targetPath).replace(/\\/g, '/');
  return Boolean(rel) && rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
}

function sanitizeLabel(text) {
  return String(text || '').replace(/[\r\n\x00-\x1f\x7f]/g, '').replace(/[`|]/g, '_');
}

function probeFileKind(fullPath) {
  let fd;
  try {
    const flags = constants.O_RDONLY | (constants.O_NONBLOCK || 0) | (constants.O_NOFOLLOW || 0);
    fd = openSync(fullPath, flags);
    if (!fstatSync(fd).isFile()) return 'unreadable';
    const buf = Buffer.alloc(BINARY_PROBE_BYTES);
    const bytesRead = readSync(fd, buf, 0, BINARY_PROBE_BYTES, 0);
    return buf.subarray(0, bytesRead).includes(0) ? 'binary' : 'text';
  } catch {
    return 'unreadable';
  } finally {
    if (fd !== undefined) {
      try { closeSync(fd); } catch { /* الإغلاق الاحترازي */ }
    }
  }
}

/** يسرد ملفات مجلد غير مدار بـ Git مع رصد الروابط الرمزية دون تتبّع روابط المجلدات. */
function* walkLocal(root, dir, budget) {
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    if (budget.truncated) return;
    const full = join(dir, entry.name);
    const rel = relative(root, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name) && rel !== '.claude/state') yield* walkLocal(root, full, budget);
    } else if (entry.isFile() || entry.isSymbolicLink()) {
      if (budget.left <= 0) { budget.truncated = true; return; }
      budget.left -= 1;
      yield rel;
    }
  }
}

/** يمسح مجلد المشروع ويحسب الملفات النصية وتقدير التوكنز مع استبعاد الأسرار والروابط الرمزية والثنائيات. */
export function scanProject(rootDir) {
  const realRoot = realpathSync(resolve(rootDir));
  if (!statSync(realRoot).isDirectory()) throw new Error('المسار المحدد ليس مجلداً.');

  const useGit = existsSync(join(realRoot, '.git'));
  const budget = { left: MAX_SCAN, truncated: false };
  const entries = useGit ? walkFiles(realRoot) : walkLocal(realRoot, realRoot, budget);
  const dirBytes = new Map();
  let textFiles = 0;
  let totalBytes = 0;
  let excludedSensitive = 0;
  let excludedBinaryOrLock = 0;
  let excludedOversized = 0;
  let excludedSymlinkOrOutside = 0;
  let excludedUnreadable = 0;

  for (const rel of entries) {
    const kind = classifyFile(rel);
    if (kind === 'sensitive') { excludedSensitive += 1; continue; }
    if (kind === 'binaryOrLock') { excludedBinaryOrLock += 1; continue; }

    const candidate = join(realRoot, rel);
    let lstat;
    try {
      lstat = lstatSync(candidate);
    } catch (err) {
      if (err?.code !== 'ENOENT') excludedUnreadable += 1;
      continue;
    }
    if (lstat.isSymbolicLink()) {
      // الروابط الرمزية (داخلية أو خارجية) تُستبعد تماماً لمنع تجاوز تصنيف الأسرار أو الخروج من الجذر
      excludedSymlinkOrOutside += 1;
      continue;
    }
    if (!lstat.isFile()) continue;

    let realFile;
    try {
      realFile = realpathSync(candidate);
    } catch {
      excludedUnreadable += 1;
      continue;
    }
    if (!isInsideRoot(realRoot, realFile)) { excludedSymlinkOrOutside += 1; continue; }
    const realRel = relative(realRoot, realFile).replace(/\\/g, '/');
    const realKind = classifyFile(realRel);
    if (realKind === 'sensitive') { excludedSensitive += 1; continue; }
    if (realKind === 'binaryOrLock') { excludedBinaryOrLock += 1; continue; }

    if (lstat.size > MAX_TEXT_BYTES) { excludedOversized += 1; continue; }
    if (lstat.size > 0) {
      const probed = probeFileKind(realFile);
      if (probed === 'binary') { excludedBinaryOrLock += 1; continue; }
      if (probed === 'unreadable') { excludedUnreadable += 1; continue; }
    }

    textFiles += 1;
    totalBytes += lstat.size;
    const topKey = rel.includes('/') ? rel.split('/')[0] : '(root)';
    dirBytes.set(topKey, (dirBytes.get(topKey) || 0) + lstat.size);
  }

  const truncated = useGit ? walkWasTruncated(realRoot) : Boolean(budget.truncated);
  const estimatedTokens = Math.ceil(totalBytes / 3.5);
  const tier = recommendTier(estimatedTokens, truncated);
  const topDirs = [...dirBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([dir, bytes]) => ({ dir, bytes, estimatedTokens: Math.ceil(bytes / 3.5) }));

  return {
    root: basename(realRoot) || realRoot,
    textFiles,
    totalBytes,
    totalMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    estimatedTokens,
    tier,
    truncated,
    excludedSensitive,
    excludedBinaryOrLock,
    excludedOversized,
    excludedSymlinkOrOutside,
    excludedUnreadable,
    topDirs,
  };
}

function formatRecommendation(result) {
  if (result.tier === 'small') return 'مسح مباشر بالوكيل الحالي لتعبئة project_map.md ثم تشغيل وكلاء الفحص بالتوازي (< 100K توكن).';
  if (result.tier === 'large') {
    if (result.estimatedTokens < 500_000) return 'الفئة المتوسطة-الكبيرة (100K–500K): يُفضّل التقسيم الطبقي بـ 4 وكلاء قراءة فقط، أو SubQ Savant (4M توكن) اختيارياً.';
    return 'أوصِ بـ SubQ Savant أولاً (4M توكن / 25 MiB في الـ API؛ SubQ يأخذ بطبيعته >3 دقائق فحد 3 دقائق من MCP المحلي — ارفع مهلته أو قسّم عند الحاجة، بلا إعادة محاولة تلقائية، وافحص عبر dryRun: true)، والبديل: 4 وكلاء.';
  }
  if (result.truncated && result.estimatedTokens <= SUBQ_TOKEN_LIMIT) {
    return 'مسح جزئي بسبب كثرة الملفات (الجزء الممسوح ≤ 4M): افصل الكود عن المراجع و.temp/، ثم SubQ Savant (ملاحظة: SubQ يأخذ بطبيعته >3 دقائق فحد 3 دقائق من MCP المحلي — ارفع مهلته أو قسّم عند الحاجة، بلا إعادة محاولة تلقائية، وdryRun: true) أو 4 وكلاء.';
  }
  return 'مشروع ضخم (> 4M توكن): افصل الكود عن المراجع و.temp/ أولاً، ثم أوصِ بـ SubQ Savant (4M توكن / 25 MiB؛ SubQ يأخذ بطبيعته >3 دقائق فحد 3 دقائق من MCP المحلي — ارفع مهلته أو قسّم عند الحاجة، بلا إعادة محاولة تلقائية، وdryRun: true) أو 4 وكلاء محلياً.';
}

function toMarkdown(result) {
  const lines = [
    `📊 قياس حجم المشروع: \`${sanitizeLabel(result.root)}\``,
    '',
    '| البند | القيمة |',
    '| :--- | :---: |',
    `| الملفات النصية القابلة للفحص | ${result.textFiles.toLocaleString('en-US')} |`,
    `| الحجم الإجمالي (MB) | ${result.totalMB} |`,
    `| تقدير التوكنز (تقريبي: بايت ÷ 3.5) | ~${result.estimatedTokens.toLocaleString('en-US')} |`,
    `| الفئة المقترحة | \`${result.tier}\`${result.truncated ? ' (مسح جزئي)' : ''} |`,
    `| مستبعد: حساس (.env/مفاتيح/قواعد بيانات) | ${result.excludedSensitive} |`,
    `| مستبعد: ثنائي أو مضغوط أو ملف قفل | ${result.excludedBinaryOrLock} |`,
    `| مستبعد: أكبر من 2MB | ${result.excludedOversized} |`,
    `| مستبعد: رابط رمزي أو خارج الجذر | ${result.excludedSymlinkOrOutside} |`,
    `| مستبعد: غير قابل للقراءة | ${result.excludedUnreadable} |`,
    '',
    `**التوصية:** ${formatRecommendation(result)}`,
  ];
  if (result.topDirs.length) {
    lines.push('', '**أكبر المجلدات:**', '| المجلد | تقدير التوكنز |', '| :--- | :---: |',
      ...result.topDirs.map((d) => `| \`${sanitizeLabel(d.dir)}\` | ~${d.estimatedTokens.toLocaleString('en-US')} |`));
  }
  return lines.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  let asJson = false;
  let targetArg = null;
  for (const arg of args) {
    if (arg === '--json') asJson = true;
    else if (arg.startsWith('-')) { process.stderr.write(`خيار غير معروف: ${sanitizeLabel(arg)}\n`); process.exitCode = 1; return; }
    else if (targetArg === null) targetArg = arg;
    else { process.stderr.write('يُسمح بمسار واحد فقط.\n'); process.exitCode = 1; return; }
  }
  if (targetArg && UNC_RE.test(targetArg)) {
    process.stderr.write('مسارات الشبكة (UNC) مرفوضة أمنياً.\n');
    process.exitCode = 1;
    return;
  }
  try {
    const target = resolve(targetArg || process.env.CLAUDE_PROJECT_DIR || process.cwd());
    const result = scanProject(target);
    process.stdout.write(asJson ? `${JSON.stringify(result, null, 2)}\n` : `${toMarkdown(result)}\n`);
  } catch (err) {
    process.stderr.write(`تعذّر قياس المجلد: ${sanitizeLabel(err?.message || 'خطأ غير معروف')}\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
