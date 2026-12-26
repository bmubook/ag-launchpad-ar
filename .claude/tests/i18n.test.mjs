// اختبارات التدويل (i18n): صحة ملفات الترجمة، ترتيب اللغات، أولوية التحديد، الـ Hooks والـ Roadmap والـ Guard Kit باللغات الثلاث.
// التشغيل: node .claude/tests/i18n.test.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REPO, check, ctx, freshProject, report, runNode, tmp } from './helpers.mjs';

const { getLocale, listLocales, resolveLang } = await import(pathToFileURL(join(REPO, '.claude/hooks/lib/i18n.mjs')).href);
const { roadmapData } = await import(pathToFileURL(join(REPO, '.claude/scripts/roadmap/data.mjs')).href);
const { roadmapHtml } = await import(pathToFileURL(join(REPO, '.claude/scripts/roadmap/page.mjs')).href);

// 1) i18n-check.mjs validates all locales + setup-guide/locales.js parity
const chk = spawnSync('node', [join(REPO, '.claude/scripts/i18n-check.mjs')], { encoding: 'utf8' });
check('I18N: i18n-check.mjs exits 0 and validates all locales', chk.status === 0 && chk.stdout.includes('OK:'), chk.stdout + chk.stderr);

// 2) listLocales order: ar first, en second, zh-CN third
const locales = listLocales();
check('I18N: listLocales puts ar first, en second, zh-CN third', locales[0] === 'ar' && locales[1] === 'en' && locales[2] === 'zh-CN', JSON.stringify(locales));

// 3) resolveLang priority: env > launchpad.json > project_map.md > default 'ar'
freshProject();
check('I18N: resolveLang defaults to ar when unset (backward compat)', resolveLang(tmp) === 'ar');
writeFileSync(join(tmp, 'project_map.md'), `<!-- lang:zh-CN -->\n${readFileSync(join(tmp, 'project_map.md'), 'utf8')}`);
check('I18N: resolveLang reads <!-- lang:... --> from project_map.md', resolveLang(tmp) === 'zh-CN');
writeFileSync(join(tmp, '.claude', 'launchpad.json'), JSON.stringify({ mode: 'production', lang: 'en' }));
check('I18N: resolveLang prefers launchpad.json over project_map.md', resolveLang(tmp) === 'en');
const prevEnv = process.env.LAUNCHPAD_LANG;
process.env.LAUNCHPAD_LANG = 'zh-CN';
check('I18N: resolveLang prefers LAUNCHPAD_LANG env over config', resolveLang(tmp) === 'zh-CN');
if (prevEnv === undefined) delete process.env.LAUNCHPAD_LANG;
else process.env.LAUNCHPAD_LANG = prevEnv;

// 4) getLocale fallback for unknown code or missing key
const unk = getLocale(tmp, 'xx-NOPE');
check('I18N: getLocale falls back safely for unknown code', unk.lang === 'en' && unk.t('missing.key.xyz') === 'missing.key.xyz');

// 5) set-lang.mjs --init-templates + session-start & prompt-submit in ar, en, zh-CN
for (const [lang, expectedDir, expectedHint, expectedReminder] of [
  ['ar', 'rtl', 'لم يُقلع', 'بالعربية'],
  ['en', 'ltr', 'not been kicked off', 'in clear, direct English'],
  ['zh-CN', 'ltr', '尚未启动初始化', '简体中文'],
]) {
  freshProject();
  const res = spawnSync('node', [join(REPO, '.claude/scripts/set-lang.mjs'), lang, '--init-templates', '--dir', tmp], { encoding: 'utf8' });
  check(`I18N set-lang (${lang}): init-templates + roadmap succeed`, res.status === 0 && existsSync(join(tmp, 'docs', 'roadmap.html')), res.stdout + res.stderr);

  const ss = ctx(runNode('.claude/hooks/session-start.mjs', { session_id: `s-${lang}`, source: 'startup' }));
  check(`I18N session-start (${lang}): localized unkicked summary`, ss.includes(expectedHint), ss);

  const ps = ctx(runNode('.claude/hooks/prompt-submit.mjs', { session_id: `s-${lang}`, prompt: 'hi' }));
  check(`I18N prompt-submit (${lang}): localized language reminder`, ps.includes(expectedReminder), ps);

  const mapPath = join(tmp, 'project_map.md');
  let map = readFileSync(mapPath, 'utf8');
  if (lang === 'en') {
    map = map.replace('[Filled by user]', 'Raho Store').replace('[Set at kickoff — Complete Beginner / Know the Basics / Developer]', 'Complete Beginner')
      .replace('| - | No flows yet | - | - | - | - | - | - | - |', '| 1 | Checkout | Customer | Paid order | Owner | Bad card | 1 | tests/pay.test.ts | 🟡 In Progress |')
      .replace('| - | No lessons yet | - | - |', '| 1 | Never skip RLS | Security audit | 2026-12-01 |');
  } else if (lang === 'zh-CN') {
    map = map.replace('[由用户填写]', 'Raho 商店').replace('[启动时确定 — 零基础新手 / 了解基础 / 专业开发者]', '零基础新手')
      .replace('| - | 暂无流程 | - | - | - | - | - | - | - |', '| 1 | 结账流程 | 顾客 | 订单已支付 | 店主 | 无效卡号 | 1 | tests/pay.test.ts | 🟡 进行中 |')
      .replace('| - | 暂无记录 | - | - |', '| 1 | 始终启用 RLS | 安全审计 | 2026-12-01 |');
  } else {
    map = map.replace('[يُملأ من المستخدم]', 'متجر راهو').replace('[يُحدَّد عند الإقلاع — مبتدئ تماماً / لدي أساسيات / مطوّر]', 'مبتدئ تماماً')
      .replace('| - | لا توجد تدفقات بعد | - | - | - | - | - | - | - |', '| 1 | الدفع | العميل | طلب مدفوع | المالك | بطاقة مرفوضة | 1 | tests/pay.test.ts | 🟡 قيد العمل |')
      .replace('| - | لا توجد دروس بعد | - | - |', '| 1 | لا تتخطَّ RLS | تدقيق أمني | 2026-12-01 |');
  }
  writeFileSync(mapPath, map, 'utf8');
  const ssKicked = ctx(runNode('.claude/hooks/session-start.mjs', { session_id: `s-${lang}`, source: 'startup' }));
  check(`I18N session-start (${lang}): kicked project parses flows, lessons, and beginner level`,
    ssKicked.includes('🔒 0') && ssKicked.includes('🧠') && (lang === 'ar' ? ssKicked.includes('ردودك قصيرة') : lang === 'en' ? ssKicked.includes('Non-programmer') : ssKicked.includes('非程序员')),
    ssKicked);

  // 6) roadmapData + roadmapHtml
  const rd = roadmapData(tmp);
  const html = roadmapHtml(rd);
  check(`I18N roadmap (${lang}): dir=${expectedDir}, no placeholders, no innerHTML, 2 script tags`,
    rd.dir === expectedDir && html.includes(`lang="${lang}" dir="${expectedDir}"`)
    && !/__[A-Z_]+__/.test(html) && !/innerHTML/.test(html) && (html.match(/<\/script>/g) || []).length === 2,
    `dir=${rd.dir}`);
}

// 7) Guard Kit --lang zh-CN install + localized hook + clean remove
const kitDir = mkdtempSync(join(tmpdir(), 'aglp-i18n-kit-'));
mkdirSync(join(kitDir, 'src'), { recursive: true });
const gi = spawnSync('node', [join(REPO, '.claude/scripts/guard-install.mjs'), kitDir, '--lang', 'zh-CN'], { encoding: 'utf8' });
check('I18N guard-install --lang zh-CN: installs locales and sets config lang',
  gi.status === 0 && gi.stdout.includes('已') && existsSync(join(kitDir, '.claude/launchpad/locales/zh-CN.json'))
  && JSON.parse(readFileSync(join(kitDir, '.claude/launchpad.json'), 'utf8')).lang === 'zh-CN',
  gi.stdout + gi.stderr);
const kitStart = spawnSync('node', [join(kitDir, '.claude/launchpad/hooks/session-start.mjs')], {
  input: '{"source":"startup"}', encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: kitDir.replace(/\\/g, '/'), AG_NO_UPDATE_CHECK: '1' },
});
check('I18N guard-kit session-start: responds in Simplified Chinese', JSON.parse(kitStart.stdout).hookSpecificOutput.additionalContext.includes('守卫套件'), kitStart.stdout);
const gr = spawnSync('node', [join(REPO, '.claude/scripts/guard-install.mjs'), kitDir, '--remove', '--lang', 'zh-CN'], { encoding: 'utf8' });
check('I18N guard-install --remove: cleans up unmodified config & .claude folder', gr.status === 0 && !existsSync(join(kitDir, '.claude')), gr.stdout + gr.stderr);
rmSync(kitDir, { recursive: true, force: true });

if (process.argv[1] === fileURLToPath(import.meta.url)) report();
