from dpaa.layers import ExecutionLayer, ReferentialLayer, StructuralLayer, TemporalLayer, VerificationLayer
from dpaa.models import Report
from dpaa.parser import MarkdownParser
from dpaa.scoring.scorer import Scorer


def analyze(content: str, source: str, profile: str = "default", syntactic: bool = False) -> Report:
    doc = MarkdownParser().parse(content)
    layers = [StructuralLayer(), ReferentialLayer(), TemporalLayer(), ExecutionLayer(), VerificationLayer()]
    if syntactic:
        from dpaa.layers.syntactic import SyntacticLayer
        layers.insert(1, SyntacticLayer())
    return Scorer(profile).compute(source, [layer.analyze(doc) for layer in layers])
