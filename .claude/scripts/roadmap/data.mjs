/**
 * بيانات خارطة الطريق (docs/roadmap.html) من ملفات المشروع. الفكرة من مشروع حقيقي بُني بالقالب:
 * صفحة يرى منها صاحب المشروع أين وصل. تمرّ فقط البيانات الصالحة للعرض والمشاركة: أسماء المراحل ونسبها وحالاتها،
 * وأسماء التدفقات وحالاتها، ومحطة الرحلة الحالية. لا تمرّ المهام التقنية ولا المخاطر ولا عقود التدفقات.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { detectChecks } from '../../hooks/lib/checks.mjs';
import { flowState } from '../../hooks/lib/flows.mjs';
import { getLocale } from '../../hooks/lib/i18n.mjs';

const DEFAULT_BRAND = '#4f46e5';
const HEX = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/i;

const STATION_COMMANDS = [
  ['kickoff', '/kickoff'],
  ['brainstorm', '/grill-me'],
  ['blueprint', '/blueprint'],
  ['quality', '/quality-setup'],
  ['build', '/next'],
  ['launch', '/launch-check'],
];

const read = (root, file) => {
  try {
    return readFileSync(join(root, file), 'utf8');
  } catch {
    return '';
  }
};

/** أسطر القسم «## N.» حتى القسم التالي. */
function sectionLines(markdown, number) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith(`## ${number}.`));
  if (start === -1) return [];
  const end = lines.findIndex((line, index) => index > start && /^## \d+\./.test(line));
  return lines.slice(start + 1, end === -1 ? undefined : end);
}

const cellsOf = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
const numberedRows = (lines) => lines.filter((line) => /^\|\s*\d+\s*\|/.test(line)).map(cellsOf);

function anchor(markdown, labels, keyName = null) {
  const escaped = labels.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const keyPart = keyName ? `<!--\\s*key:${keyName}\\s*-->|` : '';
  const match = markdown.match(new RegExp(`(?:${keyPart}\\*\\*(?:${escaped}):\\*\\*)[ \\t]*(.*)`, 'i'));
  const value = (match?.[1] || '').replace(/<!--\s*key:[^>]+-->/g, '').trim();
  return !value || value.startsWith('[') ? null : value;
}

const phaseStatus = (cell) => (cell.includes('✅') ? 'done' : cell.includes('🟡') ? 'doing' : 'upcoming');

function phases(map, t) {
  return numberedRows(sectionLines(map, 10)).map((cells) => ({
    number: Number(cells[0]),
    name: cells[1] || t('roadmap.phaseFallback', { n: cells[0] }),
    percent: Math.min(100, Math.max(0, parseInt(cells[3], 10) || 0)),
    status: phaseStatus(cells[4] || ''),
  }));
}

function flows(map) {
  return numberedRows(sectionLines(map, 13)).map((cells) => {
    const phase = parseInt(cells[6], 10);
    return { number: Number(cells[0]), name: cells[1], phase: Number.isFinite(phase) ? phase : null, status: flowState(cells[cells.length - 1] || '') };
  });
}

/** هل اختيرت التقنيات؟ صف واحد على الأقل في جدول القسم 5 بقيمة حقيقية لا «[لم يُحدد بعد]». */
function stackChosen(map) {
  const rows = sectionLines(map, 5).filter((line) => line.trim().startsWith('|') && !/:-{3}/.test(line)).slice(1).map(cellsOf);
  return rows.some((cells) => cells[1] && !cells[1].startsWith('['));
}

/** حكم تقرير /launch-check: 🟢 جاهز أو 🟡 جاهز بملاحظات = مكتمل؛ 🔴 أو لا تقرير = لم يكتمل. */
const launchReady = (report) => /(🟢|🟡)\s*\*{0,2}(?:جاهز|ready|就绪)/i.test(report);

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

function luminance(hex) {
  const [r, g, b] = channels(hex).map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** أقرب درجة من اللون نحو target (أسود أو أبيض) يبلغ تباينها مع الخلفية 3:1، كي تبقى الإطارات والأشرطة ظاهرة. */
function accentOn(brand, background, target) {
  for (let step = 0; step <= 10; step += 1) {
    const color = toHex(channels(brand).map((c, i) => c + (channels(target)[i] - c) * (step / 10)));
    if (contrast(color, background) >= 3) return color;
  }
  return target;
}

/** لون المشروع من «اللون الرئيسي» في القسم 4، ولون النص فوقه، ولون بارز لكل من الوضعين الفاتح والداكن. */
function brandColors(map) {
  const brand = (anchor(map, ['اللون الرئيسي', 'Primary Color', '主色调'], 'primaryColor') || '').match(HEX)?.[0] || DEFAULT_BRAND;
  const full = (brand.length === 4 ? `#${[...brand.slice(1)].map((c) => c + c).join('')}` : brand).toLowerCase();
  const inkOn = (color) => (contrast(color, '#ffffff') >= 4.5 ? '#ffffff' : '#111827');
  const accentLight = accentOn(full, '#f6f7f9', '#000000');
  const accentDark = accentOn(full, '#0b1020', '#ffffff');
  return {
    brand: full, brandInk: inkOn(full),
    accentLight, accentDark, accentInkLight: inkOn(accentLight), accentInkDark: inkOn(accentDark),
  };
}

function lastChangeDate(changelog) {
  const dates = [...changelog.matchAll(/^\|\s*(\d{4}-\d{2}-\d{2})[\s\d:]*\|/gm)].map((match) => match[1]);
  return dates.length ? dates[dates.length - 1] : null;
}

function journey(map, flowList, root, t) {
  const stations = STATION_COMMANDS.map(([id, command]) => ({
    id,
    name: t(`roadmap.stations.${id}.name`),
    desc: t(`roadmap.stations.${id}.desc`),
    command,
  }));
  const done = {
    kickoff: Boolean(anchor(map, ['اسم المشروع', 'Project Name', '项目名称'], 'projectName')),
    brainstorm: flowList.length > 0,
    blueprint: stackChosen(map),
    quality: detectChecks(root).length > 0,
    build: flowList.length > 0 && flowList.every((flow) => flow.status === 'done'),
    launch: launchReady(read(root, 'docs/launch-report.md')),
  };
  const current = stations.find((station) => !done[station.id])?.id || null;
  return stations.map((station) => ({ ...station, status: done[station.id] ? 'done' : station.id === current ? 'current' : 'upcoming' }));
}

function nextStep(stations, flowList, t) {
  const current = stations.find((station) => station.status === 'current');
  if (!current) return { command: '/next', text: t('roadmap.next.done') };
  const broken = current.id === 'build' && flowList.find((flow) => flow.status === 'broken');
  if (broken) return { command: '/fix', text: t('roadmap.next.broken', { name: broken.name }) };
  return { command: current.command, text: current.desc };
}

/** كل ما تعرضه الخارطة، من جذر المشروع root. */
export function roadmapData(root) {
  const { lang, dir, meta, t } = getLocale(root);
  const map = read(root, 'project_map.md');
  const phaseList = phases(map, t);
  const flowList = flows(map);
  const stations = journey(map, flowList, root, t);
  const phaseMatch = map.match(/(?:المرحلة النشطة حالياً:\*\*\s*المرحلة|Active Phase:\*\*\s*(?:Phase\s*)?|当前阶段:\*\*\s*(?:第\s*)?)\s*(\d+)/i);
  return {
    lang,
    dir,
    dateLocale: meta.dateLocale || 'en-US',
    fontFamily: meta.fontFamily || 'system-ui, sans-serif',
    ui: t('roadmap.ui'),
    project: anchor(map, ['اسم المشروع', 'Project Name', '项目名称'], 'projectName') || t('roadmap.defaultProject'),
    activePhase: Number((phaseMatch || [])[1]) || null,
    tentative: !stations.find((station) => station.id === 'brainstorm' && station.status === 'done'),
    overall: phaseList.length ? Math.round(phaseList.reduce((sum, phase) => sum + phase.percent, 0) / phaseList.length) : 0,
    phases: phaseList,
    flows: flowList,
    stations,
    next: nextStep(stations, flowList, t),
    updatedAt: lastChangeDate(read(root, 'changelog.md')),
    ...brandColors(map),
  };
}
