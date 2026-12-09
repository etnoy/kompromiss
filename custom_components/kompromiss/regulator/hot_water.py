"""What hot water costs the house, and how often the heat pump makes it.

While the heat pump heats its hot water tank, no water reaches the emitter at
all, and the emitter cools towards the room. The supply sensor tells when that
happened (see supply.py), so the filter can take those minutes as no heat
(kalman.py). The plan cannot know when the next run comes, so it expects hot
water as often, and in runs as long, as lately, spread evenly: the water warms
the emitter at the rate that gives it the same heat on average.

Without that, every plan expects heat that some hours do not get, and the
house ends up colder than planned. A disturbance learned to cover the loss
does not do instead: it drops after each run and recovers slowly, so the plans
just after hot water expect too little heat and those before it too much.
"""

from __future__ import annotations

import math
from dataclasses import replace
from typing import Any, Final

from .house import HouseParameters

# How slowly the share of time that goes to hot water is learned, in hours: a
# day, so it covers the showers of a whole day.
SHARE_HOURS: Final = 24.0
# The most of the time the plan expects hot water to take, as a share.
SHARE_LIMIT: Final = 0.5
# How long a run is taken to last until one has been seen, in hours, and
# about how many of the latest runs the learned length is the mean of.
RUN_HOURS: Final = 0.5
RUNS: Final = 4


def hot_water_rate(parameters: HouseParameters, share: float, run: float) -> float:
    """The water rate that gives the emitter as much heat on average as the
    real one, when hot water takes `share` of the time in runs of `run` hours.

    Taking the share off the rate would be right if the runs were short next
    to how fast the emitter moves. They are not for radiators: without water
    they cool towards the room for the whole run, about an hour's time
    constant, and take a quarter of an hour to warm again after it, so a run
    costs them half as much again as its share of the time. The emitter is
    followed through one cycle of a run and the heating until the next, with
    the room held, and the rate chosen that holds it at the same mean above
    the room. With the room held, the emitter is a single mass, so the rate
    does not depend on the temperatures.
    """
    water, release = parameters.water, parameters.emitter_room
    if share <= 0 or run <= 0:
        return water
    share = min(share, 0.99)
    heating = run * (1 - share) / share
    # The emitter's height above the room, per degree of supply above it:
    # where heating settles, and at the start of each run.
    settled = water / (water + release)
    cooled = math.exp(-release * run)
    warmed = math.exp(-(water + release) * heating)
    start = settled * (1 - warmed) / (1 - cooled * warmed)
    during_run = start * (1 - cooled) / release
    catching_up = (start * cooled - settled) * (1 - warmed) / (water + release)
    during_heating = settled * heating + catching_up
    mean = (during_run + during_heating) / (run + heating)
    return release * mean / (1 - mean)


class HotWater:
    """Follows how much of the time goes to hot water, and in what runs."""

    def __init__(self) -> None:
        self._share = 0.0
        self.run_hours = RUN_HOURS
        # How long the run going on has lasted so far, in hours.
        self._current = 0.0

    @property
    def share(self) -> float:
        """The share of time the heat pump has lately spent on hot water."""
        return min(max(self._share, 0.0), SHARE_LIMIT)

    def learn(self, hours: float, share: float) -> None:
        """Take an interval of `hours` of which `share` went to hot water.

        A run ends with the first interval without hot water.
        """
        weight = 1 - math.exp(-hours / SHARE_HOURS)
        self._share += weight * (share - self._share)
        if share > 0:
            self._current += share * hours
        elif self._current > 0:
            self.run_hours += (self._current - self.run_hours) / RUNS
            self._current = 0.0

    def expected(self, parameters: HouseParameters) -> HouseParameters:
        """The house as the plan expects it: the water warms the emitter as
        much as it does on average with the hot water of late."""
        if self.share <= 0:
            return parameters
        water = hot_water_rate(parameters, self.share, self.run_hours)
        return replace(parameters, water=water)

    def describe(self) -> dict[str, float]:
        return {"share": self.share, "run_hours": self.run_hours}

    def saved(self) -> dict[str, float]:
        return {"share": self._share, "run_hours": self.run_hours}

    def restore(self, saved: dict[str, Any] | None) -> None:
        saved = saved or {}
        self._share = float(saved.get("share") or 0.0)
        self.run_hours = float(saved.get("run_hours") or RUN_HOURS)
        self._current = 0.0
