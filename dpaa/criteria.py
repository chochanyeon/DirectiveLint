import re
from pathlib import Path

import yaml

_patterns = yaml.safe_load((Path(__file__).parent / "rules" / "criteria.yaml").read_text(encoding="utf-8"))
METRIC_RE = re.compile(_patterns["metric"], re.IGNORECASE)
_KOREAN_OBSERVABLE = re.compile(_patterns["korean_observable"], re.IGNORECASE)


def has_korean_observable(sentence: str) -> bool:
    return bool(_KOREAN_OBSERVABLE.search(sentence))
