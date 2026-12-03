#!/usr/bin/env node
/**
 * حقيبة الحارس: يركّب حواجز القالب وحدها في مشروع قائم، أو يحدّثها، أو يزيلها.
 * التشغيل من مجلد القالب:
 *   node .claude/scripts/guard-install.mjs <مسار المشروع> [--lang ar|en|zh-CN] [--remove]
 */
import { resolve } from 'node:path';
import { getLocale, hasLocale, listLocales } from '../hooks/lib/i18n.mjs';
import { CURSOR_HOOKS, CURSOR_IGNORE, CURSOR_RULES, OPENCODE_CONFIG, OPENCODE_PLUGIN } from './guard-kit/hosts.mjs';
import { CONFIG_FILE, KIT_DIR, KitError, RULES_FILE, install, remove } from './guard-kit/install.mjs';

function parseArgs(argv) {
  let target = null;
  let lang = null;
  let removeMode = false;
  let help = false;
  let missingLang = false;
  const unknown = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--remove') removeMode = true;
    else if (arg === '--help') help = true;
    else if (arg === '--lang') {
      if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) { lang = argv[i + 1]; i += 1; }
      else missingLang = true;
    } else if (arg.startsWith('--lang=')) {
      lang = arg.slice(7);
      if (!lang) missingLang = true;
    } else if (arg.startsWith('--')) {
      unknown.push(arg);
    } else if (!target) {
      target = arg;
    }
  }
  return { target, lang, removeMode, help, missingLang, unknown };
}

function checksLines(checks, t) {
  if (!checks.length) return [t('guard.noChecks1'), t('guard.noChecks2', { configFile: CONFIG_FILE })];
  return [t('guard.checksFound'), ...checks.map((step) => `  • ${step.label}: ${step.cmd}`)];
}

function printInstall(dir, result, t) {
  const heading = result.previousVersion
    ? t('guard.updated', { prev: result.previousVersion, version: result.version, dir })
    : t('guard.installed', { version: result.version, dir });
  const opencode = result.opencodeJsonc
    ? t('guard.opencodeJsonc', { plugin: OPENCODE_PLUGIN })
    : t('guard.opencodeBoth', { plugin: OPENCODE_PLUGIN, config: OPENCODE_CONFIG });
  const lines = [
    heading, '', t('guard.addedHeading'),
    t('guard.addedKit', { kitDir: KIT_DIR }),
    t('guard.addedConfig', { configFile: CONFIG_FILE, existingNote: result.configCreated ? '' : t('guard.configExistingNote') }),
    t('guard.addedClaude', { rulesFile: RULES_FILE }),
    t('guard.addedOpencode', { opencode }),
    t('guard.addedCursor', { hooks: CURSOR_HOOKS, rules: CURSOR_RULES, ignore: CURSOR_IGNORE }),
  ];
  if (result.gitignoreAdded) lines.push(t('guard.addedGitignore'));
  lines.push('', ...checksLines(result.checks, t), '', t('guard.nextStep'), t('guard.nextVerify'));
  lines.push(result.ownStatusLine ? t('guard.ownStatusLine') : t('guard.guardStatusLine'));
  lines.push(t('guard.updateHint'));
  process.stdout.write(`${lines.join('\n')}\n`);
}

function printRemoval(dir, result, t) {
  const lines = [t('guard.removed', { dir }), t('guard.removedNote')];
  if (result.configKept) lines.push(t('guard.configKept', { configFile: CONFIG_FILE }));
  process.stdout.write(`${lines.join('\n')}\n`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const { t } = getLocale(opts.target ? resolve(opts.target) : process.cwd(), opts.lang);
  if (opts.missingLang || (opts.lang && !hasLocale(opts.lang))) {
    process.stderr.write(`${t('guard.unknownLang', { lang: opts.lang || '(empty)', available: listLocales().join(', ') })}\n`);
    process.exitCode = 1;
    return;
  }
  if (!opts.target || opts.unknown.length || opts.help) {
    if (opts.unknown.length) process.stderr.write(`${t('guard.unknownOption', { flags: opts.unknown.join(' ') })}\n`);
    process.stdout.write(`${t('guard.usage')}\n`);
    process.exitCode = opts.help && !opts.unknown.length ? 0 : 1;
    return;
  }
  const dir = resolve(opts.target);
  try {
    if (opts.removeMode) printRemoval(dir, remove(dir), t);
    else printInstall(dir, install(dir, { lang: opts.lang }), t);
  } catch (error) {
    if (!(error instanceof KitError)) throw error;
    process.stderr.write(`❌ ${error.message}\n`);
    process.exitCode = 1;
  }
}

main();
