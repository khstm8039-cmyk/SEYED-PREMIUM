#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
BUNDLE="$ROOT_DIR/VELTRA_SUPPORT_BUNDLE.zip"
for required in bot.py miniapp_services.html veltra_ai.py veltra_assets.zip veltra_enterprise.py veltra_research.py requirements.txt VELTRA-LOCAL.env.example; do
  [[ -s "$ROOT_DIR/$required" ]] || { echo "Missing required release file: $required" >&2; exit 2; }
done
[[ -s "$BUNDLE" ]] || { echo "Missing VELTRA_SUPPORT_BUNDLE.zip" >&2; exit 2; }
command -v unzip >/dev/null 2>&1 || { echo "unzip is required" >&2; exit 2; }
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/veltra-quality.XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT
unzip -q "$BUNDLE" -d "$WORK_DIR"
for item in bot.py miniapp_services.html veltra_ai.py veltra_assets.zip veltra_enterprise.py veltra_research.py requirements.txt VELTRA-LOCAL.env.example; do
  ln -s "$ROOT_DIR/$item" "$WORK_DIR/$item"
done
ln -s "$ROOT_DIR/run_checks.sh" "$WORK_DIR/run_checks_launcher.sh"
cd "$WORK_DIR"
if command -v sha256sum >/dev/null 2>&1 && [[ -f SHA256SUMS.txt ]]; then
  sha256sum -c SHA256SUMS.txt
fi
bash ./run_checks_inner.sh
