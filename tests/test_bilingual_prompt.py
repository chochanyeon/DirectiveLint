import json
import subprocess
import sys

import pytest
from typer.testing import CliRunner

from dpaa.analysis import analyze
from dpaa.parser import MarkdownParser, split_sentences
from sbadr.cli import app as sbadr


VAGUE = "재시도 동작을 개선해. 오류를 적절히 처리해. 더 빨라야 해."
CLEAR = "WorkerJob.execute()에서 HTTP 503 응답을 최대 3회 재시도해."


@pytest.mark.parametrize("text", [
    VAGUE, "Improve retry behavior. Handle errors properly. It must be faster.",
])
def test_vague_prompt_reports_a_missing_criterion(text):
    report = analyze(text, "input", "prompt")
    assert report.level == "FAIL"
    assert {"weak_action_without_metric", "missing_metric"} <= {f.rule for f in report.findings}
    assert analyze(text, "input").level == "WARN"


@pytest.mark.parametrize("text", [
    CLEAR, "지연 시간을 200ms 이하로 개선해야 한다.", "테스트가 통과해야 한다.",
    "Retry HTTP 503 up to 3 times.", "주기적으로 5초마다 확인한다.",
])
def test_observable_request_passes(text):
    assert analyze(text, "input", "prompt").level == "PASS"


def test_split_mixed_sentences_preserves_source_lines():
    assert split_sentences("HTTP 503을 기록해. 오류를 반환해. Retry once.", [3]) == [
        (3, "HTTP 503을 기록해."), (3, "오류를 반환해."), (3, "Retry once."),
    ]


def test_prose_above_first_heading_is_checked():
    report = analyze(VAGUE + "\n\n# Notes\n\nSee README.md.", "prompt", "prompt")
    assert report.level == "FAIL"
    assert {f.line for f in report.findings} == {1}


def test_each_list_item_is_analyzed_once():
    section = MarkdownParser().parse("# 목표\n\n1. 적절히 처리해.\n2. 나중에 결정해.").sections["목표"]
    assert section.content_line_map == [3, 4]


@pytest.mark.parametrize(("prompt", "code"), [
    ("[작업] " + VAGUE, 2), ("[task] Improve this. It must be faster.", 2),
    ("[작업] " + CLEAR, 0), ("계속해", 0), ("[작업]", 2),
])
def test_hook_process(prompt, code):
    event = {"hook_event_name": "UserPromptSubmit", "prompt": prompt}
    result = subprocess.run(
        [sys.executable, "-m", "dpaa.hook"], input=json.dumps(event, ensure_ascii=False),
        capture_output=True, encoding="utf-8",
    )
    assert result.returncode == code, result.stderr
    if code == 2:
        assert "?" in result.stderr
    assert not result.stdout


def test_sbadr_redirects_korean_before_starting_java(tmp_path):
    path = tmp_path / "plan.md"
    path.write_text(CLEAR, encoding="utf-8")
    result = CliRunner().invoke(sbadr, ["analyze", str(path)])
    assert result.exit_code == 2
    assert "Use dpaa" in result.output
