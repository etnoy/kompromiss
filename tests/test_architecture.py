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
            found.add(base)
            found.update(
                f"{base}.{alias.name}"
                for alias in node.names
                if f"{base}.{alias.name}" in MODULES
            )
    return found


def _reachable(module: str) -> set[str]:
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
ENTRY_POINTS = {f"{SERVICES}.{name}" for name in ("planning",)}
HELPERS = sorted(set(SERVICE_MODULES) - ENTRY_POINTS)


def test_there_are_services_to_check():
    assert ENTRY_POINTS <= set(SERVICE_MODULES)
    assert HELPERS


@pytest.mark.parametrize("service", SERVICE_MODULES)
def test_services_do_not_use_home_assistant(service):
    leaks = sorted(
        name
        for name in _reachable(service)
        if name.split(".")[0] in ("homeassistant", "voluptuous")
    )
    assert not leaks, f"{service} reaches Home Assistant through {leaks}"


@pytest.mark.parametrize("service", SERVICE_MODULES)
def test_services_do_not_use_repositories(service):
    used = sorted(
        name
        for name in _reachable(service)
        if name.startswith(f"{PACKAGE}.repositories")
    )
    assert not used, f"{service} imports {used}"


@pytest.mark.parametrize("service", sorted(ENTRY_POINTS))
def test_services_do_not_use_each_other(service):
    others = sorted(
        name for name in _reachable(service) & ENTRY_POINTS if name != service
    )
    assert not others, f"{service} reaches {others}"


@pytest.mark.parametrize("helper", HELPERS)
def test_helpers_do_not_use_services(helper):
    used = sorted(_reachable(helper) & ENTRY_POINTS)
    assert not used, f"{helper} reaches {used}"
