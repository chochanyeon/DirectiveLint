# DirectiveLint

Reduce repeated instructions in the files that coding agents load. Keep one copy of each shared rule in the file that governs its scope. Review opposing rules before you simplify their wording.

Use the [agent guidance draft](agent-guidance.md) for shared rules on evidence and writing. Replace overlapping rules with the reviewed wording in the file that governs their scope. Keep the draft outside the instructions that the agent loads until you select the rules to adopt.

## Download and run on macOS

Install Git and Node.js 20 or later. Open Terminal in the project you want to check. Paste this block to download DirectiveLint and run it from that project.

```sh
(
  set -e
  directive_lint_dir="$HOME/.local/share/directive-lint"
  if [ ! -d "$directive_lint_dir/.git" ]; then
    mkdir -p "$(dirname "$directive_lint_dir")"
    git clone --depth 1 https://github.com/chochanyeon/DirectiveLint.git "$directive_lint_dir"
  fi

  if [ -f ./directives.json ]; then
    node "$directive_lint_dir/directive-lint.cjs" compose ./directives.json
  else
    node "$directive_lint_dir/directive-lint.cjs" devin
  fi
)
```

The command prints the composed guidance when `directives.json` exists. Otherwise, it checks the Devin instruction files for the current project. To set line ranges, [create a manifest](#compose-guidance-for-a-working-directory).

## Check a task or plan for ambiguity

From the DirectiveLint checkout, install the Python tools in a virtual environment (Python 3.10 or later). On macOS or Linux:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install .
.venv/bin/dpaa tests/fixtures/good_plan.md
.venv/bin/dpaa --profile prompt path/to/request.md
```

On Windows use `.venv\Scripts\python.exe` and `.venv\Scripts\dpaa.exe`. Add `--output report.json` for rule names, source lines and suggestions. DPAA returns 1 for a FAIL verdict. PASS and WARN return 0.

DPAA checks Korean, English and mixed text locally. Korean rules cover vague actions, deadlines, unresolved placeholders and acceptance criteria. They recognize units such as `회`, `초` and `ms` and observable results such as a passing test or an HTTP response. The checks use sentence boundaries and word patterns. A PASS means that the configured rules allowed the text. Business decisions may still need clarification.

### Check a marked request before Devin starts a turn

Add the following event to the project's `.devin/hooks.v1.json`. Replace the executable path with the absolute path to your installation. Use `dpaa-hook.exe` on Windows.

```json
{
  "UserPromptSubmit": [
    {
      "hooks": [
        {
          "type": "command",
          "command": "\"/absolute/path/to/directive-lint/.venv/bin/dpaa-hook\"",
          "timeout": 10
        }
      ]
    }
  ]
}
```

Begin a new request with `[작업]` or `[task]` to check it. The hook allows ordinary conversation and follow-ups. For a marked request it blocks an empty body or a DPAA prompt-profile FAIL, prints a clarification question and exits with code 2. The prompt profile fails when a weak action and an acceptance criterion without a measure occur together, or when the plan exceeds the configured failure threshold. An unresolved placeholder together with a missing measure also fails. Warnings allow submission. These rules need neither Java nor an LLM. Devin disables hooks in Restricted Mode. [Devin Local hooks](https://docs.devin.ai/desktop/devin-local/customizations#hooks)

### Check English syntax with CoreNLP

Build and start the optional CoreNLP service from the checkout. These commands bind it to localhost. Docker downloads the Java libraries and English model during the build.

```sh
docker build -t directivelint-corenlp:4.6.0 corenlp
docker run --rm -d --name directivelint-corenlp -p 127.0.0.1:9000:9000 directivelint-corenlp:4.6.0
# Wait for the service to become ready before running the analysis.
curl --retry 30 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:9000/ready
.venv/bin/sbadr analyze tests/fixtures/good_plan.md --no-start-server
docker stop directivelint-corenlp
```

SBADR reports PASS (0), WARN (1) or FAIL (2). For a locally unpacked Stanford distribution, set `CORENLP_HOME` to the directory containing the jars and run `sbadr analyze plan.md`. For Korean or mixed text, use `dpaa`. Stanford's official 4.6.0 release provides the English model used by SBADR. [Stanford downloads and supported models](https://stanfordnlp.github.io/CoreNLP/download.html)

DPAA and the SBADR client were imported from [harness at 5463cc4](https://github.com/chochanyeon/harness/tree/5463cc42da0afee7b1d15d462b2720b40011aea0/target/.pi). DirectiveLint's analyzer and ruleset start at version 0.2.0. To run the Python regression suite, use `uv run --extra dev python -m pytest -q`.

## Set up with an agent

Give the agent the [DirectiveLint setup skill](skills/directive-lint-setup/SKILL.md). For Devin Desktop or CLI on macOS, run the download block first. Then paste these commands from the target project.

```sh
mkdir -p .devin/skills/directive-lint-setup
cp -n "$HOME/.local/share/directive-lint/skills/directive-lint-setup/SKILL.md" \
  .devin/skills/directive-lint-setup/SKILL.md
```

Invoke `/directive-lint-setup` in Devin. Ask it to set up global guidance for Desktop or compose guidance from selected lines.

For Java library updates, framework migrations, or company SDK upgrades, copy the [Java upgrade skill](skills/java-dependency-upgrade/SKILL.md) folder to `.devin/skills/`. Invoke `/java-dependency-upgrade` with the dependency and target version.

For locally reproducible Spring Boot regression tests, copy the entire [Spring regression tests skill](skills/spring-regression-tests/SKILL.md) folder to `.devin/skills/`. Invoke `/spring-regression-tests` with a specific behavior or name the project for a full regression baseline.

For unclear coding requests, copy the [task ambiguity skill](skills/check-task-ambiguity/SKILL.md) folder to `.devin/skills/`. Invoke `/check-task-ambiguity` before implementation. It uses repository evidence to check whether an open decision affects the outcome, scope, or acceptance criteria.

## Use global guidance in Devin Desktop

Install the common guidance as a global rule. On macOS, run the download block first. Then paste this block.

```sh
(
  set -eC
  directive_lint_source="$HOME/.local/share/directive-lint/agent-guidance.md"
  directive_lint_memory_source="$HOME/.local/share/directive-lint/memory-guide.md"
  directive_lint_memory="$HOME/.devin/memory-guide.md"
  directive_lint_rule="$HOME/.devin/rules/directive-lint.md"
  test -r "$directive_lint_source"
  test -r "$directive_lint_memory_source"
  mkdir -p "$(dirname "$directive_lint_rule")"
  if [ ! -e "$directive_lint_memory" ]; then
    cat "$directive_lint_memory_source" > "$directive_lint_memory"
  fi
  if [ ! -e "$directive_lint_rule" ]; then
    {
      printf '%s\n' '---' 'trigger: always_on' '---' ''
      cat "$directive_lint_source"
    } > "$directive_lint_rule"
  fi
)
```

The global rule points to the [memory guide](memory-guide.md) installed at `~/.devin/memory-guide.md`. The command preserves an existing guide and global rule. To upgrade, review the installed guide and merge the current Memory section into the installed rule.

Merge this setting into `.devin/config.local.json` in the target project. Keep the other settings in the file.

```json
{
  "read_config_from": {
    "agents_standard": false
  }
}
```

This turns off automatic imports for standard project instruction files such as `AGENTS.md` and `AGENTS.local.md`. Check native `.devin/rules/` separately. Keep any required project instructions available. Open a new Devin Local session and check **Agents → Customize → Rules**. [Desktop rules](https://docs.devin.ai/desktop/devin-local/customizations) · [Import settings](https://docs.devin.ai/cli/extensibility/rules#controlling-imports)

## Compose guidance for a working directory

Use Node.js 20 or later. Save a JSON manifest with the files to include. Resolve all paths from the manifest's directory. Run the command from the declared working directory.

```json
{
  "workingDirectory": ".",
  "global": [{ "file": "../shared/AGENTS.md" }],
  "local": [
    {
      "file": "AGENTS.md",
      "exclude": ["4-9", "10-17", 21],
      "sha256": "<sha256-of-AGENTS.md>"
    }
  ]
}
```

Use `exclude` to drop lines or `include` to keep only those lines. Mix line numbers such as `21` with ranges such as `"4-9"`. A range includes both ends. Line numbers start at 1 and appear in source order. Set `sha256` for each filtered file. On PowerShell use `(Get-FileHash ./AGENTS.md -Algorithm SHA256).Hash`. Review the line selection if the source file changes.

```sh
node /path/to/directive-lint/directive-lint.cjs compose ./directives.json
```

The command writes the composed text to stdout in this order: agent guidance, global guidance, local guidance. Install the guide at `~/.devin/memory-guide.md` on the machine that uses the prompt. The source files stay intact. Keep required instructions in the composed text. Configure the agent to load the composed guidance once. A Devin startup hook adds context alongside any guidance Devin loads itself.

## Remove repeated instructions

Use Node.js 20 or later. Choose two files that the agent loads together. Put the file that will keep the rule first. For example, keep a rule that applies to every project in the Devin user `AGENTS.md`.

```sh
node /path/to/directive-lint/directive-lint.cjs compact /path/to/user/AGENTS.md ./AGENTS.md
node /path/to/directive-lint/directive-lint.cjs compact /path/to/user/AGENTS.md ./AGENTS.md --apply 12 19
```

The first command lists exact matches for standalone bullets. Review the section and scope of each match. The second command removes only the selected lines from the target file. Check the preview again after you edit either file. Use a new agent session to load the shorter guidance.

The command preserves both copies when it detects a direct conflict involving a candidate. Resolve that conflict in the source files. The savings report measures the UTF-8 bytes removed.

## Review the remaining rules

Run the check from the repository, or pass its path. Review conflict findings and decide which rule applies in each case.

```sh
node /path/to/directive-lint/directive-lint.cjs devin
node /path/to/directive-lint/directive-lint.cjs devin /path/to/repo
node /path/to/directive-lint/directive-lint.cjs files /path/to/global/AGENTS.md ./AGENTS.md
node /path/to/directive-lint/directive-lint.cjs codex
```

Devin mode reads user and project `AGENTS.md`, `AGENT.md`, project `AGENTS.local.md`, and native `.devin` rules. It scans from the Git root to the requested directory. Run it for the directory whose rules you want to audit. Use `files` to include imported instructions or check a specific set of files. The Devin audit does not resolve agent-selected rules, configuration switches, or the final model prompt.

Codex mode uses the local CLI instruction preview. It reports lines in the merged `AGENTS.md` block. If your Codex executable uses a nonstandard location, set `DIRECTIVE_LINT_CODEX` to its native executable path.

Audit exit status 0 means the check found no issues. Status 1 means the check found issues. Status 2 means the check failed. Use these statuses for a CI check on instruction changes.

## Review the writing style

Apply George Orwell's six writing rules and the ASD-STE100 style after the rule set is consistent. Run the style check to find Markdown list instructions that exceed 20 words. Review the other writing and evidence rules in context.

```sh
node /path/to/directive-lint/directive-lint.cjs style ./AGENTS.md
```

## Add a Devin startup check

Add this group to the existing user `hooks` object, or use this object as a project `.devin/hooks.v1.json` file. Replace the path with the location of the script on the machine that runs Devin.

```json
{
  "SessionStart": [
    {
      "hooks": [
        {
          "type": "command",
          "command": "node /path/to/directive-lint/directive-lint.cjs devin-hook",
          "timeout": 10
        }
      ]
    }
  ]
}
```

The hook reports duplicate and conflict counts through Devin's hook diagnostics. Run `compact` to remove duplicates from the files that Devin loads. For Devin Cloud, install the script and Node.js in the session VM or include them in the repository environment.

[Devin rules](https://docs.devin.ai/cli/extensibility/rules) · [Devin hooks](https://docs.devin.ai/cli/extensibility/hooks/overview) · [George Orwell's writing rules](https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/) · [ASD-STE100](https://asd-ste100.org/STE_faq.html)
