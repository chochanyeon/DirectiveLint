# Memory guide

## Task handoff

- For work spanning sessions, maintain `~/.devin/task-memory/<owner>/<repo>/<task-id>/index.md`.
- Prefer the user's task ID, then the issue ID. Otherwise use `YYYY-MM-DD-short-task-name`. Add a numeric suffix for collisions with other tasks.
- Keep status, branch, worktree, blockers, and next action in the index. Give each topic file a descriptive relative link.
- Keep scope, completion criteria, decision rationale, verification commands, results, and evidence links in topic files.
- Split a topic file when its sections become useful independently. Link each resulting file from the task index.
- Use YAML frontmatter in each file. Include `task_id` (task directory name), `scope` (owner/repo), `kind` (index or topic type), `title`, `summary`, and `updated` (YYYY-MM-DD).
- Use searchable module, symbol, or domain names in titles and summaries. Summarize the goal in the index.
- Update the index and affected notes at major milestones, when the plan changes substantially, or before handoff. Share the index path at handoff.
- Resume from the index. Without an ID, search this repository's index titles and summaries for the requested task. Use the branch and worktree to distinguish matches. Ask only if ambiguity still blocks the work.
- Follow only relevant links. Check the worktree and diff before reusing results. If the index is missing, check and link the legacy `<task-id>.md`.

## Knowledge notes

Store repository notes in `~/.devin/knowledge/repos/<owner>/<repo>/` and cross-project preferences in `~/.devin/knowledge/personal/`. Omit secrets and sensitive personal data.

### Save findings

Before finishing, save new reusable findings in `<timestamp>-<topic>.md`. Group related findings of the same kind and scope. Use searchable names in filenames and frontmatter. Reuse the link to a note you read when it already captures the finding.

- For `domain` notes, save reusable findings verified during the task. Put business terms in `topics`. Cite the relevant contract, code, configuration, or test in `sources`. Pin code evidence to the verified commit when possible.
  - When a rule has a code anchor, add its repository-relative file path and qualified symbol to `code_refs`.
- For `preference` notes, save only preferences the user explicitly set for future work. Cite the message.
- For `improvement` notes, record recurring or costly obstacles worth preventing, even if the remedy is unknown. Describe the evidence and impact. Group repeats and count them when known.
  - If you applied a fix for an issue in a note you read, add a dated update to that item. Preserve earlier evidence and update the summary with the current status.
  - Mark each fix as `proposed` or `applied`. For an applied fix, link to the change. Record the observed result and any supported before-and-after comparison. Mark the effect as unverified if you could not check it.
  - Keep the issue open until evidence shows the problem is resolved.
- For `practice` notes, save a method when you can name a future task where it would help. Record when to use it, the key step or command, and the observed result. Link to evidence. Record measured savings when available.

```markdown
---
kind: "<domain, preference, improvement, or practice>"
scope: "<owner/repo or personal>"
date: "YYYY-MM-DD"
summary: "<one-sentence summary>"
topics: ["<module, symbol, or domain term>"]
sources: ["<source reference>"]
code_refs: # Optional for domain notes
  - path: "<repository-relative source path>"
    symbol: "<Class.method>"
---

- <One item per bullet>
```

### Retrieve knowledge

- Search filenames, topics, and summaries within the matching scope. Open only matching notes.
- Check technical claims against current evidence before use. Reuse evidence already verified for the same inputs.
- If evidence contradicts a note, check the branch, version, and environment. Correct the affected claim or mark it outdated for that scope. Cite the evidence and preserve valid historical context.
- To go from a domain note to code, query CodeGraph with its path and symbol in the active worktree. To go from code to a note, search `code_refs` in the matching repository's notes.
- For older notes, search filenames and sources. If needed, also check the matching scope under `~/.devin/knowledge-poc/`.
- When reviewing improvements, filter by `kind: improvement` and group by topic. Use recurrence and observed impact to prioritize open issues.
