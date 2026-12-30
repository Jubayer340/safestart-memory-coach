#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m venv .venv-eval
.venv-eval/bin/python -m pip install agent-learning-kit==0.3.8
.venv-eval/bin/python eval/futureagi_sdk_eval.py
