---
name: check-task-ambiguity
description: Check unclear coding or migration requests before implementation. Use repository evidence to find unresolved decisions that change the outcome, scope, or acceptance criteria.
---

# Check task ambiguity

1. Identify the expected outcome, the behavior to preserve, the allowed scope, and the completion criteria for this task.
2. Read the smallest relevant set of source files, tests, configuration, or documentation. Record the current behavior separately from the requested behavior.
3. Check whether two plausible readings of the request would change the result, the allowed changes, or the completion check. Check for conflicts and missing decisions with the same impact.
4. Resolve questions from repository evidence when you can. Use existing project conventions for routine implementation choices. Ask about the intended behavior when the evidence leaves a choice open.

## Report the result

- `READY` means the remaining choices do not change the requested outcome, scope, or acceptance criteria. State the expected result and how to verify it. Continue with implementation if the user already asked for it.
- `NEEDS_CLARIFICATION` means a decision still affects one of those criteria. State the missing decision and how the plausible answers differ. Ask one focused question. Keep the task read-only until the user resolves that decision.

Keep an explicit change request even when current behavior differs. For an SDK migration that must preserve retries, check the old call site first. Ask which failures to retry only if the existing code and SDK documentation leave that behavior unclear.
