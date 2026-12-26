/**
 * ملخص حالة المشروع الذي يُحقن في بداية الجلسة (master_rules.md §12-أ):
 * المراسي من project_map.md ودروس المشروع (§14)، آخر 5 تغييرات، الأخطاء النشطة، آخر 5 قرارات، وحالة بوابة الإثبات.
 * يستخدمه session-start.mjs في Claude Code، و prompt-submit.mjs مع أول رسالة في الأدوات التي لا توصل سياق بداية الجلسة.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  GOVERNANCE_FILES, projectDir, readProjectFile, readProjectState, tableRows, truncate,
} from './common.mjs';
import { flowState } from './flows.mjs';
import { hostTraits } from './host.mjs';
import { getLocale } from './i18n.mjs';
import { CONFIG_FILE, GUARD_KIT } from './kit.mjs';
import { detectChecks, gateStatus, loadQuality, unverifiedFiles, verifyCommand } from './quality.mjs';
import { readCachedUpdate } from './update-check.mjs';

const RECENT_LIMIT = 5;

function recentChanges() {
  const rows = tableRows(readProjectFile('changelog.md'), /جدول التغييرات|Change\s*Log|变更记录/i);
  return rows.slice(-RECENT_LIMIT).map((c) => `  - ${c[0]} | ${c[1]} | ${truncate(c[5] || c[2], 140)}`);
}

function activeBugs() {
  const rows = tableRows(readProjectFile('bugs_log.md'), /ملخص الأخطاء النشطة|Active Bugs|活跃问题/i);
  return rows
    .filter((c) => !(c[c.length - 1] || '').includes('✅'))
    .map((c) => `  - ${c[2] || ''} ${truncate(c[4], 120)} — ${c[3] || ''} (${c[c.length - 1] || ''})`);
}

function recentDecisions() {
  const rows = tableRows(readProjectFile('decisions_log.md'), /جدول القرارات|Decision\s*Log|决策记录/i);
  return rows.slice(-RECENT_LIMIT).map((c) => `  - ${c[1]} | ${truncate(c[2], 100)} | ${c[3]}`);
}

/** أسطر الإرشاد للمبتدئ: مستوى الخبرة، وضع التعلّم، اقتراحات التطوير، أفكار Backlog المفتوحة. */
function guidanceLines(state, t) {
  const lines = [];
  if (state.experience) lines.push(t('summary.experienceLine', { value: state.experience }));
  if (/مبتدئ|أساسيات|beginner|basics|新手|基础/i.test(state.experience || '')) {
    lines.push(t('summary.beginnerReminder'));
  }
  if (state.learning) lines.push(t('summary.learningLine'));
  if (state.suggestions !== false) lines.push(t('summary.suggestionsLine'));
  if (state.backlogOpen) lines.push(t('summary.backlogLine', { count: state.backlogOpen }));
  return lines;
}

/** حالة بوابة الإثبات عبر الجلسات: ما فُحص وما لم يُفحص منذ آخر جلسة. */
function gateLines(mode, t) {
  const gate = gateStatus(mode);
  const quality = loadQuality();
  const { verify } = quality;
  const run = verifyCommand(mode);
  const sep = t('summary.listSeparator');
  const open = Object.keys(quality.shortcuts);
  const shortcutsLine = open.length
    ? [t('summary.shortcutsOpen', { count: open.length, files: truncate(open.join(sep), 160) })]
    : [];
  return [...gateLine(gate, verify, quality, run, t), ...shortcutsLine];
}

function gateLine(gate, verify, quality, run, t) {
  const sep = t('summary.listSeparator');
  const advice = t(GUARD_KIT ? 'summary.redAdviceKit' : 'summary.redAdviceFull');
  if (gate === 'green') {
    const tests = Number.isFinite(verify.tests) ? t('summary.gateGreenTests', { count: verify.tests }) : '';
    return [t('summary.gateGreen', { tests, run })];
  }
  if (gate === 'red') return [t('summary.gateRed', { failed: verify.failedLabel || verify.failed, advice })];
  if (gate === 'stale') {
    const files = unverifiedFiles(undefined, quality);
    return [t('summary.gateStale', { count: files.length, files: truncate(files.join(sep), 160), run })];
  }
  if (gate === 'partial') return [t('summary.gatePartial', { run })];
  if (gate === 'never') return [t('summary.gateNever', { run })];
  return [];
}

const BLANK_CELL = /^[-—–\s]*$/;
const contractIncomplete = (cells) => cells.slice(2, -3).some((cell) => BLANK_CELL.test(cell));

/** فهرس التدفقات (project_map.md §13): تدفق واحد في كل مرة بعقد مكتوب، والمقفل لا يُفتح إلا بفشل اختباره أو بطلب المستخدم. */
function flowLines(t) {
  const rows = tableRows(readProjectFile('project_map.md'), /فهرس التدفقات|Flow Index|流程索引/i);
  if (!rows.length) return [];
  const sep = t('summary.listSeparator');
  const flowName = (cells) => t('summary.flowQuote', { name: truncate(cells[1], 40) });
  const statusCell = (cells) => cells[cells.length - 1] || '';
  const withState = (state) => rows.filter((cells) => flowState(statusCell(cells)) === state);
  const [locked, open, broken] = ['done', 'doing', 'broken'].map(withState);
  const waiting = withState('upcoming').filter((cells) => statusCell(cells).includes('⬜'));
  const parts = [t('summary.flowsLocked', { count: locked.length })];
  if (open.length) parts.push(t('summary.flowsOpen', { names: open.map(flowName).join(sep) }));
  if (broken.length) parts.push(t('summary.flowsBroken', { names: broken.map(flowName).join(sep) }));
  parts.push(t('summary.flowsWaiting', { count: waiting.length }));
  const unwritten = open.find(contractIncomplete);
  let advice = t('summary.flowsAdviceNext');
  if (broken.length) advice = t('summary.flowsAdviceBroken', { name: flowName(broken[0]) });
  else if (unwritten) advice = t('summary.flowsAdviceContract', { name: flowName(unwritten) });
  else if (open.length) advice = t('summary.flowsAdviceOpen', { name: flowName(open[0]) });
  const lock = locked.length ? t('summary.flowsAdviceLock') : '';
  return [t('summary.flowsLine', { parts: parts.join(' | '), advice, lock })];
}

export const LESSONS_LIMIT = 15;

/** دروس المشروع (project_map.md §14): تُعرض كلها في كل جلسة لأنها محدودة العدد، فلا يتكرر خطأ أُصلح أو تصحيح قاله المستخدم. */
function lessonLines(t) {
  const rows = tableRows(readProjectFile('project_map.md'), /دروس المشروع|Project Lessons|项目经验/i).filter((cells) => cells[1]);
  if (!rows.length) return [];
  const lines = [t('summary.lessonsHeader'),
    ...rows.map((cells) => `  - ${truncate(cells[1], 160)} (${cells[2] || '—'})`)];
  if (rows.length > LESSONS_LIMIT) {
    lines.push(t('summary.lessonsLimitWarn', { count: rows.length, limit: LESSONS_LIMIT }));
  }
  return lines;
}

function section(title, items, emptyText) {
  return [`• ${title}:`, ...(items.length ? items : [`  - ${emptyText}`])];
}

function updateLines(t) {
  const upd = readCachedUpdate(projectDir());
  if (!upd?.updateAvailable) return [];
  const key = GUARD_KIT ? 'summary.updateAvailableKit' : 'summary.updateAvailable';
  return [t(key, { current: upd.current, latest: upd.latest })];
}

/** ملخص حقيبة الحارس: سطر الحارس وحالة بوابة الإثبات فقط — لا إقلاع ولا سجلات ولا اسم نداء. */
function buildGuardContext(t) {
  const lines = [t('summary.guardHeader')];
  if (detectChecks().length) lines.push(...gateLines(readProjectState().mode, t));
  else lines.push(t('summary.guardNoChecks', { configFile: CONFIG_FILE }));
  lines.push(...updateLines(t));
  return lines.join('\n');
}

/**
 * source = سبب بدء الجلسة ("compact" يأمر بنقطة تفتيش فورية §12-ب لأن السياق ضُغط للتو).
 * host = اسم الأداة لغير Claude Code: إن كانت لا تحمّل ملفات القواعد تلقائياً (Cursor) يُؤمر الوكيل بقراءتها.
 */
export function buildSessionContext(source, host) {
  const { t } = getLocale(projectDir());
  if (GUARD_KIT) return buildGuardContext(t);
  const state = readProjectState();
  const missing = GOVERNANCE_FILES.filter((file) => !existsSync(join(projectDir(), file)));
  const lines = [t('summary.header')];

  if (source === 'compact') lines.push(t('summary.compact'));
  if (!hostTraits(host).rulesLoaded) lines.push(t('summary.rulesNotLoaded'));

  if (!state.kickedOff) {
    lines.push(t('summary.notKickedOff1'), t('summary.notKickedOff2'), t('summary.notKickedOff3'));
  } else {
    const unspec = t('summary.unspecified');
    lines.push(t('summary.projectLine', { name: state.projectName, type: state.projectType || unspec }));
    const callSign = state.callSign ? t('summary.callSignValue', { callSign: state.callSign }) : t('summary.callSignNone');
    lines.push(t('summary.callSignLine', { callSign }));
    lines.push(t('summary.modeLine', { mode: state.mode, phase: state.phase || unspec }));
    lines.push(...guidanceLines(state, t));
    lines.push(...flowLines(t));
    lines.push(...lessonLines(t));
    lines.push(...gateLines(state.mode, t));
  }

  // قبل الإقلاع لا تاريخ لمشروع المستخدم بعد (تاريخ القالب في docs/template-changelog.md) — فلا تُعرض السجلات.
  if (state.kickedOff) {
    lines.push(...section(t('summary.sectionChanges'), recentChanges(), t('summary.emptyChanges')));
    lines.push(...section(t('summary.sectionBugs'), activeBugs(), t('summary.emptyBugs')));
    lines.push(...section(t('summary.sectionDecisions'), recentDecisions(), t('summary.emptyDecisions')));
  }

  if (missing.length) {
    lines.push(t('summary.missingGovernance', { files: missing.join(t('summary.listSeparator')) }));
  }
  lines.push(...updateLines(t));
  lines.push(t('summary.footerReminder'));
  return lines.join('\n');
}
