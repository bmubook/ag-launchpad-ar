#!/usr/bin/env node
/**
 * Hook إرسال الرسالة (UserPromptSubmit):
 * 1) يبدأ "جولة" جديدة بتصفير قائمة الملفات المعدّلة (يستخدمها Hook التوقف عند التوقف).
 * 2) يعدّ رسائل المستخدم، وكل 15 رسالة يحقن نقطة تفتيش إلزامية (master_rules.md §12-ب).
 * 3) في أداة لا توصل سياق بداية الجلسة للنموذج (Cursor): يحقن ملخص الحالة مع أول رسالة في المحادثة.
 * 4) يحقن تذكير لغة المشروع مع كل رسالة (master_rules.md §2) لمنع تحوّل النموذج للغة أخرى.
 */
import {
  addContext, loadSession, projectDir, pruneOldSessions, readProjectState, readStdinJson, runHook, saveSession,
} from './lib/common.mjs';
import { fingerprint } from './lib/fingerprint.mjs';
import { hostTraits } from './lib/host.mjs';
import { getLocale } from './lib/i18n.mjs';
import { GUARD_KIT } from './lib/kit.mjs';
import { PROTECTED_INSTRUCTION_PATHS } from './lib/patterns.mjs';
import { buildSessionContext } from './lib/summary.mjs';
import { maybeRefreshUpdateCache } from './lib/update-check.mjs';

const CHECKPOINT_EVERY = 15;
const FS_CLOCK_SLACK_MS = 15;

function checkpointContext(count, t) {
  const state = readProjectState();
  return [
    t('agent.checkpointHeader', { count }),
    t('agent.checkpointStep1'),
    t('agent.checkpointStep2', { phase: state.phase || '?', mode: state.mode }),
    t('agent.checkpointStep3'),
  ].join('\n');
}

runHook(async () => {
  const input = await readStdinJson();
  const session = loadSession(input.session_id);
  const prompts = session.prompts + 1;
  saveSession(input.session_id, {
    ...session, prompts, edited: [], shortcuts: {}, turnStartedAt: Date.now() - FS_CLOCK_SLACK_MS,
    governance: fingerprint(projectDir(), PROTECTED_INSTRUCTION_PATHS),
  });
  const { t } = getLocale(projectDir());
  const context = [];
  if (!hostTraits(input.host).sessionContext && prompts === 1) {
    pruneOldSessions();
    await maybeRefreshUpdateCache(projectDir());
    context.push(buildSessionContext('startup', input.host));
  }
  // نقطة التفتيش تعيد قراءة الملفات الحاكمة، والحقيبة بلا ملفات حاكمة
  if (prompts % CHECKPOINT_EVERY === 0 && !GUARD_KIT) context.push(checkpointContext(prompts, t));
  // الحقيبة تحمل الحواجز وحدها بلا قواعد التواصل
  if (!GUARD_KIT) context.push(t('agent.languageReminder'));
  if (context.length) addContext('UserPromptSubmit', context.join('\n\n'));
});
