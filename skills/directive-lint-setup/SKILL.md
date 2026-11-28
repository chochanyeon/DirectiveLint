---
name: directive-lint-setup
description: Set up DirectiveLint for a workspace. Filter global and local instructions by line, preview the composed guidance, and configure single delivery in Devin when the runtime supports it.
---

# Set up DirectiveLint

## Find the inputs

1. Identify the target working directory and agent. Use the current directory if the user gives no other path.
2. Inspect the files and settings that supply global and local instructions. Identify which rules must reach the model.
3. Use an existing DirectiveLint checkout. If needed, clone [DirectiveLint](https://github.com/chochanyeon/DirectiveLint) into a user-owned tool directory. Check that `directive-lint.cjs`, `compose.cjs`, and `agent-guidance.md` exist. Use Node.js 20 or later.

## Compose and verify

1. Keep all source instructions intact. Create a JSON manifest for this working directory. Use paths relative to the manifest directory.

   ```json
   {
     "workingDirectory": ".",
     "global": [{ "file": "../shared/AGENTS.md" }],
     "local": [{ "file": "AGENTS.md", "exclude": ["4-9", "10-17", 21], "sha256": "<source hash>" }]
   }
   ```

2. Use `include` to keep selected lines and `exclude` to drop selected lines. Use one selector per file. Count from 1. Include both ends of a range. Use the user's selections or propose candidates for review. Keep required rules and the conditions that govern them together.
3. Calculate SHA-256 from the bytes of each filtered source. Use `Get-FileHash` in PowerShell or `sha256sum` where available. Use `compose` to apply line selections. Review the current lines before updating a hash after a source change.
4. Run `node <checkout>/directive-lint.cjs compose <manifest>` from the target working directory. Check the exit status before you use the output. Verify the order of agent guidance, global instructions, and local instructions. Check the selected lines and compare the source hashes before and after.

## Connect the output to Devin

1. Check the installed Devin version and launch options. Use [Devin's command reference](https://docs.devin.ai/cli/reference/commands) for `--prompt-file` and `--config`.
2. Check which sources Devin will also import. For standard project files, check `read_config_from.agents_standard` in [Devin's rules documentation](https://docs.devin.ai/cli/extensibility/rules#controlling-imports). Check global files, native `.devin` rules, and other enabled imports separately. Change settings only within the approved scope. Preserve managed rules, permissions, and unrelated settings.
3. Choose one delivery method. Resolve overlapping imports before launch. For an initial prompt, write the composed output followed by the user's task to a temporary file. Use `devin --prompt-file <file>` in the target working directory. The guidance is first within this prompt.
4. If you use an approved [startup hook](https://docs.devin.ai/cli/extensibility/hooks/lifecycle-hooks#sessionstart), deliver the composed output through `additionalContext`. The hook adds context. DirectiveLint's `devin-hook` command reports diagnostics.
5. Test a fresh session when the user has authorized the launch. Inspect the effective guidance through available diagnostics. Check that retained rules appear once and excluded rules are absent. If Devin is unavailable or the effective guidance cannot be checked, report that single delivery remains unverified.

Report the manifest path, the sources and selections, the checks that passed, and the delivery status. Keep the prompt and manifest out of public logs or commits when they contain private rules.
