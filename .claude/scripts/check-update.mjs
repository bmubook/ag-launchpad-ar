#!/usr/bin/env node
/**
 * فحص وجود إصدار أحدث من AG Launchpad على GitHub (للقراءة والتنبيه فقط — لا يعدّل أي ملف في المشروع).
 * الاستخدام:
 *   node .claude/scripts/check-update.mjs
 *   node .claude/scripts/check-update.mjs --force
 *   node .claude/scripts/check-update.mjs --json
 */
import { resolve } from 'node:path';
import { REPO_URL, checkForUpdate } from '../hooks/lib/update-check.mjs';

const args = process.argv.slice(2);
const ALLOWED = new Set(['--force', '--json']);
const unknown = args.find((a) => !ALLOWED.has(a));
if (unknown) {
  process.stderr.write(`معامل غير مدعوم: ${unknown} (المدعوم: --force، --json)\n`);
  process.exit(1);
}

const root = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
const result = await checkForUpdate(root, { force: args.includes('--force') });

if (args.includes('--json')) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else if (result.status === 'disabled') {
  process.stdout.write('ℹ️ فحص التحديثات معطّل (updateCheck: false أو AG_NO_UPDATE_CHECK=1). أضف --force للفحص يدوياً.\n');
} else if (result.updateAvailable) {
  process.stdout.write([
    `⬆️ يتوفر تحديث لـ AG Launchpad: v${result.current} ← v${result.latest}`,
    'هذا الفحص للتنبيه فقط ولا يعدّل أي ملف تلقائياً.',
    `المستودع: ${REPO_URL}`,
  ].join('\n') + '\n');
} else if (result.status === 'ok') {
  process.stdout.write(`✅ القالب محدّث (v${result.current || result.latest}).\n`);
} else {
  process.stdout.write(`ℹ️ تعذّر الاتصال بـ GitHub حالياً (الإصدار المحلي: v${result.current || '?'}) — تم تخطي الفحص بأمان.\n`);
}
