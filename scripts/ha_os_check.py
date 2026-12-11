from __future__ import annotations

import asyncio
import json
import logging
import os
import sys
import tempfile
from pathlib import Path

import homeassistant
from homeassistant.util.package import install_package

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "custom_components/kompromiss/manifest.json"
CONSTRAINTS = Path(homeassistant.__file__).parent / "package_constraints.txt"
PRICES = [0.5] * 16 + [3.0] * 16


def install() -> None:
    with tempfile.TemporaryDirectory() as directory:
        settings = Path(directory) / "uv.toml"
        settings.write_text('[pip]\nonly-binary = [":all:"]\n')
        os.environ["UV_CONFIG_FILE"] = str(settings)
        for requirement in json.loads(MANIFEST.read_text())["requirements"]:
            if not install_package(
                requirement, upgrade=False, constraints=str(CONSTRAINTS)
            ):
                sys.exit(f"Home Assistant could not install {requirement} as a wheel")
            print(f"Installed {requirement}")


async def plan(priced: bool) -> None:
    from custom_components.kompromiss.models import ElectricityPriceData
    from custom_components.kompromiss.regulator.mpc import MPCRegulator

    regulator = MPCRegulator()
    regulator.update_parameters_from_options(
        {
            "prediction_horizon": len(PRICES),
            "target_temperature": 21.0,
            "learning_gate": False,
            "electricity_price_enabled": priced,
            "savings": 100.0,
        }
    )
    state = regulator.get_state()
    if priced:
        state.electricity_price = [
            ElectricityPriceData("", "", price) for price in PRICES
        ]
    state.indoor_temperature = 20.0
    state.actual_outdoor_temperature = -2.0
    regulator.set_state(state)
    await regulator.async_regulate()
    indoor = [
        point["temperature"]
        for point in regulator.get_state().projected_indoor_temperature
    ]
    if len(indoor) != len(PRICES) or not all(15.0 < value < 25.0 for value in indoor):
        sys.exit(f"The {'priced' if priced else 'comfort'} plan is wrong: {indoor}")
    print(f"Planned {'with' if priced else 'without'} prices: {indoor[-1]:.2f} °C")


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    install()
    sys.path.insert(0, str(ROOT))
    asyncio.run(plan(priced=False))
    asyncio.run(plan(priced=True))


if __name__ == "__main__":
    main()
