"""The layers stay apart: services use neither Home Assistant nor each other.

This reads the import statements rather than importing anything. Importing a
service still runs the integration's __init__.py, which needs Home Assistant;
what matters is that the service's own code, and everything it imports in
turn, does not.
"""

import ast
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
PACKAGE = "custom_components.kompromiss"
SOURCE = ROOT / "custom_components" / "kompromiss"
SERVICES = f"{PACKAGE}.services"


def _modules() -> dict[str, Path]:
    modules = {}
    for path in SOURCE.rglob("*.py"):
        parts = path.relative_to(ROOT).with_suffix("").parts
        if parts[-1] == "__init__":
            parts = parts[:-1]
        modules[".".join(parts)] = path
    return modules


MODULES = _modules()


def _imports(module: str) -> set[str]:
    """Every module this one imports, with relative imports made absolute."""
    path = MODULES[module]
    package = module if path.name == "__init__.py" else module.rpartition(".")[0]
    found = set()
    for node in ast.walk(ast.parse(path.read_text(), str(path))):
        if isinstance(node, ast.Import):
            found.update(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            base = node.module or ""
            if node.level:
                parent = package.rsplit(".", node.level - 1)[0]
                base = f"{parent}.{base}" if base else parent
            # `from . import name` may name a module rather than something
            # defined in the package itself.
            submodules = {f"{base}.{alias.name}" for alias in node.names} & set(MODULES)
            found.update(submodules)
            if len(submodules) < len(node.names):
                found.add(base)
    return found


def _reachable(module: str) -> set[str]:
    """Everything the module imports, directly or through the package."""
    seen: set[str] = set()
    todo = [module]
    while todo:
        for name in _imports(todo.pop()):
            if name not in seen:
                seen.add(name)
                if name in MODULES:
                    todo.append(name)
    return seen


SERVICE_MODULES = sorted(name for name in MODULES if name.startswith(f"{SERVICES}."))


def test_there_are_services_to_check():
    assert {f"{SERVICES}.planning", f"{SERVICES}.settings"} <= set(SERVICE_MODULES)


@pytest.mark.parametrize("service", SERVICE_MODULES)
def test_services_do_not_use_home_assistant(service):
    leaks = sorted(
        name for name in _reachable(service) if name.split(".")[0] == "homeassistant"
    )
    assert not leaks, f"{service} reaches Home Assistant through {leaks}"


@pytest.mark.parametrize("service", SERVICE_MODULES)
def test_services_do_not_use_repositories(service):
    """Services get repositories passed in, typed by contracts.py."""
    used = sorted(
        name
        for name in _reachable(service)
        if name.startswith(f"{PACKAGE}.repositories")
    )
    assert not used, f"{service} imports {used}"


@pytest.mark.parametrize("service", SERVICE_MODULES)
def test_services_do_not_use_each_other(service):
    others = sorted(
        name
        for name in _imports(service)
        if name.startswith(f"{SERVICES}.") and name != service
    )
    assert not others, f"{service} imports {others}"
