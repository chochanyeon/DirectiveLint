# Memory guide

## Task handoff

- For work spanning sessions, maintain `~/.devin/task-memory/<owner>/<repo>/<task-id>/index.md`.
- Prefer the user's task ID, then the issue ID. Otherwise use `YYYY-MM-DD-short-task-name`. Add a numeric suffix for collisions with other tasks.
- Keep status, branch, worktree, blockers, and next action in the index. Give each topic file a descriptive relative link.
- Keep scope, completion criteria, decision rationale, verification commands, results, and evidence links in topic files.
- Use YAML frontmatter in each file. Include `task_id` (task directory name), `scope` (owner/repo), `kind` (index or topic type), `title`, `summary`, and `updated` (YYYY-MM-DD).
- Use searchable module, symbol, or domain names in titles and summaries. Summarize the goal in the index.
- Update affected files and the index when plans change and before handoff. Share the index path.
- Resume from the index. Without an ID, search this repository's index titles and summaries. Ask if several match.
- Follow only relevant links. Check the worktree and diff before reusing results. If the index is missing, check and link the legacy `<task-id>.md`.

## Knowledge notes

Before the final response, create one new `<timestamp>-<topic>.md` per applicable kind and scope.

- For `domain` notes, save reusable findings verified during the task. Cite the relevant code, configuration, or test.
- For `preference` notes, save only preferences the user explicitly set for future work. Cite the message.
- For `improvement` notes, track repetitive work, retries, extra steps, and delays as they occur. Record evidence and impact. Group repeats and count them when known. List any proposed fix separately.
- For `practice` notes, save a method when you can name a future task where it would help. Record when to use it, the key step or command, and the observed result. Link to evidence. Record measured savings when available.

Store repository notes in `~/.devin/knowledge/repos/<owner>/<repo>/` and cross-project preferences in `~/.devin/knowledge/personal/`. Leave existing notes intact. Omit secrets and sensitive personal data. Use searchable names in filenames and frontmatter.

```markdown
---
kind: "<domain, preference, improvement, or practice>"
scope: "<owner/repo or personal>"
date: "YYYY-MM-DD"
summary: "<one-sentence summary>"
topics: ["<module, symbol, or domain term>"]
sources: ["<source reference>"]
---

- <One item per bullet>
```

- When relevant, search filenames, topics, and summaries within the matching scope. Open only matching notes and verify technical findings before use.
- For older notes, search filenames and sources. If needed, also check the matching scope under `~/.devin/knowledge-poc/`.
- Filter by `kind: improvement` and group by topic. Use recurrence and observed impact to prioritize them.
