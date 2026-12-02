"""Devin UserPromptSubmit command hook for explicitly marked task requests."""

import json
import sys
from pathlib import Path

import yaml


def main() -> int:
    sys.stderr.reconfigure(encoding="utf-8")
    event = json.load(sys.stdin.buffer)
    if event.get("hook_event_name") != "UserPromptSubmit":
        return 0
    prompt = event.get("prompt", "").lstrip()
    messages = yaml.safe_load((Path(__file__).parent / "rules" / "prompt.yaml").read_text(encoding="utf-8"))
    for marker, question in messages["markers"].items():
        if prompt.casefold().startswith(marker):
            from dpaa.analysis import analyze

            body = prompt[len(marker):].strip()
            if not body or analyze(body, "prompt", "prompt").level == "FAIL":
                print(question, file=sys.stderr)
                return 2
            break
    return 0


if __name__ == "__main__":
    sys.exit(main())
