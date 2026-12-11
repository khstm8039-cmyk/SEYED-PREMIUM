#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_BIN="${PYTHON:-python3}"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/nexfai-checks.XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT

for required in bot.py veltra_ai.py veltra_enterprise.py veltra_research.py requirements.txt veltra_assets.zip; do
  [[ -s "$ROOT_DIR/$required" ]] || {
    echo "Missing required project file: $required" >&2
    exit 2
  }
done

"$PYTHON_BIN" - "$ROOT_DIR" "$WORK_DIR" <<'PY'
import ast
import base64
import gzip
import hashlib
import json
import pathlib
import sys
import zipfile

root = pathlib.Path(sys.argv[1])
work = pathlib.Path(sys.argv[2])

python_files = [
    root / "bot.py",
    root / "veltra_ai.py",
    root / "veltra_enterprise.py",
    root / "veltra_research.py",
]
for path in python_files:
    ast.parse(path.read_text(encoding="utf-8"), filename=str(path))

source = (root / "bot.py").read_text(encoding="utf-8")
if "_MINIAPP_EMBEDDED_ASSETS_GZIP_B64" in source:
    raise SystemExit("Embedded Base64/GZIP Mini App source is still present.")
if "subprocess.run(" in source:
    raise SystemExit("External subprocess execution remains in bot.py.")

static_paths = [
    "miniapp/miniapp-services.nexfai-r88.css",
    "miniapp/miniapp-services.nexfai-r88.js",
    "miniapp/payment-guide.webp",
]
asset_root = root / "veltra_assets"
for relative in static_paths:
    path = asset_root / relative
    if not path.is_file() or path.stat().st_size <= 0:
        raise SystemExit(f"Required static asset is missing: {relative}")
js_payloads = [asset_root / "miniapp/miniapp-services.nexfai-r88.js"]

archive_path = root / "veltra_assets.zip"
with zipfile.ZipFile(archive_path) as archive:
    bad_member = archive.testzip()
    if bad_member:
        raise SystemExit(f"Corrupt asset ZIP member: {bad_member}")
    manifest = json.loads(archive.read("manifest.json").decode("utf-8"))
    entries = manifest.get("files") if isinstance(manifest, dict) else None
    if not isinstance(entries, list) or not entries:
        raise SystemExit("Asset ZIP manifest is missing or empty.")
    for entry in entries:
        rel = pathlib.PurePosixPath(str(entry.get("path") or ""))
        if rel.is_absolute() or ".." in rel.parts or not rel.parts:
            raise SystemExit(f"Unsafe asset manifest path: {rel}")
        data = archive.read(rel.as_posix())
        if entry.get("bytes") is not None and len(data) != int(entry["bytes"]):
            raise SystemExit(f"Asset size mismatch: {rel}")
        expected = str(entry.get("sha256") or "").lower()
        if expected and hashlib.sha256(data).hexdigest() != expected:
            raise SystemExit(f"Asset SHA-256 mismatch: {rel}")

print(f"Python AST checks passed ({len(python_files)} modules).")
print(f"Standalone Mini App JavaScript found ({len(js_payloads)} file(s)).")
print(f"Asset archive and manifest verified ({len(entries)} assets).")
PY

"$PYTHON_BIN" -m py_compile \
  "$ROOT_DIR/bot.py" \
  "$ROOT_DIR/veltra_ai.py" \
  "$ROOT_DIR/veltra_enterprise.py" \
  "$ROOT_DIR/veltra_research.py"

if command -v node >/dev/null 2>&1; then
  node --check "$ROOT_DIR/veltra_assets/miniapp/miniapp-services.nexfai-r88.js"
  echo "JavaScript syntax checks passed."
else
  echo "Node.js not installed; JavaScript syntax check skipped." >&2
fi

echo "NEXFAI quality checks passed."
