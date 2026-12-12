#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_BIN="${PYTHON:-python3}"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/nexfai-checks.XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT

TEST_FILE="$ROOT_DIR/tests/test_referral_policy.py"
TEST_DIR="$ROOT_DIR/tests"
if [[ ! -s "$TEST_FILE" && -s "$ROOT_DIR/test_referral_policy.py" ]]; then
  TEST_FILE="$ROOT_DIR/test_referral_policy.py"
  TEST_DIR="$ROOT_DIR"
fi

for required in bot.py referral_policy.py veltra_ai.py veltra_enterprise.py veltra_research.py requirements.txt veltra_assets.zip miniapp_services.html; do
  [[ -s "$ROOT_DIR/$required" ]] || {
    echo "Missing required project file: $required" >&2
    exit 2
  }
done

"$PYTHON_BIN" - "$ROOT_DIR" "$WORK_DIR" "$TEST_FILE" <<'PY'
import ast
import hashlib
import json
import pathlib
import sys
import zipfile

root = pathlib.Path(sys.argv[1])
work = pathlib.Path(sys.argv[2])

python_files = [
    root / "bot.py",
    root / "referral_policy.py",
    root / "veltra_ai.py",
    root / "veltra_enterprise.py",
    root / "veltra_research.py",
    pathlib.Path(sys.argv[3]),
]
if (root / "test_catalog_seed.py").is_file():
    python_files.append(root / "test_catalog_seed.py")
for path in python_files:
    ast.parse(path.read_text(encoding="utf-8"), filename=str(path))

source = (root / "bot.py").read_text(encoding="utf-8")
if "_MINIAPP_EMBEDDED_ASSETS_GZIP_B64" in source:
    raise SystemExit("Embedded Base64/GZIP Mini App source is still present.")
if "subprocess.run(" in source:
    raise SystemExit("External subprocess execution remains in bot.py.")
for required_token in (
    "first_order_delivered",
    "referral_order_eligibility",
    "referral_bonus_points_events",
    "referral_audit_logs",
    "miniapp_product_content",
    "miniapp_catalog_seed_registry",
    "_miniapp_seed_store_catalog",
    "premium_",
    "_miniapp_ensure_product_control_stars_column",
    "2026.12.12-nexfai-store-r100",
):
    if required_token not in source:
        raise SystemExit(f"Required referral implementation marker missing: {required_token}")

archive_path = root / "veltra_assets.zip"
with zipfile.ZipFile(archive_path) as archive:
    bad_member = archive.testzip()
    if bad_member:
        raise SystemExit(f"Corrupt asset ZIP member: {bad_member}")
    names = set(archive.namelist())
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
    static_paths = [
        "miniapp/miniapp-services.nexfai-r97.css",
        "miniapp/miniapp-services.nexfai-r99.css",
        "miniapp/miniapp-services.nexfai-r100.css",
        "miniapp/miniapp-services.nexfai-r100.js",
        "miniapp/payment-guide.webp",
    ]
    for relative in static_paths:
        if relative not in names:
            raise SystemExit(f"Required static asset is missing from ZIP: {relative}")
    if manifest.get("version") != "2026.12.12-nexfai-store-r100":
        raise SystemExit("Asset manifest version does not match the referral release.")
    (work / "miniapp-services.nexfai-r100.js").write_bytes(archive.read("miniapp/miniapp-services.nexfai-r100.js"))

html = (root / "miniapp_services.html").read_text(encoding="utf-8")
if ("miniapp-services.nexfai-r97.css" not in html or "miniapp-services.nexfai-r99.css" not in html
        or "miniapp-services.nexfai-r100.js" not in html):
    raise SystemExit("Standalone Mini App HTML must load the complete R97 base CSS, R99 additions, and R99 JavaScript.")
if html.index("miniapp-services.nexfai-r97.css") > html.index("miniapp-services.nexfai-r99.css"):
    raise SystemExit("R97 base CSS must load before R99 supplemental CSS.")
if "miniapp-services.nexfai-r88" in html:
    raise SystemExit("Old R88 assets are still referenced by the standalone Mini App HTML.")
module = ast.parse(source, filename=str(root / "bot.py"))
embedded = next((node for node in module.body if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "_MINIAPP_HTML" for t in node.targets)), None)
if embedded is None or ast.literal_eval(embedded.value) != html:
    raise SystemExit("Embedded Mini App HTML is not synchronized with miniapp_services.html.")
env_example = (root / "VELTRA-LOCAL.env.example").read_text(encoding="utf-8")
if "NEXFAI_AI_MINIAPP_ENABLED=0" not in env_example:
    raise SystemExit("AI Mini App must remain explicitly disabled in the sample configuration.")

print(f"Python AST checks passed ({len(python_files)} modules).")
print("Standalone Mini App JavaScript found (R100).")
print(f"Asset archive and manifest verified ({len(entries)} assets).")
PY

"$PYTHON_BIN" -m py_compile \
  "$ROOT_DIR/bot.py" \
  "$ROOT_DIR/referral_policy.py" \
  "$ROOT_DIR/veltra_ai.py" \
  "$ROOT_DIR/veltra_enterprise.py" \
  "$ROOT_DIR/veltra_research.py"

(
  cd "$ROOT_DIR"
  "$PYTHON_BIN" -m unittest discover -s "$TEST_DIR" -p "test_*.py" -v
)

if command -v node >/dev/null 2>&1; then
  node --check "$WORK_DIR/miniapp-services.nexfai-r100.js"
  echo "JavaScript syntax checks passed."
else
  echo "Node.js not installed; JavaScript syntax check skipped." >&2
fi

echo "NEXFAI referral quality checks passed."
