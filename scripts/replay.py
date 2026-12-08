"""Replay the house learning on a diagnostics file, outside Home Assistant.

    python scripts/replay.py diagnostics.json [--floor | --radiators] [--json]

Reads the history from a Kompromiss diagnostics download (the month in
history.columns, or the two days in history.rows from older versions), fits
the supply curve and the house exactly as Kompromiss does every six hours,
and prints how the fitted model, the prior and assuming nothing changes
forecast the same history 1, 3 and 6 hours ahead.

Use it to try the learning on data from other houses, or to see what a few
more days of history change, without waiting for Home Assistant to refit.
Runs in the development environment (`uv sync`), since importing the
integration's package imports Home Assistant.
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

# pylint: disable=wrong-import-position
from custom_components.kompromiss.regulator.house import prior
from custom_components.kompromiss.regulator.identify import (
    SupplyCurve,
    identify,
)

_COLUMNS = ("indoor", "outdoor", "told", "supply", "setpoint")


def rows_from(diagnostics: dict[str, Any]) -> list[dict[str, Any]]:
    """History rows from a diagnostics file, newest format first."""
    history = diagnostics["data"]["history"]
    columns = history.get("columns")
    if columns:
        start = datetime.fromisoformat(columns["start"]).timestamp()
        step = float(columns["step"])
        count = len(columns["indoor"])
        return [
            {
                "start": datetime.fromtimestamp(start + i * step, UTC).isoformat(),
                "paused": columns["paused"][i],
                **{name: columns.get(name, [None] * count)[i] for name in _COLUMNS},
            }
            for i in range(count)
        ]
    return history["rows"]


def _setting(diagnostics: dict[str, Any], key: str, default: Any) -> Any:
    for setting in diagnostics["data"].get("settings", []):
        if setting["key"] == key:
            return setting["value"]
    return default


def _format(value: float | None, digits: int = 2) -> str:
    return "   -" if value is None else f"{value:.{digits}f}"


def report(result: dict[str, Any]) -> str:
    lines = [
        f"status      {result['status']}  {result.get('reason') or ''}",
        f"hours       {result['hours']:.1f}, offset swing {result['offset_swing']:.1f} °C, confidence {result.get('confidence')}",
    ]
    curve = result["supply_curve"]
    lines.append(
        f"supply      {curve['intercept']:.1f} {curve['slope']:+.2f} * told "
        f"(from {curve['source']}, {curve['count']} quarters, "
        f"residual {_format(curve['residual'])} °C)"
    )
    if "model" not in result:
        return "\n".join(lines)
    for name, model in (("prior", result["prior_model"]), ("fitted", result["model"])):
        lines.append(
            f"{name:<11} gain {model['supply_gain']:.2f}, time constants "
            f"{model['fast_hours']:.1f} h and {model['slow_hours']:.1f} h"
        )
    lines.append("lead   fitted   prior   no change   skill")
    for fitted, prior_skill in zip(result["skill"], result["prior_skill"], strict=True):
        lines.append(
            f"{fitted['lead']:>3} h   {_format(fitted['mean_abs'])}    "
            f"{_format(prior_skill['mean_abs'])}    "
            f"{_format(fitted['no_change_mean_abs'])}      "
            f"{_format(fitted['skill'])}"
        )
    whiteness = result["whiteness"]
    lines.append(
        f"innovations rms {_format(result['innovation_rms'], 3)} °C, autocorrelation "
        f"{_format(whiteness['lag_1'])} at 15 min and {_format(whiteness['lag_4'])} at 1 h"
    )
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("diagnostics", type=Path)
    emitter = parser.add_mutually_exclusive_group()
    emitter.add_argument("--floor", action="store_true", help="floor heating prior")
    emitter.add_argument("--radiators", action="store_true", help="radiator prior")
    parser.add_argument("--json", action="store_true", help="print the whole result")
    arguments = parser.parse_args()

    diagnostics = json.loads(arguments.diagnostics.read_text())
    floor = bool(_setting(diagnostics, "floor_heating", False))
    if arguments.floor or arguments.radiators:
        floor = arguments.floor
    curve = SupplyCurve(
        float(_setting(diagnostics, "heat_curve_slope", -0.7)),
        float(_setting(diagnostics, "heat_curve_intercept", 35.0)),
        "settings",
    )
    result = identify(rows_from(diagnostics), prior(floor), curve)
    print(json.dumps(result, indent=2) if arguments.json else report(result))


if __name__ == "__main__":
    main()
