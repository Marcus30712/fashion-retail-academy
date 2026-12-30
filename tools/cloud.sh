#!/usr/bin/env bash
# Run from a checkout with Node.js 22+ and Python 3.12.
set -euo pipefail
cd "$(dirname "$0")/.."
export npm_config_cache="$PWD/.venv/npm-cache"
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.venv/browsers"
if [[ ${1:-} == install ]]; then
  node --version
  python3 --version
  python3 -m venv .venv
  npm ci
  .venv/bin/python -m pip install --no-cache-dir -r requirements-dev.txt
  .venv/bin/python -m playwright install chromium --only-shell
  exit 0
fi
if [[ ! -x .venv/bin/python || $# == 0 ]]; then
  echo 'Run bash tools/cloud.sh install, then bash tools/cloud.sh python -m pytest tests' >&2
  exit 1
fi
export PATH="$PWD/.venv/bin:$PATH"
exec "$@"
