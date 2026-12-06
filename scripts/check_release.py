"""Verify metadata and shipped assets agree before a release."""

import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
integration = ROOT / "custom_components" / "kompromiss"
manifest = json.loads((integration / "manifest.json").read_text())
project = tomllib.loads((ROOT / "pyproject.toml").read_text())["project"]
assert manifest["version"] == project["version"], (
    "manifest and pyproject versions differ"
)
assert manifest["domain"] == "kompromiss"
assert manifest["codeowners"] == ["@etnoy"]
assert manifest["documentation"].startswith("https://github.com/etnoy/kompromiss")
assert manifest["issue_tracker"] == "https://github.com/etnoy/kompromiss/issues"
assert sorted(manifest["requirements"]) == sorted(project["dependencies"]), (
    "manifest requirements and pyproject dependencies differ"
)

# Every TypeScript module and panel catalog is compiled into frontend/dist.
# Svelte components are bundled into kompromiss-panel.js.
frontend_source = integration / "frontend" / "src"
frontend_dist = integration / "frontend" / "dist"
shipped = {
    path.relative_to(frontend_dist)
    for path in frontend_dist.rglob("*")
    if path.is_file()
}
expected = {
    path.relative_to(frontend_source).with_suffix(".js")
    for path in frontend_source.rglob("*.ts")
    if not path.name.endswith(".d.ts")
} | {path.relative_to(frontend_source) for path in frontend_source.rglob("*.json")}
assert shipped == expected, (
    f"Missing or unexpected frontend assets: {shipped ^ expected}"
)

for name in ("icon.png", "icon@2x.png"):
    assert (integration / "brand" / name).read_bytes().startswith(b"\x89PNG\r\n\x1a\n")
for path in integration.rglob("*.json"):
    json.loads(path.read_text())
hacs = json.loads((ROOT / "hacs.json").read_text())
assert hacs["name"] == "Kompromiss"
assert hacs["homeassistant"], "hacs.json must declare the oldest supported HA"
print(f"Release {manifest['version']}: metadata and frontend assets verified")
