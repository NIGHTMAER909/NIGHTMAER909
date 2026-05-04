#!/usr/bin/env bash
# Launch Claude Code in remote-control server mode.
# Connect from any device at claude.ai/code or the Claude mobile app.

set -euo pipefail

NAME="${1:-NIGHTMAER909}"

exec claude remote-control \
  --name "$NAME" \
  --spawn same-dir \
  --capacity 32 \
  --verbose
