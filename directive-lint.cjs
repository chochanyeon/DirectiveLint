'use strict';

const { spawnSync } = require('node:child_process');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const { homedir } = require('node:os');
const { isAbsolute, join, relative, resolve, sep } = require('node:path');
const { lint } = require('./lint.cjs');
const { compact } = require('./compact.cjs');
const { compose } = require('./compose.cjs');

const previewGuard = 'DIRECTIVE_LINT_CODEX_PREVIEW';
const codexNpmBinary = 'npm/node_modules/@openai/codex/node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe';
const codexExecutable = process.env.DIRECTIVE_LINT_CODEX ??
  (process.platform === 'win32' && process.env.APPDATA ? join(process.env.APPDATA, codexNpmBinary) : 'codex');

function ruleFiles(directory) {
  try {
    return readdirSync(directory).filter(name => name.endsWith('.md')).sort();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return [];
  }
}

function addDocument(documents, file, optional = true, alwaysOnOnly = false) {
  let text;
  try {
    text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  } catch (error) {
    if (!optional || error.code !== 'ENOENT') throw error;
    return;
  }
  if (alwaysOnOnly) {
    const frontmatter = text.match(/^---\s*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
    const trigger = frontmatter?.[1].match(/^trigger:\s*['"]?([\w-]+)/m)?.[1];
    if (trigger && trigger !== 'always_on') return;
    if (frontmatter) text = frontmatter[0].replace(/[^\r\n]/g, ' ') + text.slice(frontmatter[0].length);
  }
  documents.push({ file, text });
}

function addDevinRules(documents, directory) {
  addDocument(documents, join(directory, 'global_rules.md'));
  const rules = join(directory, 'rules');
  for (const name of ruleFiles(rules)) addDocument(documents, join(rules, name), true, true);
}

function inside(root, directory) {
  const difference = relative(root, directory);
  return difference !== '..' && !difference.startsWith('..' + sep) && !isAbsolute(difference);
}

function devinDocuments(cwd, projectDirectory) {
  if (!statSync(cwd).isDirectory()) throw new Error('Expected a directory: ' + cwd);
  const home = homedir();
  const config = process.platform === 'win32'
    ? join(process.env.APPDATA ?? join(home, 'AppData', 'Roaming'), 'devin')
    : join(process.env.XDG_CONFIG_HOME ?? join(home, '.config'), 'devin');
  const documents = [];
  for (const name of ['AGENTS.md', 'AGENT.md']) addDocument(documents, join(config, name));
  addDevinRules(documents, join(home, '.devin'));

  if (!projectDirectory) {
    const gitRoot = spawnSync('git', ['rev-parse', '--show-toplevel'], {
      cwd, encoding: 'utf8', timeout: 3000, windowsHide: true,
    });
    projectDirectory = gitRoot.status === 0 ? gitRoot.stdout.trim() : cwd;
  }
  const projectRoot = resolve(projectDirectory);
  const root = inside(projectRoot, cwd) ? projectRoot : cwd;
  const levels = [root];
  for (const name of relative(root, cwd).split(sep).filter(Boolean)) levels.push(join(levels.at(-1), name));
  for (const directory of levels) {
    for (const name of ['AGENTS.md', 'AGENT.md', 'AGENTS.local.md']) {
      addDocument(documents, join(directory, name));
    }
    addDevinRules(documents, join(directory, '.devin'));
  }
  return documents;
}

function loadCodexInstructions(cwd) {
  const preview = spawnSync(codexExecutable, ['debug', 'prompt-input'], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, [previewGuard]: '1' },
    timeout: 7000,
    maxBuffer: 4 * 1024 * 1024,
    windowsHide: true,
  });
  if (preview.status !== 0 || preview.error) {
    throw new Error('Could not run codex debug prompt-input.');
  }

  const messages = JSON.parse(preview.stdout);
  for (const message of messages) {
    if (message.role !== 'user') continue;
    for (const part of message.content ?? []) {
      if (typeof part.text !== 'string' || !part.text.startsWith('# AGENTS.md instructions for ')) continue;
      const start = part.text.indexOf('<INSTRUCTIONS>');
      const end = part.text.lastIndexOf('</INSTRUCTIONS>');
      if (start < 0 || end <= start) throw new Error('Codex changed the AGENTS.md preview format.');
      return part.text.slice(start + '<INSTRUCTIONS>'.length, end).replace(/^\r?\n/, '');
    }
  }
  return '';
}

function locationLabel({ file, line }, cwd) {
  if (file === null) return 'merged AGENTS.md:' + line;
  if (inside(cwd, file)) return relative(cwd, file) + ':' + line;
  return file + ':' + line;
}

function describe(finding, cwd) {
  if (finding.kind === 'long') return 'Long instruction (' + finding.words + ' words).';
  const message = finding.kind === 'duplicate' ? 'Duplicate of ' : 'Possible conflict with ';
  return message + locationLabel(finding.related, cwd) + '.';
}

function hookOutput(mode, findings) {
  if (!findings.length) return;
  if (mode === 'devin-hook') {
    console.error('DirectiveLint: ' + findings.length + ' duplicate or conflict findings. Run the CLI for details.');
    process.exitCode = 1;
    return;
  }
  const summary = findings.slice(0, 4).map(finding => {
    return 'L' + finding.location.line + ' ' + describe(finding, process.cwd());
  }).join(' ');
  const remaining = findings.length > 4 ? ' +' + (findings.length - 4) + ' more.' : '';
  console.log(JSON.stringify({ systemMessage: 'DirectiveLint: ' + summary + remaining }));
}

function main() {
  const [mode = 'devin', ...args] = process.argv.slice(2);
  const codexHook = mode === '--hook' || mode === 'codex-hook';
  const hook = codexHook || mode === 'devin-hook';
  if (codexHook && process.env[previewGuard] === '1') return;

  try {
    if (mode === 'compact') {
      compact(args);
      return;
    }
    if (mode === 'compose') {
      compose(args);
      return;
    }
    const event = hook ? JSON.parse(readFileSync(0, 'utf8')) : null;
    if (event && event.hook_event_name !== 'SessionStart') return;
    const cwd = resolve(event?.cwd ?? (hook ? process.env.DEVIN_PROJECT_DIR : undefined) ?? process.cwd());
    let documents;
    if (codexHook || mode === 'codex') {
      const text = loadCodexInstructions(cwd);
      documents = text ? [{ file: null, text }] : [];
    } else if ((mode === 'files' || mode === 'style') && args.length) {
      documents = [];
      for (const file of new Set(args.map(path => resolve(path)))) addDocument(documents, file, false);
    } else if (mode === 'devin' || mode === 'devin-hook') {
      documents = devinDocuments(args.length ? resolve(args[0]) : cwd, hook ? process.env.DEVIN_PROJECT_DIR : undefined);
    } else {
      throw new Error('Usage: node directive-lint.cjs compose <manifest.json> | devin [directory] | files <file...> | style <file...> | compact <canonical> <target> | codex');
    }

    let findings = lint(documents);
    if (mode === 'style') findings = findings.filter(finding => finding.kind === 'long');
    if (mode === 'devin-hook') findings = findings.filter(finding => finding.kind !== 'long');
    if (hook) {
      hookOutput(mode, findings);
      return;
    }
    for (const finding of findings) {
      console.log(locationLabel(finding.location, cwd) + ' ' + describe(finding, cwd) + ' ' + finding.sentence);
    }
    console.log(findings.length + ' findings across ' + documents.length + ' instruction inputs.');
    if (findings.length) process.exitCode = 1;
  } catch (error) {
    if (codexHook) {
      console.log(JSON.stringify({ systemMessage: 'DirectiveLint could not inspect the Codex instruction preview.' }));
    } else {
      console.error('DirectiveLint: ' + error.message);
      process.exitCode = hook ? 1 : 2;
    }
  }
}

main();
