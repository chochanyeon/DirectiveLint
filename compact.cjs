'use strict';

const { randomUUID } = require('node:crypto');
const { readFileSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } = require('node:fs');
const { lint } = require('./lint.cjs');

function readDocument(path) {
  const file = realpathSync(path);
  const bytes = readFileSync(file);
  const text = bytes.toString('utf8');
  if (!Buffer.from(text).equals(bytes)) throw new Error('Expected UTF-8: ' + file);
  return { file, bytes, text };
}

function standaloneRules(text) {
  const lines = text.replace(/^\uFEFF/, '').replace(/<!--[\s\S]*?(?:-->|$)/g, comment => {
    return comment.replace(/[^\r\n]/g, ' ');
  }).split(/\r?\n/);
  const rules = [];
  const headings = [];
  let fence;

  let start = 0;
  if (lines[0] === '---') {
    const end = lines.findIndex((line, index) => index > 0 && /^(?:---|\.\.\.)\s*$/.test(line));
    if (end < 0) return rules;
    start = end + 1;
  }

  for (let index = start; index < lines.length; index++) {
    const line = lines[index];
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
      continue;
    }
    if (marker) {
      fence = marker[1];
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      headings.length = heading[1].length - 1;
      headings.push(heading[2].trim());
      continue;
    }

    const bullet = line.match(/^[-+*] (\S.*)$/);
    if (!bullet || /\s$/.test(line) || /^\[[ xX]\]\s/.test(bullet[1])) continue;
    let next = index + 1;
    while (next < lines.length && !lines[next].trim()) next++;
    if (next < lines.length && !/^(?:[-+*] |#{1,6} |---+$)/.test(lines[next])) continue;
    rules.push({ line: index + 1, body: bullet[1], heading: headings.filter(Boolean).join(' / ') || '(top level)' });
  }
  return rules;
}

function applySelection(canonical, target, selected) {
  const bom = target.text.startsWith('\uFEFF') ? '\uFEFF' : '';
  const lines = target.text.slice(bom.length).split(/(?<=\n)/);
  const updated = bom + lines.filter((_, index) => !selected.has(index + 1)).join('');
  const temporary = target.file + '.' + randomUUID() + '.tmp';
  writeFileSync(temporary, updated, { flag: 'wx', mode: statSync(target.file).mode });
  try {
    if (!readFileSync(canonical.file).equals(canonical.bytes) || !readFileSync(target.file).equals(target.bytes)) {
      throw new Error('An input changed during compaction. Run the preview again.');
    }
    renameSync(temporary, target.file);
  } catch (error) {
    unlinkSync(temporary);
    throw error;
  }
  return target.bytes.length - Buffer.byteLength(updated);
}

function compact(args) {
  const [canonicalPath, targetPath, flag, ...lineArgs] = args;
  if (!canonicalPath || !targetPath || (flag !== undefined && (flag !== '--apply' || !lineArgs.length ||
      lineArgs.some(line => !/^[1-9]\d*$/.test(line) || !Number.isSafeInteger(Number(line)))))) {
    throw new Error('Usage: node directive-lint.cjs compact <canonical-file> <target-file> [--apply <target-line...>]');
  }

  const canonical = readDocument(canonicalPath);
  const target = readDocument(targetPath);
  if (canonical.file === target.file) throw new Error('Choose two different files.');
  const authoritative = new Map();
  for (const rule of standaloneRules(canonical.text)) {
    if (!authoritative.has(rule.body)) authoritative.set(rule.body, rule);
  }

  const conflicts = lint([canonical, target]).filter(finding => finding.kind === 'conflict');
  const conflictLocations = new Set(conflicts.flatMap(finding => {
    return [finding.location, finding.related].map(location => location.file + ':' + location.line);
  }));
  const candidates = new Map();
  for (const rule of standaloneRules(target.text)) {
    const source = authoritative.get(rule.body);
    if (!source) continue;
    const targetLabel = target.file + ':' + rule.line;
    const sourceLabel = canonical.file + ':' + source.line;
    const conflict = conflictLocations.has(targetLabel) || conflictLocations.has(sourceLabel);
    candidates.set(rule.line, { conflict, targetLabel, sourceLabel, rule, source });
  }

  if (flag !== '--apply') {
    for (const { conflict, targetLabel, sourceLabel, rule, source } of candidates.values()) {
      console.log(targetLabel + ' repeats ' + sourceLabel + (conflict ? ' [possible conflict]' : ''));
      console.log('  ' + source.heading + ' -> ' + rule.heading);
      console.log('  ' + rule.body);
    }
    console.log(candidates.size + ' exact duplicate candidates. Review whether the canonical rule applies to the target.');
    return;
  }

  const selected = new Set(lineArgs.map(Number));
  for (const line of selected) {
    const candidate = candidates.get(line);
    if (!candidate || candidate.conflict) {
      throw new Error('Target line ' + line + ' is unavailable for compaction. Review the current preview.');
    }
  }
  const saved = applySelection(canonical, target, selected);
  console.log('Removed ' + selected.size + ' duplicate rules from ' + target.file + '. Saved ' + saved + ' UTF-8 bytes.');
}

module.exports = { compact };
