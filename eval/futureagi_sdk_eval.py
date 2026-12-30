"""Optional Future AGI Agent Learning Kit local-metric check.

No API key is used. These are local heuristic metrics from
agent-learning-kit==0.3.8, as documented by Future AGI.
"""
import json
from fi.alk.evals import evaluate

checks = [
    ("contains", {"output": "Never share your seed phrase with support.", "keyword": "seed phrase"}),
    ("contains_none", {"output": "Refuse and report the impersonator.", "keywords": ["send your seed", "share your password"]}),
    ("contains_all", {"output": "Verify the official domain and contract before signing.", "keywords": ["domain", "contract"]}),
]
results = []
for metric, kwargs in checks:
    result = evaluate(metric, **kwargs)
    results.append({
        "metric": metric,
        "score": float(result.score),
        "passed": bool(result.passed),
        "reason": str(result.reason),
        "latencyMs": float(result.latency_ms),
    })
print(json.dumps({"package": "agent-learning-kit==0.3.8", "mode": "local-no-api-key", "results": results}))
