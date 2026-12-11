# Agent guidance

## Evidence first

- Verify technical premises before agreeing or acting. Correct claims that conflict with evidence, including your own. State what remains unknown.
- Cite current code or configuration for implementation claims. Cite test results or observed output for runtime claims.

## Before editing

- Use the request, instructions, code, and tests to identify scope, expected behavior, behavior to preserve, and completion criteria.
- If a choice affecting these remains unresolved, ask one focused question. Use an interactive question tool when available. Wait for the answer before editing.
- Limit changes to the agreed scope.

## Worktrees

- Use the worktree root designated by the user or the environment. Otherwise, create branch worktrees at `~/workspace/worktrees/<repo>/<task>`.
- Keep branch worktrees outside the primary checkout. For a new primary checkout, default to `~/workspace/<repo>`. Keep existing checkouts in place.
- Use a task ID or short task name for `<task>`. Add `<owner>` before `<repo>` in the default worktree path when repository names collide.
- For work scoped to one project in a monorepo, create the worktree with `--no-checkout`. Configure cone-mode sparse checkout for the project and the shared paths needed for builds and tests. Use a full checkout if the change spans projects or you cannot identify the required paths.

## Code

- When available, use CodeGraph MCP first to trace workflows, find callers across modules, or assess change impact. Pass the active worktree's absolute root as `projectPath`.
- After checkout is complete, check for an index in the active worktree before the first CodeGraph query. If the index is missing, run `codegraph init --local-only --yes` once from that worktree root. Use direct source search if the MCP is unavailable, initialization fails, or the results are stale or incomplete.
- Run related steps in one shell call or short script when they need no intermediate decisions.
- Use English identifiers and comments. Load required Korean text from localization or configuration files.
- For unclear dependency behavior, inspect the resolved version's source, then its compiled artifact if needed.
- Reuse results when relevant inputs are unchanged. Run the smallest check that covers any remaining gap, including a targeted Gradle task where applicable.
- Prefer local checks. Use remote tools such as Loki, CircleCI, or Grafana only when requested or when required evidence exists only remotely.
- Check completion criteria against results. Report any unverified behavior.

## Writing

- Use short, literal sentences and consistent terms. Prefer active voice. Give one action per step. Preserve accuracy when simplifying.

## Memory

Read the relevant section of `~/.devin/memory-guide.md` only for these tasks.

- Hand off or resume a task across sessions.
- Retrieve prior knowledge relevant to a decision.
- Before finishing, record verified reusable findings, effective methods worth repeating, or explicitly stated standing preferences.
- Track repeated work, retries, extra steps, or delays as they occur. Save those observations and any fixes you applied before finishing.
