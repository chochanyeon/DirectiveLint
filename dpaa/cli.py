from __future__ import annotations
from pathlib import Path
import sys
import typer

from dpaa.analysis import analyze
from dpaa.output.json_report import to_json
from dpaa.output.text_report import to_text

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

app = typer.Typer()


@app.command()
def lint(
    plan: Path = typer.Argument(..., help="Path to plan document (Markdown)"),
    profile: str = typer.Option("default", help="Scoring profile: default | strict | minimal | prompt"),
    output: Path | None = typer.Option(None, help="Write JSON report to file"),
    text: bool = typer.Option(True, help="Print human-readable output"),
    syntactic: bool = typer.Option(False, help="Enable L2 syntactic layer (rule-based)"),
) -> None:
    content = plan.read_text(encoding="utf-8")
    report = analyze(content, str(plan), profile, syntactic)

    if text:
        typer.echo(to_text(report))

    if output:
        output.write_text(to_json(report), encoding="utf-8")
        typer.echo(f"\nReport written to {output}")

    raise typer.Exit(code=1 if report.level == "FAIL" else 0)


if __name__ == "__main__":
    app()
