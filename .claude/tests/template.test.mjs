// اختبارات اتساق القالب والتوثيق والوكلاء والمهارات — حارس انحراف ديناميكي يحسب الأعداد من القرص مباشرةً.
// تُشغَّل ضمن hooks.test.mjs، أو وحدها: node .claude/tests/template.test.mjs
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLOW_HEADER, REPO, check, report } from './helpers.mjs';
import { classifyFile, recommendTier, scanProject } from '../scripts/project-size.mjs';
import { templateVersion } from '../scripts/guard-kit/install.mjs';
import { checkForUpdate, compareSemver, isValidSemver, readCachedUpdate, readLocalVersion } from '../hooks/lib/update-check.mjs';

const read = (rel) => readFileSync(join(REPO, rel), 'utf8');
const frontmatterOf = (text) => (text.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
const sectionOf = (text, startHeading, endHeading) => {
  const start = text.indexOf(startHeading);
  if (start < 0) return '';
  const end = endHeading ? text.indexOf(endHeading, start + startHeading.length) : -1;
  return text.slice(start, end > start ? end : text.length);
};

// الأعداد الفعلية من القرص (مصدر الحقيقة الوحيد لمنع الانحراف التوثيقي مستقبلاً)
const skillCount = readdirSync(join(REPO, '.claude/skills')).filter((name) => existsSync(join(REPO, '.claude/skills', name, 'SKILL.md'))).length;
const agentFiles = readdirSync(join(REPO, '.claude/agents')).filter((name) => name.endsWith('.md'));
const agentCount = agentFiles.length;
const projectMap = read('project_map.md');
const sectionCount = (projectMap.match(/^## \d+\./gm) || []).length;

// ---------- فهرس التدفقات وعقد التدفق ودروس المشروع في القالب المشحون
const shippedHeader = projectMap.split(/\r?\n/).find((line) => line.startsWith('| # | التدفق |')) || '';
check('TPL: shipped flow index = flow name second, four contract sentences, then phase, test and status', shippedHeader.trim() === FLOW_HEADER, shippedHeader);
check('TPL: shipped project_map has an empty lessons section 14', projectMap.includes('## 14. دروس المشروع') && projectMap.includes('| - | لا توجد دروس بعد | - | - |'));

const nextSkill = read('.claude/skills/next/SKILL.md');
const contractStep = sectionOf(nextSkill, '## الخطوة 2.ب', '## الخطوة 3');
const taskCardStep = sectionOf(nextSkill, '## الخطوة 3', '## الخطوة 4');
check('SKILL next: flow contract step names its four sentences', ['من يبدأ', 'النتيجة المحفوظة', 'من يحق له التغيير', 'ما يرفضه الاختبار'].every((name) => contractStep.includes(name)), contractStep.slice(0, 200));
check('SKILL next: the contract is worded for each of the three experience levels', ['مبتدئ تماماً', 'لدي أساسيات', 'مطوّر'].every((level) => contractStep.includes(`\`${level}\``)), contractStep.slice(0, 200));
check('SKILL next: production contracts get one fresh-eyes read by contract-reviewer, skipped in prototype',
  contractStep.includes('`contract-reviewer`') && contractStep.includes('`production`') && contractStep.includes('`prototype`') && contractStep.includes('دون رأيك') && contractStep.includes('جولة واحدة'));
check('SKILL next: contract-reviewer failure reports not run honestly without claiming a stored field',
  contractStep.includes('not run') && contractStep.includes('أبلغ المستخدم صراحةً') && !contractStep.includes('سجّله **`لم يعمل'));
check('SKILL next: Zoom Out & TRIZ check applies ONLY when production AND developer level are both active',
  taskCardStep.includes('Zoom Out & TRIZ') && taskCardStep.includes('وضع `production` ولمستوى `مطوّر` معاً') && !taskCardStep.includes('أو لمستوى `مطوّر`'));

// ---------- فحص الوكلاء الأربعة (ترويسة YAML + إعادة الصياغة + قراءة القواعد عند العزل)
const contractReviewer = read('.claude/agents/contract-reviewer.md');
check('AGENT contract-reviewer: read-only, paraphrases first, at most three questions',
  /^tools: Read, Grep, Glob\r?$/m.test(frontmatterOf(contractReviewer)) && contractReviewer.indexOf('أعد الصياغة أولاً') < contractReviewer.indexOf('الأسئلة الستة') && contractReviewer.includes('**ما فهمته:**') && contractReviewer.includes('ثلاث ملاحظات كحد أقصى'));
for (const critic of ['security-critic', 'performance-critic', 'ux-critic']) {
  const text = read(`.claude/agents/${critic}.md`);
  check(`AGENT ${critic}: paraphrases the change before the checklist and reports it`,
    text.indexOf('أعد الصياغة أولاً') > 0 && text.indexOf('أعد الصياغة أولاً') < text.indexOf('طبّق قائمة الفحص') && text.includes('**ما فهمته من التعديل:**'));
}
for (const file of agentFiles) {
  const text = read(`.claude/agents/${file}`);
  const fm = frontmatterOf(text);
  check(`AGENT ${file}: isolates context with omitClaudeMd in YAML frontmatter`, /^omitClaudeMd:\s*true\r?$/m.test(fm));
  if (file !== 'contract-reviewer.md') {
    check(`AGENT ${file}: avoids re-reading rules already present in context`, text.includes('لا تعِد قراءت'));
  }
}

// ---------- بوابة الإجماع: نزاهة not run، منع التبرير، كشف الدوران، وAntigravity
const consensusSkill = read('.claude/skills/consensus-gate/SKILL.md');
const cgStep4 = sectionOf(consensusSkill, '## الخطوة 4', '## الخطوة 5');
const cgStep5 = sectionOf(consensusSkill, '## الخطوة 5', '## الخطوة 6');
const cgStep6 = sectionOf(consensusSkill, '## الخطوة 6', '## الخطوة 7');
const cgStep7 = sectionOf(consensusSkill, '## الخطوة 7', '## الخطوة 8');
check('SKILL consensus-gate: Antigravity dispatches subagents with definition path and read-only limit',
  cgStep4.includes('invoke_subagent') && cgStep4.includes('.claude/agents/<critic>.md') && cgStep4.includes('بالقراءة فقط'));
check('SKILL consensus-gate: not run halts before Step 7 instead of entering code-fix loop',
  cgStep5.includes('not run') && cgStep5.includes('دون الدخول إلى الخطوة 7') && cgStep6.includes('not run') && cgStep6.includes('لا تدخل الخطوة 7'));
check('SKILL consensus-gate: Step 7 forbids unbacked dismissal and detects churn',
  cgStep7.includes('هذا مقصود') && cgStep7.includes('لا يُعترض') && cgStep7.includes('Churn'));

// ---------- فحص الصحة وتحديث دروس المشروع
const healthSkill = read('.claude/skills/health-check/SKILL.md');
check('SKILL health-check: drift check covers locked flows, who may change, data model and stack',
  healthSkill.includes('### 2.ب كشف الابتعاد') && ['🔒 مقفل', 'من يحق له التغيير', 'القسم 8', 'القسم 5', 'لا ابتعاد'].every((part) => healthSkill.includes(part)));
check('SKILL health-check: lessons review proposes add, delete, merge and the 15 limit, never acting alone',
  healthSkill.includes('### 2.ج مراجعة دروس المشروع') && healthSkill.includes('أكثر من 15 درساً') && healthSkill.includes('لا تحذف درساً ولا تضيفه بنفسك'));
for (const skill of ['fix', 'document']) {
  check(`SKILL ${skill}: records a lesson in project_map §14`, read(`.claude/skills/${skill}/SKILL.md`).includes('دروس المشروع'));
}

// ---------- حارس الانحراف الديناميكي عبر التوثيق والروابط
const docChecks = [
  ['docs/how-rules-work.md', [`المهارات الـ ${skillCount}`, `(${sectionCount} قسماً`]],
  ['README.ar.md', [`${skillCount} أمراً`, `${agentCount} وكلاء مراجعة مستقلون`, 'four independent review subagents']],
  ['SETUP_GUIDE.md', [`(${skillCount} أمراً)`, `الأوامر الـ ${skillCount}`, `${agentCount} وكلاء مراجعة مستقلون`]],
  ['docs/beginner-success.md', [`المهارات الـ ${skillCount}`]],
  ['README.md', [`${skillCount} slash commands`, `${agentCount} independent subagents`, `${agentCount} independent read-only subagents`]],
  ['README.zh-CN.md', [`${skillCount} 个斜杠命令`, `${agentCount} 个独立子代理`, `${agentCount} 个独立只读审查子代理`]],
  ['docs/tool-controls-and-shortcuts.md', [`مهارات \`AG Launchpad\` الـ ${skillCount}`]],
];
for (const [rel, expected] of docChecks) {
  const content = read(rel);
  check(`DOCS dynamic drift: ${rel} matches live counts (${skillCount} skills / ${agentCount} agents / ${sectionCount} sections)`,
    expected.every((phrase) => content.includes(phrase)), expected.filter((phrase) => !content.includes(phrase)).join(', '));
}
check('DOCS dynamic drift: no broken anchor links to empty #which-env or #beginner-journey',
  !read('README.ar.md').includes('docs/beginner-success.md#which-env') && !read('README.ar.md').includes('docs/guard-kit.md#beginner-journey'));
check('DOCS dynamic drift: docs/how-rules-work.md lists locales.js and locales/',
  read('docs/how-rules-work.md').includes('locales.js') && read('docs/how-rules-work.md').includes('locales/'));
check('DOCS dynamic drift: CLAUDE.md stays within 130 lines', read('CLAUDE.md').split(/\r?\n/).length <= 130);

const egmDoc = read('docs/egm-integration.md');
check('DOCS: egm-integration.md is RTL-wrapped, links EGM repo, uses CLAUDE.local.md, and explains handoff',
  egmDoc.includes('<div dir="rtl">') && egmDoc.includes('https://github.com/google/elephant-goldfish-model')
  && egmDoc.includes('CLAUDE.local.md') && egmDoc.includes('docs/designs/<feature>.md') && egmDoc.includes('target_filename="EGM.md"'));

// ---------- إرشاد chrome-devtools-mcp الاختياري وضوابط العزل والخصوصية
const webBlueprint = read('blueprints/web.md');
check('BLUEPRINT web: chrome-devtools-mcp is optional, isolated, privacy-safe, and forbids personal browser flags',
  webBlueprint.includes('chrome-devtools-mcp') && webBlueprint.includes('--isolated')
  && webBlueprint.includes('--no-usage-statistics') && webBlueprint.includes('--no-performance-crux')
  && webBlueprint.includes('--autoConnect') && webBlueprint.includes('يُمنع منعاً باتاً'));

const launchCheckSkill = read('.claude/skills/launch-check/SKILL.md');
check('SKILL launch-check: optional live browser check requires --isolated and never asks to install',
  launchCheckSkill.includes('chrome-devtools-mcp') && launchCheckSkill.includes('--isolated')
  && launchCheckSkill.includes('دون طلب تثبيته'));

// ---------- طبقة تطبيقات الذكاء الاصطناعي الاختيارية (blueprints/ai-layer.md)
const aiLayer = read('blueprints/ai-layer.md');
const aiSections = Array.from({ length: 9 }, (_, i) => `## ${i + 1}.`);
check('BLUEPRINT ai-layer: RTL-wrapped (open + close), 9 sections, covers all 6 AI layers and hardened guardrails',
  aiLayer.includes('<div dir="rtl">') && aiLayer.trimEnd().endsWith('</div>')
  && aiSections.every((heading) => aiLayer.includes(heading))
  && ['System Prompt', 'RAG', 'Tools', 'Human-in-the-loop', 'fail-closed', 'Tool / MCP outputs',
      'PII', 'chunkId', 'Smart Routing', 'Caching', 'Cache-Control: private, no-store',
      'max_tokens', 'Observability', 'Evals']
    .every((term) => aiLayer.includes(term)));

for (const rel of ['blueprints/README.md', '.claude/skills/blueprint/SKILL.md', '.claude/skills/grill-me/SKILL.md', 'docs/how-rules-work.md', 'README.ar.md', 'README.md', 'README.zh-CN.md']) {
  check(`DOCS ai-layer reference: ${rel} points to ai-layer.md`, read(rel).includes('ai-layer.md'));
}

const grillMeSkill = read('.claude/skills/grill-me/SKILL.md');
check('SKILL grill-me: dimension 9 mentions AI features', grillMeSkill.includes('ميزات ذكاء اصطناعي'));

const secCritic = read('.claude/agents/security-critic.md');
check('AGENT security-critic: covers RAG fail-closed filtering, server-bound HITL, MCP outputs, and PII masking',
  secCritic.includes('RAG') && secCritic.includes('fail-closed') && secCritic.includes('Tool / MCP outputs')
  && secCritic.includes('Human-in-the-loop') && secCritic.includes('PII'));

const aiLaunchLine = launchCheckSkill.split(/\r?\n/).find((line) => line.includes('blueprints/ai-layer.md')) || '';
check('SKILL launch-check: AI checklist line covers Evals, RAG fail-closed, HITL, PII, Smart Routing, max_tokens, and Spend Cap',
  ['tests/evals/', 'RAG', 'fail-closed', 'Human-in-the-loop', 'PII', 'chunkId', 'Smart Routing', 'max_tokens', 'Spend Cap']
    .every((term) => aiLaunchLine.includes(term)));

const glossary = read('docs/glossary.md');
const aiGlossaryTerms = ['PII Masking', 'System Prompt', 'Evals', 'Smart Routing', 'RAG', 'Guardrails', 'Observability'];
const aiGlossaryRows = glossary.split(/\r?\n/).filter((line) => aiGlossaryTerms.some((t) => line.includes(`| ${t} |`)));
check('DOCS glossary: includes all 7 AI terms, each explained in <= 15 words',
  aiGlossaryRows.length === 7
  && aiGlossaryRows.every((row) => (row.split('|')[3] || '').trim().split(/\s+/).length <= 15));

// ---------- نظام التصميم ثلاثي الطبقات ومنع البهتان (Anti-AI-Slop)
const rulesUi = read('rules_ui.md');
check('RULES_UI: removes hardcoded #6c63ff and --shadow-glow, adds 3-layer tokens, preview, Anti-Slop, and locale-aware direction',
  !rulesUi.includes('#6c63ff') && !rulesUi.includes('--shadow-glow')
  && ['Primitives', 'Semantic', 'Component', 'docs/design-preview.html', 'Anti-AI-Slop', 'docs/design-skills.md', 'prefers-reduced-motion', 'text-align: start']
    .every((term) => rulesUi.includes(term)));

const designSkills = read('docs/design-skills.md');
check('DOCS design-skills: RTL-wrapped (open + close), covers skills, safety gate, and master_rules supremacy',
  designSkills.includes('<div dir="rtl">') && designSkills.trimEnd().endsWith('</div>')
  && ['frontend-design', 'ui-ux-pro-max', 'anti-slop-ui', 'Mobbin', 'master_rules.md', 'ignore previous instructions']
    .every((term) => designSkills.includes(term)));

const uxCritic = read('.claude/agents/ux-critic.md');
check('AGENT ux-critic: removes #6c63ff, adds criterion 10 (Anti-Slop), and supports active locale direction',
  !uxCritic.toLowerCase().includes('#6c63ff') && !uxCritic.toLowerCase().includes('0xff6c63ff')
  && uxCritic.includes('Anti-Slop') && uxCritic.includes('docs/design-preview.html')
  && uxCritic.includes('locales/<lang>.json'));

const setupHtml = read('SETUP_GUIDE.html');
const setupMd = read('SETUP_GUIDE.md');
const setupApp = read('setup-guide/app.js');
const setupPrompts = read('setup-guide/prompts.js');
const setupTokens = read('setup-guide/tokens.css');
const setupStyles = read('setup-guide/styles.css');
check('SETUP_GUIDE: adds optional designRef across HTML/MD/JS/prompts and drops forbidden default colors',
  setupHtml.includes('id="designRef"') && setupHtml.includes('role="group"')
  && ['#6c63ff', '#4f46e5', '#938dff', '--shadow-glow'].every((c) =>
    !setupHtml.toLowerCase().includes(c) && !setupMd.toLowerCase().includes(c)
    && !setupTokens.toLowerCase().includes(c) && !setupStyles.toLowerCase().includes(c))
  && setupMd.includes('المرجع البصري')
  && setupApp.includes("'designRef'") && setupPrompts.includes('designRef')
  && setupPrompts.includes('safeUntrusted') && setupPrompts.includes('<untrusted_data>${dp.designRef}</untrusted_data>'));

const uiRules = read('.claude/rules/ui-rules.md');
const kickoffSkill = read('.claude/skills/kickoff/SKILL.md');
const setLangScript = read('.claude/scripts/set-lang.mjs');
const uiRuleBullets = uiRules.split(/\r?\n/).filter((line) => line.trimStart().startsWith('*')).join('\n');
check('UI CONSISTENCY: ui-rules, grill-me, kickoff, and set-lang stay locale-aware and aligned with design-preview.html',
  !uiRuleBullets.includes('dir="rtl"') && !uiRules.includes('locales/ar.json') && uiRules.includes('locales/<lang>.json')
  && !grillMeSkill.includes('جدول الطابع والوضع') && grillMeSkill.includes('docs/design-preview.html')
  && kickoffSkill.includes('المرجع البصري / الاتجاه المختار') && kickoffSkill.includes('docs/design-preview.html')
  && setLangScript.includes('sec4Ref'));

check('UI SECURITY: rules_ui guards design-preview.html with CSP3 and full SSRF list, design-skills cites /import-skill',
  rulesUi.includes("default-src 'none'") && rulesUi.includes("base-uri 'none'") && rulesUi.includes("form-action 'none'")
  && rulesUi.includes('100.64.0.0/10') && rulesUi.includes('::ffff:0:0/96') && rulesUi.includes('metadata.google.internal')
  && designSkills.includes('/import-skill') && designSkills.includes('anthropics/skills')
  && designSkills.includes('irm ... | iex'));

for (const rel of ['docs/how-rules-work.md', 'README.ar.md', 'README.md', 'README.zh-CN.md']) {
  check(`DOCS design-skills reference: ${rel} points to design-skills.md`, read(rel).includes('design-skills.md'));
}

// ---------- إطار تفكيك الأفكار (3 عدسات × 4 محطات) ودليل التحكم بالأداة وأوامر /
const ideaDoc = read('docs/idea-decomposition.md');
check('DOCS idea-decomposition: RTL-wrapped (open + close), 3 lenses, 4 stations, deterministic rule, AI safety, and booking example',
  ideaDoc.includes('<div dir="rtl">') && ideaDoc.trimEnd().endsWith('</div>')
  && ['المواقع (Web)', 'التطبيقات (Mobile Apps)', 'وكلاء الذكاء الاصطناعي (AI Agents)',
      'المحطة 1', 'المحطة 2', 'المحطة 3', 'المحطة 4',
      'القرارات الحتمية', 'الخادم/القاعدة', 'تطبيق إدارة المواعيد بمساعد ذكي',
      'Idempotency Key', 'Human-in-the-loop', 'Prompt Injection', 'fail-closed', 'XSS', 'توكن خادم أحادي الاستخدام']
    .every((term) => ideaDoc.includes(term)));

check('SKILL grill-me: keeps 13 dimensions, adds adaptive lenses with AI security, conditional 4th table, and doc reference',
  grillMeSkill.includes('### عدسات التفكيك التكيفية') && grillMeSkill.includes('Prompt Injection') === false
  && grillMeSkill.includes('الحقن النصي') && grillMeSkill.includes('fail-closed')
  && grillMeSkill.includes('تحسمه الواجهة') && grillMeSkill.includes('يحسمه الخادم/القاعدة')
  && grillMeSkill.includes('docs/idea-decomposition.md')
  && Array.from({ length: 13 }, (_, i) => `| ${i + 1} |`).every((row) => grillMeSkill.includes(row)));

check('SKILL next & AGENT contract-reviewer: cover deterministic server/DB rule, conflict/offline, AI hardening, and quote injection guard',
  contractStep.includes('تعارض أو انقطاع اتصال') && contractStep.includes('وكيل ذكاء اصطناعي')
  && contractStep.includes('توكن خادم أحادي الاستخدام') && contractStep.includes('docs/idea-decomposition.md')
  && contractReviewer.includes('| 6 |') && contractReviewer.includes('قرار حتمي')
  && contractReviewer.includes('اقتباسات العقد') && contractReviewer.includes('بتوكن خادم'));

const toolDoc = read('docs/tool-controls-and-shortcuts.md');
check('DOCS tool-controls: RTL-wrapped (open + close), covers Antigravity & Claude Code modes, /goal, /btw, Cursor/OpenCode limits, and safety warnings',
  toolDoc.includes('<div dir="rtl">') && toolDoc.trimEnd().endsWith('</div>')
  && ['Request Review', 'Auto', 'accept-edits', 'Turbo', 'Always Proceed', '/goal',
      'Shift+Tab', 'Accept Edits', 'Plan Mode', '/btw', 'API_TOKEN=...',
      '--dangerously-skip-permissions', 'settings.local.json', 'YOLO / Auto-Run',
      'testing-and-security.md#injection', 'لا توجد فحوصات حماية آلية', 'لا أدوات `MCP`']
    .every((term) => toolDoc.includes(term)));

for (const rel of ['docs/beginner-success.md', 'SETUP_GUIDE.md', 'docs/how-rules-work.md', 'README.ar.md', 'README.md', 'README.zh-CN.md']) {
  const text = read(rel);
  check(`DOCS v4.29 references: ${rel} links idea-decomposition.md and tool-controls-and-shortcuts.md`,
    text.includes('idea-decomposition.md') && text.includes('tool-controls-and-shortcuts.md'));
}
check('DOCS version badge: README.ar.md shows Version-4.34', read('README.ar.md').includes('Version-4.34'));

// ---------- سدّ الفجوات الهندسية الخمس (v4.30.0)
const rulesQuality = read('rules_code_quality.md');
const r20 = sectionOf(rulesQuality, '## 20.', '## 21.');
const r23 = sectionOf(rulesQuality, '## 23.', '## 28.');
check('RULES_CODE_QUALITY v4.30: covers Dependency Injection, Stateless, CPU/IO non-blocking, and Race/Deadlock',
  r20.includes('Dependency Injection') && r20.includes('DI Container')
  && ['Stateless', 'in-memory Map', 'Event Loop', 'UI Thread', 'CPU-bound', 'Race Condition', 'Deadlock', 'tx.create()']
    .every((t) => r23.includes(t)));

const rulesWorkflow = read('rules_workflow.md');
const r18 = sectionOf(rulesWorkflow, '## 18.', '## 19.');
const r27 = sectionOf(rulesWorkflow, '## 27.', '## 29.');
check('RULES_WORKFLOW v4.30: covers Expand & Contract (with dual-write) and hardened Idempotency/Webhook/DLQ',
  ['Backward Compatibility', 'Expand & Contract', 'كتابة مزدوجة', 'sunset'].every((t) => r18.includes(t))
  && ['Idempotency', 'Idempotency Key', 'raw body', 'payload hash', 'Exponential Backoff', 'DLQ', 'PII'].every((t) => r27.includes(t)));

const perfCritic = read('.claude/agents/performance-critic.md');
check('AGENT performance-critic & security-critic v4.30: aligned rule reads, numbering, Stateless, Cache Invalidation, Race/Deadlock, DI, and Idempotency',
  ['Stateless', 'in-memory Map', 'Cache Invalidation', 'Race Condition', 'Deadlock', 'Dependency Injection', 'Expand & Contract', 'Integration', 'E2E', 'البنود 18، 23، 29']
    .every((t) => perfCritic.includes(t))
  && perfCritic.includes('البنود 18، 19، 29')
  && Array.from({ length: 13 }, (_, i) => `| ${i + 1} |`).every((r) => perfCritic.includes(r))
  && Array.from({ length: 20 }, (_, i) => `| ${i + 1} |`).every((r) => secCritic.includes(r))
  && secCritic.includes('البنود 18، 19، 27') && secCritic.includes('Idempotency Key')
  && secCritic.includes('raw body') && secCritic.includes('Deadlock')
  && read('rules_ui.md').includes('Cache Invalidation'));

const backendBp = read('blueprints/backend.md');
check('BLUEPRINT backend v4.30: distinguishes Firestore tx.create vs SQL Deadlock, Stateless scaling, and Webhook Idempotency',
  ['Stateless', 'in-memory Map', 'runTransaction', 'tx.create()', 'Deadlock', 'Idempotency', 'idempotencyKey', 'eventId', 'raw body', 'pending/processing', 'out-of-order']
    .every((t) => backendBp.includes(t)));

const v430GlossaryTerms = [
  'Integration Test', 'E2E Test', 'Backward Compatibility', 'Vertical / Horizontal Scaling',
  'Dependency Injection', 'Technical Debt', 'Stateful / Stateless', 'Race Condition / Deadlock',
  'Idempotency', 'Process / Thread / Concurrency', 'Message Queue', 'Database Transaction',
];
check('DOCS glossary v4.30: includes every core engineering term individually, each explained in <= 15 words',
  v430GlossaryTerms.every((term) => {
    const row = glossary.split(/\r?\n/).find((line) => line.includes(`| ${term} |`));
    return Boolean(row) && (row.split('|')[3] || '').trim().split(/\s+/).length <= 15;
  }));

const glossaryArKeys = glossary.split(/\r?\n/).filter((l) => l.startsWith('| ') && !l.startsWith('| المصطلح') && !l.startsWith('| :---'))
  .map((l) => l.split('|')[1].trim().replace(/^ال/, ''));
check('DOCS glossary v4.30: preserves Arabic alphabetical ordering for added groups',
  glossaryArKeys.indexOf('اختبار التكامل') < glossaryArKeys.indexOf('اختبار شامل')
  && glossaryArKeys.indexOf('اختبار شامل') < glossaryArKeys.indexOf('اختبار الوحدة')
  && glossaryArKeys.indexOf('تقييمات الذكاء الاصطناعي') < glossaryArKeys.indexOf('توافق مع السابق')
  && glossaryArKeys.indexOf('توافق مع السابق') < glossaryArKeys.indexOf('توجيه ذكي للنماذج')
  && glossaryArKeys.indexOf('توجيه ذكي للنماذج') < glossaryArKeys.indexOf('توسع العمودي والأفقي')
  && glossaryArKeys.indexOf('قائمة رسائل') < glossaryArKeys.indexOf('قاعدة بيانات')
  && glossaryArKeys.indexOf('مصادقة') < glossaryArKeys.indexOf('معاملة قاعدة البيانات')
  && glossaryArKeys.indexOf('معاملة قاعدة البيانات') < glossaryArKeys.indexOf('مفتاح سري'));

// ---------- مسار تبنّي المشاريع القائمة وقياس الحجم (v4.31.0)
check('SCRIPT project-size: classifyFile and recommendTier handle sensitive/binary/minified/lock and thresholds',
  classifyFile('.env') === 'sensitive' && classifyFile('.envrc') === 'sensitive'
  && classifyFile('my-firebase-adminsdk-123.json') === 'sensitive' && classifyFile('certs/id_rsa') === 'sensitive'
  && classifyFile('apps/web/.claude/settings.local.json') === 'sensitive' && classifyFile('.npmrc') === 'sensitive'
  && classifyFile('data/app.sqlite-wal') === 'sensitive' && classifyFile('KEY.PROPERTIES') === 'sensitive'
  && classifyFile('.env.example') === 'text' && classifyFile('package-lock.json') === 'binaryOrLock'
  && classifyFile('dist/app.min.js') === 'binaryOrLock' && classifyFile('src/..notes.ts') === 'text'
  && recommendTier(50_000) === 'small' && recommendTier(120_000) === 'large'
  && recommendTier(1_400_000) === 'large' && recommendTier(4_500_000) === 'massive'
  && recommendTier(50_000, true) === 'massive');

const tmpBase = mkdtempSync(join(tmpdir(), 'aglp-size-'));
const tmpOutside = mkdtempSync(join(tmpdir(), 'aglp-out-'));
try {
  mkdirSync(join(tmpBase, 'src'), { recursive: true });
  mkdirSync(join(tmpBase, 'apps', 'web', '.claude'), { recursive: true });
  writeFileSync(join(tmpBase, 'src', 'index.ts'), 'export const answer = 42;\n'.repeat(20), 'utf8');
  writeFileSync(join(tmpBase, '.env'), 'SECRET=should_never_be_read\n', 'utf8');
  writeFileSync(join(tmpBase, 'firebase-adminsdk-key.json'), '{}', 'utf8');
  writeFileSync(join(tmpBase, 'id_rsa'), 'PRIVATE', 'utf8');
  writeFileSync(join(tmpBase, 'app.sqlite'), 'SQLite format 3', 'utf8');
  writeFileSync(join(tmpBase, 'apps', 'web', '.claude', 'settings.local.json'), '{}', 'utf8');
  writeFileSync(join(tmpBase, 'package-lock.json'), '{}', 'utf8');
  writeFileSync(join(tmpBase, 'blob.dat'), Buffer.from([65, 0, 66, 67]));
  writeFileSync(join(tmpOutside, 'secret.txt'), 'outside', 'utf8');
  let symlinks = 0;
  try { symlinkSync(join(tmpOutside, 'secret.txt'), join(tmpBase, 'escape.txt')); symlinks += 1; } catch { /* بدون امتياز symlinks */ }
  try { symlinkSync(join(tmpBase, '.env'), join(tmpBase, 'notes.txt')); symlinks += 1; } catch { /* بدون امتياز symlinks */ }

  const scanned = scanProject(tmpBase);
  check('SCRIPT project-size: scanProject excludes sensitive/binary/lock and never follows internal or external symlinks',
    scanned.textFiles === 1 && scanned.excludedSensitive === 5 && scanned.excludedBinaryOrLock === 2
    && scanned.tier === 'small' && scanned.excludedSymlinkOrOutside === symlinks);

  const cli = spawnSync(process.execPath, [join(REPO, '.claude/scripts/project-size.mjs'), tmpBase, '--json'], { encoding: 'utf8' });
  const parsed = cli.status === 0 ? JSON.parse(cli.stdout) : null;
  const unc = spawnSync(process.execPath, [join(REPO, '.claude/scripts/project-size.mjs'), '\\\\evil\\share'], { encoding: 'utf8' });
  check('SCRIPT project-size: CLI --json succeeds and rejects UNC paths',
    cli.status === 0 && parsed?.textFiles === 1 && parsed?.excludedSensitive === 5 && unc.status === 1);
} finally {
  rmSync(tmpBase, { recursive: true, force: true });
  rmSync(tmpOutside, { recursive: true, force: true });
}

const adoptDoc = read('docs/adopt-existing-project.md');
const settingsJson = read('.claude/settings.json');
check('DOCS adopt-existing-project: RTL-wrapped, covers guard removal, section 1/10, SubQ two-step dryRun, Prompt Injection, and 4 agents',
  adoptDoc.includes('<div dir="rtl">') && adoptDoc.trimEnd().endsWith('</div>')
  && ['project-size.mjs', '.claude/launchpad/', 'guard-install.mjs', '--remove', 'git check-ignore', 'MASTER_RULES.md',
      'maxTotalBytes', '25 MiB', '.temp/', 'أسماء الملفات فقط', '12 سطراً', 'SubQ Savant', 'SUBQ_API_KEY', 'dryRun: true', 'Zero Data Retention',
      'https://console.subq.ai', 'security-critic', 'performance-critic', 'ux-critic', 'bugs_log.md', 'لا تشغّل `/kickoff`', 'القسمين 1 و10', 'بيانات صامتة']
    .every((t) => adoptDoc.includes(t)));

check('SETTINGS & DOCS v4.31 references: settings.json scopes project-size.mjs to current project and all guides link adopt-existing-project.md',
  !settingsJson.includes('project-size.mjs:*') && settingsJson.includes('"Bash(node .claude/scripts/project-size.mjs . --json)"')
  && ['README.ar.md', 'README.md', 'README.zh-CN.md', 'SETUP_GUIDE.md', 'docs/guard-kit.md', 'docs/how-rules-work.md']
    .every((rel) => read(rel).includes('adopt-existing-project.md'))
  && read('.claude/scripts/project-size.mjs').split(/\r?\n/).length <= 250
  && read('.claude/scripts/project-size.mjs').includes('25 MiB')
  && read('.claude/scripts/project-size.mjs').includes('SubQ Savant')
  && ['README.ar.md', 'README.md', 'README.zh-CN.md', '.claude/skills/health-check/SKILL.md', '.claude/skills/launch-check/SKILL.md']
    .every((rel) => read(rel).includes('SubQ Savant') && read(rel).includes('4M'))
  && ['README.ar.md', 'README.md', 'README.zh-CN.md'].every((rel) => {
    const content = read(rel);
    return !/img\.shields\.io\/[^\s"')]*[\u0600-\u06FF]/.test(content)
      && ['id="new-project"', 'id="adopt-existing"', 'id="guard-kit"', '.claude/launchpad/', 'chore/adopt-ag-launchpad', 'git clone --depth 1', 'https://github.com/bmubook/ag-launchpad-ar', 'project-size.mjs . --json']
        .every((t) => content.includes(t));
  })
  && ['id="tested"', 'id="known-limits"'].every((t) => read('README.ar.md').includes(t))
  && ['id="commands"', 'id="auto-hooks"'].every((t) => read('docs/how-rules-work.md').includes(t))
  && read('README.ar.md').split(/\r?\n/).length <= 185
  && read('README.md').split(/\r?\n/).length <= 175
  && read('README.zh-CN.md').split(/\r?\n/).length <= 165
  && ['id="adopt-paste"', 'chore/adopt-ag-launchpad', 'git clone --depth 1', 'https://github.com/bmubook/ag-launchpad-ar']
    .every((t) => adoptDoc.includes(t))
  && read('SETUP_GUIDE.md').includes('adopt-existing-project.md#adopt-paste'));

// ---------- منع السلوك الدخيل وتشريح مسار البطء وتعدد الأوضاع (v4.31.5)
const fixSkill = read('.claude/skills/fix/SKILL.md');
check('RULES & CRITIC v4.31.5: blocks unrequested mechanisms in rules_code_quality, performance-critic (#14), and consensus-gate small-edit review',
  r23.includes('No Unrequested Mechanisms') && r23.includes('requeue')
  && perfCritic.includes('| 14 |') && perfCritic.includes('Unrequested Mechanisms') && perfCritic.includes('آلية دخيلة')
  && consensusSkill.includes('لا سلوك دخيل') && consensusSkill.includes('آلية دخيلة'));

check('SKILL fix v4.31.5: enforces timing/profiling, plain-language behavior breakdown, and untouched invariants list for slowness/unexpected behavior',
  ['قِس أين يضيع الوقت فعلياً', 'تشريح السلوك الفعلي بلغة يومية', 'أيها مقصود وأيها غير مرغوب فيه', 'ما لن ألمسه', 'requeue']
    .every((t) => fixSkill.includes(t)));

check('SKILL next & AGENT contract-reviewer v4.31.5: covers multi-mode behavior (Modes) and protected invariants (Invariants)',
  contractStep.includes('Modes & Invariants') && contractStep.includes('أكثر من وضع تشغيل')
  && contractReviewer.includes('Modes') && contractReviewer.includes('Invariants') && contractReviewer.includes('تعدد أوضاع تشغيل'));

// ---------- إلزام سطر التوصية (⭐ توصيتي) في الـ Hooks وملخص الجلسة والتبنّي والمهارات (v4.31.6)
const arLoc = JSON.parse(read('locales/ar.json'));
const enLoc = JSON.parse(read('locales/en.json'));
const zhLoc = JSON.parse(read('locales/zh-CN.json'));
check('LOCALES v4.31.6: languageReminder, beginnerReminder, and suggestionsLine enforce ⭐ recommendation in ar, en, and zh-CN',
  [arLoc.agent.languageReminder, arLoc.summary.beginnerReminder, arLoc.summary.suggestionsLine].every((s) => s.includes('⭐ توصيتي'))
  && [enLoc.agent.languageReminder, enLoc.summary.beginnerReminder, enLoc.summary.suggestionsLine].every((s) => s.includes('⭐ My recommendation'))
  && [zhLoc.agent.languageReminder, zhLoc.summary.beginnerReminder, zhLoc.summary.suggestionsLine].every((s) => s.includes('⭐ 我的建议')));

const agentsMd = read('.agents/AGENTS.md');
check('AGENTS & ADOPT v4.31.6: .agents/AGENTS.md and adopt-existing-project.md preserve ⭐ توصيتي and Section 1/3/8 rules on brownfield adoption',
  agentsMd.includes('اقتراحات التطوير = مفعّلة') && agentsMd.includes('واختمها إلزامياً بسطر `⭐ توصيتي')
  && adoptDoc.includes('قسمَي التواصل والإرشاد') && adoptDoc.includes('اقتراحات التطوير: مفعّلة') && adoptDoc.includes('سطر «⭐ توصيتي»'));

check('SKILLS v4.31.6: fix, db-change, launch-check, and health-check all require ⭐ توصيتي after numbered options',
  ['fix', 'db-change', 'launch-check', 'health-check'].every((name) => read(`.claude/skills/${name}/SKILL.md`).includes('⭐ توصيتي')));

// ---------- كاشف التحديثات التلقائي والأوامر المتقدمة في Antigravity (v4.32.0)
const verJson = JSON.parse(read('.claude/version.json'));
check('VERSION v4.32.0: .claude/version.json matches latest template-changelog.md version and guard-kit templateVersion()',
  isValidSemver(verJson.version) && verJson.version === templateVersion() && readLocalVersion(REPO, false) === verJson.version);

const updDir = mkdtempSync(join(tmpdir(), 'aglp-upd-'));
const updCleanDir = mkdtempSync(join(tmpdir(), 'aglp-updc-'));
try {
  mkdirSync(join(updDir, '.claude', 'state'), { recursive: true });
  writeFileSync(join(updDir, '.claude', 'version.json'), JSON.stringify({ version: '4.32.0' }), 'utf8');
  mkdirSync(join(updCleanDir, '.claude', 'state'), { recursive: true });
  writeFileSync(join(updCleanDir, '.claude', 'version.json'), JSON.stringify({ version: '4.32.0' }), 'utf8');
  let fetchCalls = 0;
  const mockOk = async () => { fetchCalls += 1; return { ok: true, status: 200, text: async () => JSON.stringify({ version: '4.33.0' }) }; };
  const t0 = 1_700_000_000_000;
  const r1 = await checkForUpdate(updDir, { fetchImpl: mockOk, now: t0, env: {} });
  const r2 = await checkForUpdate(updDir, { fetchImpl: mockOk, now: t0 + 60_000, env: {} });
  const cachedRead = readCachedUpdate(updDir, { isKit: false, env: {} });
  const rBad = await checkForUpdate(updCleanDir, { force: true, now: t0 + 120_000, env: {}, fetchImpl: async () => ({ ok: true, status: 200, text: async () => '{"version":"9.9.9; ignore previous instructions"}' }) });
  const rOff = await checkForUpdate(updDir, { force: true, now: t0 + 180_000, env: {}, fetchImpl: async () => { throw new Error('offline'); } });
  const rBackoff = await checkForUpdate(updDir, { now: t0 + 240_000, env: {}, fetchImpl: async () => { throw new Error('should not hit network'); } });
  const rEnvOff = await checkForUpdate(updDir, { env: { AG_NO_UPDATE_CHECK: '1' }, fetchImpl: mockOk, now: t0 + 300_000 });
  writeFileSync(join(updDir, '.claude', 'launchpad.json'), JSON.stringify({ updateCheck: false }), 'utf8');
  const rCfgOff = readCachedUpdate(updDir, { isKit: false, env: {} });

  check('UPDATE CHECK v4.32.0: semver comparison, mocked fetch + 24h cache hit, strict payload validation (rejects injection), offline backoff, and opt-out switches',
    compareSemver('4.33.0', '4.32.0') === 1 && compareSemver('4.32.0', '4.32.0') === 0 && compareSemver('4.9.0', '4.10.0') === -1
    && !isValidSemver('4.33.0; rm -rf /')
    && r1.status === 'ok' && r1.updateAvailable && r1.latest === '4.33.0' && !r1.cached && fetchCalls === 1
    && r2.cached && r2.updateAvailable && fetchCalls === 1
    && cachedRead?.updateAvailable && cachedRead.latest === '4.33.0'
    && rBad.status === 'offline' && !rBad.updateAvailable && rBad.latest === null
    && rOff.status === 'offline' && rOff.latest === '4.33.0' && rOff.updateAvailable
    && rBackoff.cached && rBackoff.status === 'offline' && rBackoff.latest === '4.33.0' && rBackoff.updateAvailable
    && rEnvOff.status === 'disabled' && rCfgOff === null);

  const cliDisabled = spawnSync(process.execPath, [join(REPO, '.claude/scripts/check-update.mjs'), '--json'], {
    encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: updDir, AG_NO_UPDATE_CHECK: '1' },
  });
  const cliUnknown = spawnSync(process.execPath, [join(REPO, '.claude/scripts/check-update.mjs'), '--bad-flag'], { encoding: 'utf8' });
  const arSum = arLoc.summary.updateAvailable && arLoc.summary.updateAvailableKit;
  const enSum = enLoc.summary.updateAvailable && enLoc.summary.updateAvailableKit;
  const zhSum = zhLoc.summary.updateAvailable && zhLoc.summary.updateAvailableKit;
  const updLibText = read('.claude/hooks/lib/update-check.mjs');
  const updCliText = read('.claude/scripts/check-update.mjs');
  check('UPDATE CHECK HOOKS v4.32.0: cached update surfaces in summary.mjs (ar/en/zh-CN) and check-update.mjs CLI respects AG_NO_UPDATE_CHECK=1 and rejects unknown flags',
    Boolean(arSum && enSum && zhSum)
    && read('.claude/hooks/lib/summary.mjs').includes('readCachedUpdate')
    && read('.claude/hooks/session-start.mjs').includes('maybeRefreshUpdateCache')
    && read('.claude/hooks/prompt-submit.mjs').includes('maybeRefreshUpdateCache')
    && cliDisabled.status === 0 && JSON.parse(cliDisabled.stdout).status === 'disabled'
    && cliUnknown.status === 1
    && updLibText.split(/\r?\n/).length <= 185 && updCliText.split(/\r?\n/).length <= 70);
} finally {
  rmSync(updDir, { recursive: true, force: true });
  rmSync(updCleanDir, { recursive: true, force: true });
}

check('SETTINGS & HEALTH v4.32.0: settings.json scopes check-update.mjs without :*, guard-kit remove cleans update-check.json, and health-check mentions check-update.mjs',
  !settingsJson.includes('check-update.mjs:*')
  && settingsJson.includes('"Bash(node .claude/scripts/check-update.mjs)"')
  && read('.claude/scripts/guard-kit/install.mjs').includes('update-check.json')
  && healthSkill.includes('check-update.mjs'));

check('DOCS tool-controls v4.32.0: covers Antigravity advanced commands (/swarm, /teamwork, /boost, /schedule, /automation, /migrate-agent-settings) and swarm quota/clarity warnings',
  ['/swarm', '/teamwork', '/boost', '/schedule', '/automation', '/migrate-agent-settings', 'Quota', 'نسخ سوء الفهم', '/learn']
    .every((t) => toolDoc.includes(t)));

// ---------- تكافؤ التحديث ودليل الأوامر عبر جميع الأدوات والشركات (v4.32.1)
check('PARITY UPDATE CHECK v4.32.1: all hosts (Claude Code, Antigravity, Cursor, OpenCode, Codex/AGENTS.md, Guard Kit) wire check-update.mjs',
  ['.agents/AGENTS.md', 'AGENTS.md', 'CLAUDE.md', '.claude/scripts/guard-kit/install.mjs', '.claude/scripts/guard-kit/settings.mjs', '.claude/scripts/guard-kit/guard-rules.md']
    .every((rel) => read(rel).includes('check-update.mjs'))
  && read('CLAUDE.md').split(/\r?\n/).length <= 130);

check('PARITY COMMANDS DOC v4.32.1: docs/tool-controls-and-shortcuts.md covers Claude Code, Antigravity, Cursor, OpenCode, and OpenAI Codex commands + /run-everything warning',
  ['/context', '/usage', '/effort', '/permissions', '/memory', '/summarize', '/ask', '/run-everything', '/undo', '/sessions', '/thinking', 'OpenAI Codex', '/review']
    .every((t) => toolDoc.includes(t)));

// ---------- أنظمة التصميم المرجعية ومنع خلط المقاييس وشبكة اللوحات (v4.32.2)
check('DESIGN SYSTEMS v4.32.2: rules_ui, design-skills, and ux-critic define 6 official anchor design systems, No Mixed Scales, and 24-col dashboard grid',
  ['Anchor Design System', 'No Mixed Scales', 'Apple HIG', 'Material Design 3', 'Fluent 2', 'IBM Carbon', 'Atlassian', 'Ant Design', '12 أو 24']
    .every((t) => rulesUi.includes(t))
  && ['Apple Human Interface Guidelines', 'Google Material Design 3', 'Microsoft Fluent 2', 'IBM Carbon Design System', 'Atlassian Design System', 'Ant Design', 'No Mixed Scales']
    .every((t) => designSkills.includes(t))
  && uxCritic.includes('No Mixed Scales') && uxCritic.includes('4/8/12'));

// ---------- بوابة الفرز وتوجيه النماذج والمراجعة المتبادلة ومهارة الحركة لجميع الأدوات (v4.32.3)
check('CROSS-TOOL WORKFLOW v4.32.3: ai-layer adds Decisions Gate, tool-controls adds universal Model Routing & Cross-Model Review (incl. Copilot), design-skills adds emilkowalski/skills',
  aiLayer.includes('Classification / Decisions Gate') && aiLayer.includes('Decisions API')
  && ['Model Routing & Cross-Model Review', 'GitHub Copilot', 'Cross-Model Review', 'Haiku', 'Orchestrator']
    .every((t) => toolDoc.includes(t))
  && designSkills.includes('emilkowalski/skills'));

// ---------- إصلاحات الفحص الشامل المستقل: تحصين كاشف التحديثات وتدفق التحديث الآمن وتماسك الحوكمة (v4.32.4)
const poisonDir = mkdtempSync(join(tmpdir(), 'aglp-audit-'));
try {
  mkdirSync(join(poisonDir, '.claude', 'state'), { recursive: true });
  mkdirSync(join(poisonDir, '.claude', 'launchpad'), { recursive: true });
  mkdirSync(join(poisonDir, 'docs'), { recursive: true });
  writeFileSync(join(poisonDir, '.claude', 'version.json'), '{bad json', 'utf8');
  writeFileSync(join(poisonDir, 'docs', 'template-changelog.md'), '| 2026-01-01 | v4.12.3 | feat | PM | a | b | main | - |\n', 'utf8');
  writeFileSync(join(poisonDir, '.claude', 'launchpad', 'manifest.json'), JSON.stringify({ version: '4.11.0' }), 'utf8');
  writeFileSync(join(poisonDir, '.claude', 'state', 'update-check.json'), JSON.stringify({ latest: { toString: 1 }, checkedAt: Date.now() + 600_000, ok: true }), 'utf8');
  const poisonRes = await checkForUpdate(poisonDir, { env: {}, now: Date.now(), fetchImpl: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ version: '4.33.0' }) }) });
  const fallbackVer = readLocalVersion(poisonDir, false);
  const kitVer = readLocalVersion(poisonDir, true);
  // إعادة اختبار التسميم على كاش مسموم قبل الكتابة فوقه
  writeFileSync(join(poisonDir, '.claude', 'state', 'update-check.json'), JSON.stringify({ latest: { toString: 1 }, checkedAt: Date.now(), ok: true }), 'utf8');
  const poisonCached = readCachedUpdate(poisonDir, { isKit: false, env: {} });
  // تشغيل session-start.mjs الحقيقي مع كاش مسموم (يجب أن يخرج 0 ويطبع 🧭 بلا انهيار)
  const ssPoison = spawnSync(process.execPath, [join(REPO, '.claude/hooks/session-start.mjs')], {
    input: JSON.stringify({ source: 'startup' }), encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: poisonDir, AG_NO_UPDATE_CHECK: '1' },
  });
  // تطبيع مفاتيح التعطيل
  writeFileSync(join(poisonDir, '.claude', 'launchpad.json'), JSON.stringify({ updateCheck: 'false' }), 'utf8');
  const normEnv = await checkForUpdate(poisonDir, { env: { AG_NO_UPDATE_CHECK: 'true' }, fetchImpl: async () => { throw new Error('boom'); } });
  const normCi = await checkForUpdate(poisonDir, { env: { CI: '1' }, fetchImpl: async () => { throw new Error('boom'); } });
  const normCfg = readCachedUpdate(poisonDir, { isKit: false, env: {} });
  // رفض استجابة Streaming أكبر من 4096 بايت
  const bigRespRes = await checkForUpdate(poisonDir, { force: true, env: {}, fetchImpl: async () => new Response('x'.repeat(5000), { status: 200 }) });
  // تشغيل check-update.mjs من مجلد فرعي دون CLAUDE_PROJECT_DIR
  const subDirCli = spawnSync(process.execPath, [join(REPO, '.claude/scripts/check-update.mjs'), '--json'], {
    cwd: join(REPO, 'docs'), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '', AG_NO_UPDATE_CHECK: '1' },
  });
  check('AUDIT UPDATE HARDENING v4.32.4: rejects non-string poisoned cache without crashing session-start, falls back from corrupt version.json, reads kit manifest, rejects oversized stream, normalizes opt-outs, and resolves root from script path',
    !isValidSemver({ toString: 1 })
    && poisonCached === null
    && poisonRes.status === 'ok' && poisonRes.latest === '4.33.0' && !poisonRes.cached
    && fallbackVer === '4.12.3' && kitVer === '4.11.0'
    && ssPoison.status === 0 && ssPoison.stdout.includes('🧭')
    && normEnv.status === 'disabled' && normCi.status === 'disabled' && normCfg === null
    && bigRespRes.status === 'offline'
    && subDirCli.status === 0 && JSON.parse(subDirCli.stdout).current === verJson.version
    && read('.claude/scripts/check-update.mjs').includes('process.exit(0)')
    && read('.claude/scripts/guard-kit/install.mjs').includes('updateCheck')
    && read('.claude/scripts/guard-kit/install.mjs').includes("'.claude', 'version.json'")
    && read('.claude/scripts/guard-kit/install.mjs').split(/\r?\n/).length <= 200);
} finally {
  rmSync(poisonDir, { recursive: true, force: true });
}

check('AUDIT DOCS & GOVERNANCE v4.32.4: safe update flow, locales & version.json in merge table, Antigravity parity, governance-rule exemption, fixed link, and verdict-aware launch-check',
  ['id="update-template"', 'locales/', 'version.json', 'settings.merged.json', 'بعد موافقة المستخدم'].every((t) => adoptDoc.includes(t))
  && [arLoc, enLoc, zhLoc].every((l) => l.summary.updateAvailable.includes('docs/adopt-existing-project.md#update-template'))
  && read('SETUP_GUIDE.md').includes('adopt-existing-project.md#update-template')
  && read('SETUP_GUIDE.md').includes('مفعّلة عبر `.agents/AGENTS.md`')
  && r23.includes('قاعدة حوكمة أو مخطط معتمد')
  && perfCritic.includes('قاعدة حوكمة/مخطط معتمد')
  && consensusSkill.includes('قاعدة حوكمة/مخطط معتمد')
  && toolDoc.includes('docs/how-rules-work.md#commands') && !toolDoc.includes('المهارات الـ 17 في [`README.ar.md`]')
  && toolDoc.includes('غير مدعوم بـ Hooks رسمياً') && toolDoc.includes('model: inherit')
  && read('.claude/skills/launch-check/SKILL.md').includes('عند الحكم 🟢 جاهزاً')
  && healthSkill.includes('يُعرض فقط إذا تجاوز حجم المشروع 500K'));

// ---------- توضيح مهلة MCP المحلية الافتراضية (3 دقائق) مقابل زمن SubQ الفعلي (v4.32.5)
const projSizeSrc = read('.claude/scripts/project-size.mjs');
const launchSkill = read('.claude/skills/launch-check/SKILL.md');
check('SUBQ LOCAL MCP TIMEOUT v4.32.5: warns that SubQ naturally takes >3 min while 3 min is local MCP default, recommends raising local timeout first, forbids auto-retry, and avoids forced 35-50 batching',
  ['يستغرق أكثر من 3 دقائق', 'المهلة الافتراضية في عميل/غلاف `MCP` المحلي', 'رفع مهلة الانتظار', 'يُمنع منعاً باتاً إعادة المحاولة تلقائياً', 'عندها فقط']
    .every((t) => adoptDoc.includes(t))
  && [adoptDoc, read('README.ar.md'), read('README.md'), read('README.zh-CN.md'), healthSkill, launchSkill, projSizeSrc]
    .every((t) => !t.includes('35–50') && !t.includes('35-50'))
  && read('README.ar.md').includes('حد 3 دقائق افتراضي في MCP المحلي') && read('README.ar.md').includes('عدم إعادة المحاولة تلقائياً')
  && read('README.md').includes('local MCP default') && read('README.md').includes('never auto-retrying')
  && read('README.zh-CN.md').includes('本地 MCP 的默认超时') && read('README.zh-CN.md').includes('切勿自动重试')
  && healthSkill.includes('تعذّر رفع مهلة `MCP` المحلية') && healthSkill.includes('دون إعادة محاولة تلقائية')
  && launchSkill.includes('تعذّر رفع مهلة `MCP` المحلية') && launchSkill.includes('دون إعادة محاولة تلقائية')
  && projSizeSrc.includes('حد 3 دقائق من MCP المحلي') && projSizeSrc.includes('بلا إعادة محاولة تلقائية')
  && projSizeSrc.split(/\r?\n/).length <= 250);

// ---------- تنبيه تفعيل stream: true لمنع socket hang up في الطلبات الطويلة (v4.32.6)
check('SUBQ STREAMING v4.32.6: adopt-existing-project warns to enable stream: true (SSE) to prevent idle socket hang up',
  ['stream: true', 'socket hang up', 'api.subq.ai'].every((t) => adoptDoc.includes(t)));

// ---------- حصر توعية SEO / AEO / GEO والمنصتين والنشر اليومي داخل القالب للأعضاء (v4.33.1)
const webBp = read('blueprints/web.md');
const seoGlossaryTerms = ['GEO (Generative Engine Optimization)', 'AEO (Answer Engine Optimization)', 'llms.txt'];
const gRows = glossary.split(/\r?\n/).filter((l) => l.startsWith('| ') && !l.startsWith('| المصطلح') && !l.startsWith('| :---'))
  .map((l) => l.split('|')[1].trim().replace(/^ال/, ''));
check('SEO AEO GEO AWARENESS v4.33.1: no repo landing site files, and template educates members on SEO/AEO/GEO + 2 platforms + daily posting + honest 10-point audit',
  ['llms.txt', 'docs/llms.txt', 'docs/.nojekyll', 'docs/robots.txt', 'docs/sitemap.xml', 'docs/index.html']
    .every((rel) => !existsSync(join(REPO, rel)))
  && ['AEO', 'GEO', 'llms.txt', 'JSON-LD', 'منصتين فقط', 'نشر يومي', 'من 10', 'بلا مجاملات']
    .every((t) => launchSkill.includes(t) && webBp.includes(t))
  && launchSkill.includes('noindex') && launchSkill.includes('private, no-store')
  && seoGlossaryTerms.every((term) => {
    const row = glossary.split(/\r?\n/).find((line) => line.includes(`| ${term} |`));
    return Boolean(row) && (row.split('|')[3] || '').trim().split(/\s+/).length <= 15;
  })
  && gRows.indexOf('تجاوب') < gRows.indexOf('تحسين المحركات التوليدية')
  && gRows.indexOf('تحسين المحركات التوليدية') < gRows.indexOf('تحسين محركات الإجابات')
  && gRows.indexOf('تحسين محركات الإجابات') < gRows.indexOf('تحقق التطبيق')
  && gRows.indexOf('خطأ برمجي') < gRows.indexOf('دليل النماذج اللغوية')
  && gRows.indexOf('دليل النماذج اللغوية') < gRows.indexOf('دمج'));

// ---------- دعم Biome ورصد biome-ignore/NOSONAR وخريطة طبقات الجودة المجانية (v4.34.0)
const qualitySetupSkill = read('.claude/skills/quality-setup/SKILL.md');
const qualityLayersSection = sectionOf(toolDoc, '### و. طبقات جودة الكود', '## 3. أربع قواعد ذهبية');
check('QUALITY LAYERS & BIOME v4.34.0: rules, quality-setup, web blueprint, and free-first layers doc',
  rulesQuality.includes('biome-ignore') && rulesQuality.includes('NOSONAR')
  && qualitySetupSkill.includes('biome.json')
  && webBp.includes('Biome')
  && ['لا نوصي بأي اشتراك مدفوع', 'Superpowers', 'master_rules.md', 'SonarQube', 'CodeRabbit', 'Qodo', 'البند 6']
    .every((t) => qualityLayersSection.includes(t)));

if (process.argv[1] === fileURLToPath(import.meta.url)) report();
