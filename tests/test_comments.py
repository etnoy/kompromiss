import ast
import io
import json
import re
import tokenize
from pathlib import Path

ROOT = Path(__file__).parent.parent
BASELINE = Path(__file__).parent / "comment_baseline.json"
PYTHON_DIRECTORIES = ("custom_components", "tests", "scripts")
CSS_DIRECTORY = ROOT / "custom_components" / "kompromiss" / "frontend" / "src"
GENERATED_CSS = {"custom_components/kompromiss/frontend/src/lib/styles/kumo.css"}
CONFIG_FILES = ("oxlint.config.ts", "eslint.config.mjs")
DIRECTIVE = re.compile(r"#\s*(pylint:|type:|noqa|pragma|fmt:|ruff:)")
CSS_COMMENT = re.compile(r"/\*.*?\*/", re.DOTALL)
CONFIG_COMMENT = re.compile(r"^\s*/\*|(^|\s)//\s", re.MULTILINE)
UPDATE_HINT = (
    "Comments are banned (docs/adr/0001-decisions-live-in-adrs-not-comments.md). "
    "Move a non-obvious reason into docs/adr, or, when a comment was removed, "
    "lower its count in tests/comment_baseline.json."
)


def _python_count(source: str) -> int:
    count = 0
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type != tokenize.COMMENT:
            continue
        if DIRECTIVE.match(token.string):
            continue
        if token.start[0] == 1 and token.string.startswith("#!"):
            continue
        count += 1
    for node in ast.walk(ast.parse(source)):
        if not isinstance(
            node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)
        ):
            continue
        if not node.body:
            continue
        first = node.body[0]
        if (
            isinstance(first, ast.Expr)
            and isinstance(first.value, ast.Constant)
            and isinstance(first.value.value, str)
        ):
            count += 1
    return count


def _counts() -> dict[str, int]:
    counts = {}
    for directory in PYTHON_DIRECTORIES:
        for path in sorted((ROOT / directory).rglob("*.py")):
            counts[path.relative_to(ROOT).as_posix()] = _python_count(path.read_text())
    for path in sorted(CSS_DIRECTORY.rglob("*.css")):
        name = path.relative_to(ROOT).as_posix()
        if name not in GENERATED_CSS:
            counts[name] = len(CSS_COMMENT.findall(path.read_text()))
    for name in CONFIG_FILES:
        counts[name] = len(CONFIG_COMMENT.findall((ROOT / name).read_text()))
    return {name: count for name, count in counts.items() if count}


def test_comments_match_the_baseline() -> None:
    baseline = json.loads(BASELINE.read_text())
    counts = _counts()
    grown = {
        name: (baseline.get(name, 0), count)
        for name, count in counts.items()
        if count > baseline.get(name, 0)
    }
    shrunk = {
        name: (count, counts.get(name, 0))
        for name, count in baseline.items()
        if counts.get(name, 0) < count
    }
    assert not grown, f"{UPDATE_HINT} More comments than allowed: {grown}"
    assert not shrunk, f"{UPDATE_HINT} Fewer comments than recorded: {shrunk}"
