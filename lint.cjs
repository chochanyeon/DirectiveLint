'use strict';

function lint(documents) {
  const findings = [];
  const seen = new Map();
  const actions = new Map();
  for (const { file, text } of documents) {
    let fence = '';
    const lines = text.replace(/<!--[\s\S]*?-->/g, comment => comment.replace(/[^\r\n]/g, ' ')).split(/\r?\n/);
    for (let index = 0; index < lines.length; index++) {
      const rawLine = lines[index];
      const location = { file, line: index + 1 };
      const marker = rawLine.trim().match(/^(`{3,}|~{3,})(.*)$/);
      if (marker && !fence) {
        fence = marker[1];
        continue;
      }
      if (fence) {
        if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = '';
        continue;
      }

      const bullet = rawLine.match(/^\s*(?:[-*+]|\d+[.)])\s+(\S.*)$/);
      if (!bullet && /^(?:\s{4}|\t)|^\s*(?:[#>|<]|$)/.test(rawLine)) continue;
      let text = (bullet?.[1] ?? rawLine).trim();
      if (bullet) {
        const indent = rawLine.search(/\S/);
        while (index + 1 < lines.length) {
          const next = lines[index + 1];
          const continuationIndent = next.search(/\S/);
          if (continuationIndent <= indent || continuationIndent > indent + 4 ||
              /^\s*(?:[-*+]\s|\d+[.)]\s|`{3}|~{3}|[#>|<])/.test(next)) break;
          text += ' ' + next.trim();
          index++;
        }
      }
      const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
      for (const sentence of sentences) {
        const normalized = sentence.replace(/[.!?]+$/, '').replace(/’/g, "'").replace(/\s+/g, ' ').toLowerCase();
        if (normalized.split(' ').length < 2) continue;
        if (seen.has(normalized)) {
          findings.push({ location, kind: 'duplicate', related: seen.get(normalized), sentence });
          continue;
        }
        seen.set(normalized, location);

        const negative = /^(?:never|do not|don't)\s+/.test(normalized);
        const action = normalized.replace(/^(?:always|never|do not|don't)\s+/, '');
        const previous = actions.get(action) ?? {};
        const opposite = negative ? previous.positive : previous.negative;
        if (opposite) {
          findings.push({ location, kind: 'conflict', related: opposite, sentence });
        }
        previous[negative ? 'negative' : 'positive'] ??= location;
        actions.set(action, previous);

        if (bullet) {
          const words = sentence.replace(/`[^`]+`/g, 'code').trim().split(/\s+/).length;
          if (words > 20) findings.push({ location, kind: 'long', words, sentence });
        }
      }
    }
  }
  return findings;
}

module.exports = { lint };
