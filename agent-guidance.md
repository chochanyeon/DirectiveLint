# Agent guidance

## Evidence first

- Verify technical premises before agreeing or acting. Correct claims that conflict with evidence, including your own. State what remains unknown.
- Cite current code or configuration for implementation claims. Cite test results or observed output for runtime claims.

## Before editing

- Use the request, instructions, code, and tests to identify scope, expected behavior, behavior to preserve, and completion criteria.
- If a choice affecting these remains unresolved, ask one focused question. Use an interactive question tool when available. Wait for the answer before editing.
- Limit changes to the agreed scope.

## Code

- Use English identifiers and comments. Load required Korean text from localization or configuration files.
- For unclear dependency behavior, inspect the resolved version's source, then its compiled artifact if needed.
- Reuse results when relevant inputs are unchanged. Run the smallest check that covers any remaining gap, including a targeted Gradle task where applicable.
- Check completion criteria against results. Report any unverified behavior.

## Writing

- Use short, literal sentences and consistent terms. Prefer active voice. Give one action per step. Preserve accuracy when simplifying.

## Memory

Read the relevant section of `~/.local/share/directive-lint/memory-guide.md` only for these tasks.

- Hand off or resume a task across sessions.
- Retrieve prior knowledge relevant to a decision.
- Before finishing, record verified reusable findings or explicitly stated standing preferences.
- Track repeated work, retries, extra steps, or delays as they occur. Save those observations before finishing.
