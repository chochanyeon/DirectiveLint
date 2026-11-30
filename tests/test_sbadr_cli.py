from pathlib import Path

from sbadr.client import DepEdge, ParsedSentence, Token
from sbadr.filters import analytical_filter


ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "sbadr" / "cli.py"


def test_sbadr_cli_module_invokes_typer_app():
    src = CLI.read_text(encoding="utf-8")
    assert 'if __name__ == "__main__"' in src
    assert "app()" in src


def test_state_constant_is_not_a_participle():
    tokens = [Token(1, "state", "NN"), Token(2, "RUNNING", "VBG")]
    parsed = ParsedSentence(0, "state RUNNING", tokens, [DepEdge("acl", 1, 2)], "")
    assert analytical_filter(parsed) == []
