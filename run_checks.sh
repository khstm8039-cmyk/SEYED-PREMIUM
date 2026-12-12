#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_BIN="${PYTHON:-python3}"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/nexfai-checks.XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT
TEST_DIR="$WORK_DIR/tests"
mkdir -p "$TEST_DIR"
"$PYTHON_BIN" - "$ROOT_DIR/nexfai_tests.zip" "$WORK_DIR" <<'PYTESTS'
import pathlib, sys, zipfile
archive=pathlib.Path(sys.argv[1])
out=pathlib.Path(sys.argv[2])
with zipfile.ZipFile(archive) as z:
    bad=z.testzip()
    if bad: raise SystemExit(f"Corrupt test archive member: {bad}")
    names=set(z.namelist())
    required={f"tests/test_{n}.py" for n in ("bulk_order_engine", "catalog_seed", "facebook_engine", "instagram_engine", "r100_store", "referral_policy", "tiktok_engine", "vpn_config_engine")}
    if not required.issubset(names): raise SystemExit(f"Missing tests: {required-names}")
    z.extractall(out)
print("Packed test suite verified and extracted.")
PYTESTS

for required in bot.py veltra_ai.py nexfai_modules.zip nexfai_tests.zip nexfai_docs.zip requirements.txt veltra_assets.zip miniapp_services.html; do
  [[ -s "$ROOT_DIR/$required" ]] || {
    echo "Missing required project file: $required" >&2
    exit 2
  }
done

"$PYTHON_BIN" - "$ROOT_DIR" "$WORK_DIR" <<'PY'
import ast
import hashlib
import json
import pathlib
import sys
import zipfile

root = pathlib.Path(sys.argv[1])
work = pathlib.Path(sys.argv[2])

# Validate the standalone source files and all Python modules packed for zipimport.
for name in ("bot.py", "veltra_ai.py"):
    path = root / name
    ast.parse(path.read_text(encoding="utf-8"), filename=str(path))

module_archive = root / "nexfai_modules.zip"
expected_modules = {
    "ai_universe.py", "bulk_order_engine.py", "facebook_engine.py",
    "instagram_engine.py", "referral_policy.py", "tiktok_engine.py",
    "vpn_config_engine.py", "veltra_enterprise.py", "veltra_research.py",
}
with zipfile.ZipFile(module_archive) as archive:
    bad = archive.testzip()
    if bad:
        raise SystemExit(f"Corrupt module archive member: {bad}")
    manifest = json.loads(archive.read("manifest.json").decode("utf-8"))
    rows = manifest.get("modules") if isinstance(manifest, dict) else None
    if not isinstance(rows, list):
        raise SystemExit("Module archive manifest is missing.")
    found = {str(row.get("path")) for row in rows if isinstance(row, dict)}
    if found != expected_modules:
        raise SystemExit(f"Module archive content mismatch: missing={expected_modules-found}, extra={found-expected_modules}")
    for row in rows:
        name = str(row["path"])
        data = archive.read(name)
        if len(data) != int(row["bytes"]):
            raise SystemExit(f"Module size mismatch: {name}")
        if hashlib.sha256(data).hexdigest() != str(row["sha256"]).lower():
            raise SystemExit(f"Module SHA-256 mismatch: {name}")
        ast.parse(data.decode("utf-8"), filename=name)

source = (root / "bot.py").read_text(encoding="utf-8")
if "_MINIAPP_EMBEDDED_ASSETS_GZIP_B64" in source:
    raise SystemExit("Embedded Base64/GZIP Mini App source is still present.")
if "subprocess.run(" in source:
    raise SystemExit("External subprocess execution remains in bot.py.")
if "nexfai_modules.zip" not in source:
    raise SystemExit("bot.py does not load the consolidated Python module archive.")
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
    raise SystemExit("Standalone Mini App HTML must load the complete R97 base CSS, R99 additions, and R100 JavaScript.")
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

print(f"Python AST checks passed (2 root modules + {len(rows)} bundled modules).")
print("Consolidated module ZIP integrity and SHA-256 manifest verified.")
print(f"Asset archive and manifest verified ({len(entries)} assets).")
PY

"$PYTHON_BIN" - "$ROOT_DIR" <<'PY'
import pathlib, sys, zipfile
root=pathlib.Path(sys.argv[1])
for name in ("bot.py", "veltra_ai.py"):
    compile((root/name).read_text(encoding="utf-8"), str(root/name), "exec")
with zipfile.ZipFile(root/"nexfai_modules.zip") as archive:
    for name in archive.namelist():
        if name.endswith(".py"):
            compile(archive.read(name).decode("utf-8"), name, "exec")
print("Python compilation checks passed.")
PY

(
  cd "$ROOT_DIR"
  NEXFAI_PROJECT_ROOT="$ROOT_DIR" PYTHONPATH="$ROOT_DIR/nexfai_modules.zip${PYTHONPATH:+:$PYTHONPATH}" \
    "$PYTHON_BIN" -m unittest discover -s "$TEST_DIR" -p "test_*.py" -v
)

if command -v node >/dev/null 2>&1; then
  node --check "$WORK_DIR/miniapp-services.nexfai-r100.js"
  echo "JavaScript syntax checks passed."
else
  echo "Node.js not installed; JavaScript syntax check skipped." >&2
fi

echo "NEXFAI consolidated quality checks passed."
