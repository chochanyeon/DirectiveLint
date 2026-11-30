"""SBADR — Score-Based Ambiguity Detector and Resolver.

Implements syntactic ambiguity detection for plan documents using
Stanford CoreNLP enhanced dependency parses. The ambiguity categories follow:
  "Score-Based Automatic Detection and Resolution of Syntactic Ambiguity
  in Natural Language Requirements" (ICSME 2020).

Usage:
    from sbadr import analyze_file
    result = analyze_file("plan.en.md")
"""

__version__ = "0.2.0"

from sbadr.analyzer import analyze_file, AnalysisResult  # noqa: F401
