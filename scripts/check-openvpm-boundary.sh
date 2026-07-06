#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OPENVPM_DIR="$ROOT_DIR/openvpm"

if [[ ! -d "$OPENVPM_DIR/.git" ]]; then
  echo "OpenVPM checkout missing at $OPENVPM_DIR" >&2
  exit 1
fi

status="$(git -C "$OPENVPM_DIR" status --short)"

if [[ -n "$status" ]]; then
  echo "OpenVPM boundary violation: local modifications detected in openvpm/." >&2
  echo "$status" >&2
  exit 1
fi

echo "OpenVPM boundary clean: stock checkout has no local modifications."
