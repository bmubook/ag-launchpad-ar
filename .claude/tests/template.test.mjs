// اختبارات اتساق القالب والتوثيق والوكلاء والمهارات — حارس انحراف ديناميكي يحسب الأعداد من القرص مباشرةً.
// تُشغَّل ضمن hooks.test.mjs، أو وحدها: node .claude/tests/template.test.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLOW_HEADER, REPO, check, report } from './helpers.mjs';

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
  /^tools: Read, Grep, Glob\r?$/m.test(frontmatterOf(contractReviewer)) && contractReviewer.indexOf('أعد الصياغة أولاً') < contractReviewer.indexOf('الأسئلة الخمسة') && contractReviewer.includes('**ما فهمته:**') && contractReviewer.includes('ثلاث ملاحظات كحد أقصى'));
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

if (process.argv[1] === fileURLToPath(import.meta.url)) report();
