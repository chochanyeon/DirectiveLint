'use strict';

const { createHash } = require('node:crypto');
const { readFileSync, realpathSync } = require('node:fs');
const { dirname, join, relative, resolve } = require('node:path');

function readUtf8(file) {
  const bytes = readFileSync(file);
  const text = bytes.toString('utf8');
  if (!Buffer.from(text).equals(bytes)) throw new Error('Expected UTF-8: ' + file);
  return { bytes, text: text.replace(/^\uFEFF/, '') };
}

function checkFields(value, fields, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected an object for ' + label);
  for (const key of Object.keys(value)) {
    if (!fields.includes(key)) throw new Error('Unknown field ' + key + ' in ' + label);
  }
}

function selectLines(file, entry) {
  const { bytes, text } = readUtf8(file);
  const hasInclude = entry.include !== undefined;
  const hasExclude = entry.exclude !== undefined;
  if (hasInclude && hasExclude) throw new Error('Choose either include or exclude for ' + file);
  if (hasInclude || hasExclude || entry.sha256 !== undefined) {
    if (typeof entry.sha256 !== 'string' || !/^[a-f\d]{64}$/i.test(entry.sha256)) {
      throw new Error('Expected the SHA-256 of ' + file);
    }
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (entry.sha256.toLowerCase() !== digest) throw new Error('Source changed. Review the selection for ' + file);
  }

  const content = text.replace(/(?:\r\n|\n|\r)$/, '');
  if (!hasInclude && !hasExclude) return content;

  const lines = text ? content.split(/\r\n|\n|\r/) : [];
  const selection = hasInclude ? entry.include : entry.exclude;
  const invalidSelection = 'Choose line numbers or ranges from 1 to ' + lines.length + ' for ' + file;
  if (!Array.isArray(selection) || !selection.length) throw new Error(invalidSelection);

  const selected = new Set();
  for (const item of selection) {
    const range = typeof item === 'string' ? /^([1-9]\d*)-([1-9]\d*)$/.exec(item) : null;
    const start = range ? Number(range[1]) : item;
    const end = range ? Number(range[2]) : item;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start || end > lines.length) {
      throw new Error(invalidSelection);
    }
    for (let line = start; line <= end; line++) selected.add(line);
  }

  return lines.filter((_, index) => selected.has(index + 1) === hasInclude).join('\n');
}

function compose(args) {
  if (args.length !== 1) throw new Error('Usage: node directive-lint.cjs compose <manifest.json>');
  const manifest = resolve(args[0]);
  const directory = dirname(manifest);
  const config = JSON.parse(readUtf8(manifest).text);
  checkFields(config, ['workingDirectory', 'global', 'local'], 'manifest');
  if (typeof config.workingDirectory !== 'string' || !config.workingDirectory.trim()) {
    throw new Error('Set workingDirectory in the manifest.');
  }
  const expected = realpathSync(resolve(directory, config.workingDirectory));
  if (relative(expected, realpathSync(process.cwd()))) throw new Error('Run this manifest from ' + expected);

  const guidance = realpathSync(join(__dirname, 'agent-guidance.md'));
  // A composed prompt can be used outside the default installation directory.
  const memoryGuide = join(__dirname, 'memory-guide.md');
  const blocks = [selectLines(guidance, {}).replace('~/.local/share/directive-lint/memory-guide.md', () => memoryGuide)];
  const seen = [guidance];
  for (const layer of ['global', 'local']) {
    const entries = config[layer] === undefined ? [] : config[layer];
    if (!Array.isArray(entries)) throw new Error('Expected an array for ' + layer);
    for (const entry of entries) {
      checkFields(entry, ['file', 'include', 'exclude', 'sha256'], layer + ' entry');
      if (typeof entry.file !== 'string' || !entry.file.trim()) throw new Error('Set file for each ' + layer + ' entry');
      const file = realpathSync(resolve(directory, entry.file));
      if (seen.some(previous => !relative(previous, file))) throw new Error('The manifest already includes ' + file);
      seen.push(file);
      const block = selectLines(file, entry);
      if (block.trim()) blocks.push(block);
    }
  }

  process.stdout.write(blocks.join('\n\n') + '\n');
}

module.exports = { compose };
