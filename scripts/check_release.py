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
assert sorted(manifest["requirements"]) == sorted(project["dependencies"]), (
    "manifest requirements and pyproject dependencies differ"
)

for name in ("icon.png", "icon@2x.png"):
    assert (integration / "brand" / name).read_bytes().startswith(b"\x89PNG\r\n\x1a\n")
print(f"Release {manifest['version']}: metadata verified")
