#!/usr/bin/env node
/**
 * يضبط لغة المشروع في .claude/launchpad.json و project_map.md (وعند الطلب يهيئ القوالب المبدئية).
 * الاستخدام:
 *   node .claude/scripts/set-lang.mjs --list
 *   node .claude/scripts/set-lang.mjs <lang> [--init-templates] [--dir <path>]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { getLocale, hasLocale, listLocales, loadLocale } from '../hooks/lib/i18n.mjs';
import { writeRoadmap } from './roadmap/page.mjs';

function parseArgs(argv) {
  let lang = null;
  let initTemplates = false;
  let list = false;
  let dir = process.cwd();
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--init-templates') initTemplates = true;
    else if (a === '--list') list = true;
    else if (a === '--dir' && argv[i + 1]) { dir = resolve(argv[i + 1]); i += 1; }
    else if (!a.startsWith('--') && !lang) lang = a;
  }
  return { lang, initTemplates, list, dir };
}

function updateConfigLang(root, lang) {
  const cfgPath = join(root, '.claude', 'launchpad.json');
  let cfg = { mode: 'production', ceilings: true, checks: [] };
  if (existsSync(cfgPath)) {
    try { cfg = JSON.parse(readFileSync(cfgPath, 'utf8')); } catch { /* احتفظ بالافتراضي */ }
  }
  cfg.lang = lang;
  mkdirSync(join(root, '.claude'), { recursive: true });
  writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`, 'utf8');
}

function wrapDir(body, dir) {
  return dir === 'rtl' ? `<div dir="rtl">\n\n${body}\n\n</div>\n` : `${body}\n`;
}

function renderTemplates(root, lang) {
  const { meta, raw } = getLocale(root, lang);
  const t = raw.templates;
  const dir = meta.dir;

  const mapBody = [
    `<!-- lang:${lang} -->`,
    `# ${t.projectMapTitle}`, '', t.projectMapNote, '', '---', '',
    `## ${t.sec1Title}`,
    `* **${t.sec1Name}:** <!-- key:projectName --> ${t.sec1NamePlaceholder}`,
    `* **${t.sec1Type}:** <!-- key:projectType --> ${t.sec1TypePlaceholder}`,
    `* **${t.sec1CallSign}:** <!-- key:callSign --> ${t.sec1CallSignPlaceholder}`,
    `* **${t.sec1Mode}:** <!-- key:mode --> ${t.sec1ModeDefault}`,
    `* **${t.sec1Exp}:** <!-- key:experience --> ${t.sec1ExpPlaceholder}`,
    `* **${t.sec1Learn}:** <!-- key:learning --> ${t.sec1LearnPlaceholder}`,
    `* **${t.sec1Suggest}:** <!-- key:suggestions --> ${t.sec1SuggestPlaceholder}`,
    `* **${t.sec1Lang}:** ${lang}`, '', '---', '',
    `## ${t.sec4Title}`,
    `* **${t.sec4Color}:** <!-- key:primaryColor --> ${t.sec4ColorPlaceholder}`,
    `* **${t.sec4Ref}:** ${t.sec4RefPlaceholder}`, '', '---', '',
    `## ${t.sec5Title}`, '', t.sec5Headers, '| :--- | :--- | :--- |', t.sec5Row, '', '---', '',
    `## ${t.sec10Title}`, '',
    `> ▶ **${t.sec10Phase}:** <!-- key:phase --> ${t.sec10PhaseDefault}`, '',
    t.sec10Headers, '| :---: | :--- | :--- | :---: | :---: |', t.sec10Row, '', '---', '',
    `## ${t.sec12Title}`, '', t.sec12Headers, '| :-: | :-- | :-- | :-: | :-- | :-- |', t.sec12Empty, '', '---', '',
    `## ${t.sec13Title}`, '', t.sec13Headers, '| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- | :---: |', t.sec13Empty, '', '---', '',
    `## ${t.sec14Title}`, '', t.sec14Headers, '| :---: | :--- | :--- | :---: |', t.sec14Empty,
  ].join('\n');
  writeFileSync(join(root, 'project_map.md'), wrapDir(mapBody, dir), 'utf8');

  const logFiles = [
    ['changelog.md', t.changelogTitle, t.changelogSection, t.changelogHeaders, '| :--- | :---: | :---: | :--- | :--- | :--- | :--- | :--- |', t.changelogEmpty],
    ['bugs_log.md', t.bugsTitle, t.bugsSection, t.bugsHeaders, '| :--- | :--- | :---: | :--- | :--- | :--- |', t.bugsEmpty],
    ['decisions_log.md', t.decisionsTitle, t.decisionsSection, t.decisionsHeaders, '| :---: | :---: | :--- | :--- |', t.decisionsEmpty],
  ];
  for (const [file, title, sec, headers, sep, empty] of logFiles) {
    writeFileSync(join(root, file), wrapDir([`# ${title}`, '', `## ${sec}`, '', headers, sep, empty].join('\n'), dir), 'utf8');
  }
}

function updateMapLangMarker(root, lang) {
  const mapPath = join(root, 'project_map.md');
  if (!existsSync(mapPath)) return;
  let content = readFileSync(mapPath, 'utf8');
  if (/<!--\s*lang:[A-Za-z0-9_-]+\s*-->/.test(content)) {
    content = content.replace(/<!--\s*lang:[A-Za-z0-9_-]+\s*-->/, `<!-- lang:${lang} -->`);
  } else {
    content = `<!-- lang:${lang} -->\n${content}`;
  }
  writeFileSync(mapPath, content, 'utf8');
}

function isUnkickedMap(root) {
  const mapPath = join(root, 'project_map.md');
  if (!existsSync(mapPath)) return true;
  const content = readFileSync(mapPath, 'utf8');
  return /\*\*(?:اسم المشروع|Project Name|项目名称):\*\*[^\n]*\[/.test(content);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.list) {
    for (const code of listLocales()) {
      const m = loadLocale(code).meta || {};
      console.log(`${code.padEnd(8)} ${m.dir || 'ltr'}  ${m.nativeName || code} (${m.name || code})`);
    }
    return;
  }
  if (!opts.lang || !hasLocale(opts.lang)) {
    console.error(`Usage: node .claude/scripts/set-lang.mjs <lang> [--init-templates]\nAvailable: ${listLocales().join(', ')}`);
    process.exit(1);
  }
  updateConfigLang(opts.dir, opts.lang);
  if (opts.initTemplates && isUnkickedMap(opts.dir)) renderTemplates(opts.dir, opts.lang);
  else updateMapLangMarker(opts.dir, opts.lang);
  if (existsSync(join(opts.dir, 'project_map.md'))) writeRoadmap(opts.dir);
  console.log(`Language set to "${opts.lang}" in ${opts.dir}`);
}

main();
