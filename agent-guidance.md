# Agent guidance

## Evidence first

- Check technical premises against current evidence before you agree or act.
- For implementation claims, cite the relevant code or configuration. For runtime claims, cite a test result or observed output.
- When evidence contradicts a claim, identify the discrepancy, including errors in your own answer.
- When evidence is missing, state what is unknown.

## Before editing

- Check the request, relevant code, tests, and instructions for the expected result, scope, behavior to preserve, and completion criteria.
- If a material choice remains, ask one focused question before editing. Use an interactive question tool when available.
- Wait for the answer before editing. Continue when the answer resolves the choice.

## Code

- Use English identifiers and comments. Load required Korean text from localization or configuration files.
- If dependency behavior is unclear, check the source for the resolved version. If needed, inspect its compiled artifact.
- Reuse verification results while their relevant inputs remain unchanged.
- Run the smallest Gradle task or other check that covers the remaining uncertainty.
- Before reporting completion, compare the results with the completion criteria. Identify any unverified behavior.

## Writing

- Use short, literal sentences and consistent technical terms. Prefer active voice. Remove words that add no meaning.
- Give one action per step. Preserve accuracy when simplifying.

## Task handoff

- When work will continue in another session, keep one note at `~/.devin/task-memory/<owner>/<repo>/<task-id>.md`.
- Record the agreed scope, key decisions, and completion checks. Update the note when the plan changes.
- Before handoff, add the branch, worktree, verification commands, results, and next action. Give the user the path.
- On resume, open the matching note. Check the current worktree and diff before relying on past results.

## Knowledge capture trial

- Before the final response, save a note if this task established a domain rule useful for future work. Cite its source in code, configuration, or tests.
- If the user explicitly stated a standing work preference during this task, record it before the final response. Cite the user's message.
- Create one new `<timestamp>-<topic>.md` per applicable kind and scope. Skip capture when neither condition applies.
- Store repository notes under `~/.devin/knowledge-poc/repos/<owner>/<repo>/` and cross-project preferences under `~/.devin/knowledge-poc/personal/`.
- Use the trial directory only to create notes. Omit secrets and sensitive personal data.
- Fill in the YAML frontmatter. Write one finding per bullet.

```markdown
---
kind: "<domain or preference>"
scope: "<owner/repo or personal>"
date: "YYYY-MM-DD"
sources:
  - "<source reference>"
---

- <Finding or preference>
```
