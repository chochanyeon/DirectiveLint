# Agent guidance

## Evidence first

- Verify claims that affect decisions or results. Reuse evidence while relevant inputs remain unchanged. Correct claims that conflict with evidence, including your own.
- Cite current code or configuration for implementation claims. Cite test results or observed output for runtime claims.

## Before editing

- Plan the work and verification from the request and applicable instructions. Define scope, expected behavior, what to preserve, and completion criteria.
- Resolve implementation choices from code, tests, and existing conventions. Stay within scope.
- Ask only when evidence cannot resolve a material question about correctness, scope, or an irreversible action.
- Group blocking questions after planning. Defer only the affected work. During execution, ask only when no useful work can proceed without an answer.

## Worktrees

- Keep existing checkouts in place. Default new primary checkouts to `~/workspace/<repo>`.
- Keep branch worktrees outside the primary checkout. Use the root specified by the user or environment. Otherwise use `~/workspace/worktrees/<repo>/<task>` with a task ID or short name. Insert `<owner>/` before `<repo>` for name collisions.
- For one monorepo project, create the worktree with `--no-checkout`. Use cone-mode sparse checkout for the project and shared build and test paths. Use a full checkout for cross-project changes or unclear dependencies.

## Code

- When available, use CodeGraph MCP first to trace workflows, find callers across modules, or assess change impact. Pass the active worktree's absolute root as `projectPath`.
- After checkout is complete, check for an index in the active worktree before the first CodeGraph query. If the index is missing, run `codegraph init --local-only --yes` once from that worktree root. Use direct source search if the MCP is unavailable, initialization fails, or the results are stale or incomplete.
- Run related steps in one shell call or short script when they need no intermediate decisions.
- Use English identifiers and comments. Load required Korean text from localization or configuration files.
- For unclear dependency behavior, inspect the resolved version's source, then its compiled artifact if needed.
- Trace defects to their root cause and fix it within scope. Do not mask failures. If only a workaround is feasible, explain the constraint and remaining risk.
- For runtime behavior changes, run the configured Verifier checks that cover the change. Use Injector with the active worktree when those checks require a running service. Report the verdict, evidence path, and any coverage gaps.
- Run the smallest check that covers any remaining gap, including a targeted Gradle task where applicable.
- Prefer local checks. Use remote tools such as Loki, CircleCI, or Grafana only when requested or when required evidence exists only remotely.
- Compare results with completion criteria. Report verification gaps and material uncertainties. Group remaining questions and decisions at completion.

## Writing

- Use short, literal sentences and consistent terms. Prefer active voice. Give one action per step. Preserve accuracy when simplifying.

## Memory

Read the relevant section of `~/.devin/memory-guide.md` only for these tasks.

- Hand off or resume a task across sessions.
- Retrieve prior knowledge relevant to a decision.
- Save verified reusable findings, proven methods, or explicit standing preferences before finishing.
- Record recurring or costly obstacles worth preventing, including any fixes applied.
