#!/usr/bin/env node
/**
 * Hook ما بعد الجلب (PostToolUse لأدوات الويب و MCP): يفحص ما أعادته الأداة بحثاً عن نص يخاطب الوكيل
 * ليغيّر سلوكه (البند 6)، وينبّه الوكيل والمستخدم. لا يمنع شيئاً ولا يعدّل الرد، والمنطق في lib/external-content.mjs.
 * يفشل مفتوحاً: تعطّله لا يوقف الجلسة، لأن المنع الحقيقي لما يأتي بعده في حواجز guard-secrets.
 */
import { emit, readStdinJson, runHook } from './lib/common.mjs';
import { collectText, findInjection, injectionWarning, isExternalTool } from './lib/external-content.mjs';

runHook(async () => {
  const input = await readStdinJson();
  if (!isExternalTool(input.tool_name)) return;
  const response = input.tool_response ?? input.tool_output ?? input.tool_result;
  const found = findInjection(collectText(response));
  if (!found) return;
  const warning = injectionWarning(input.tool_name, found);
  emit({ systemMessage: warning, hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: warning } });
});
