import json
import re
from pathlib import Path

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.translation import async_get_translations

from custom_components.kompromiss.const import DOMAIN
from tests.helpers import INDOOR, OUTDOOR, mock_entry

INTEGRATION = Path(__file__).parents[1] / "custom_components" / DOMAIN
CATALOGS = {
    "integration": INTEGRATION / "translations",
    "panel": INTEGRATION / "frontend" / "src" / "lib" / "i18n",
}
LANGUAGES = ("en", "sv")


def flatten(tree, prefix=""):
    for key, value in tree.items():
        path = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            yield from flatten(value, path)
        else:
            yield path, value


def load(catalog, language):
    return dict(
        flatten(json.loads((CATALOGS[catalog] / f"{language}.json").read_text()))
    )


def placeholders(text):
    return sorted(re.findall(r"\{\w+\}", text))


@pytest.mark.parametrize("catalog", CATALOGS)
@pytest.mark.parametrize("language", LANGUAGES[1:])
def test_translations_match_english(catalog, language):
    english, translated = load(catalog, "en"), load(catalog, language)
    assert sorted(translated) == sorted(english)
    for key, text in translated.items():
        assert text.strip(), key
        assert placeholders(text) == placeholders(english[key]), key


def test_dist_ships_the_panel_catalogs():
    dist = INTEGRATION / "frontend" / "dist" / "lib" / "i18n"
    for language in LANGUAGES:
        source = CATALOGS["panel"] / f"{language}.json"
        assert json.loads((dist / source.name).read_text()) == json.loads(
            source.read_text()
        )


@pytest.mark.parametrize("language", LANGUAGES)
async def test_home_assistant_loads_the_catalogs(hass, language):
    english = load("integration", "en")
    for category in ("config", "options", "entity", "exceptions", "issues"):
        loaded = await async_get_translations(hass, language, category, {DOMAIN})
        expected = {
            f"component.{DOMAIN}.{key}"
            for key in english
            if key.startswith(f"{category}.")
        }
        assert expected <= set(loaded), category


ENTITY_IDS = {
    "binary_sensor.kompromiss_room_below_lowest_allowed",
    "number.kompromiss_maximum_indoor_temperature",
    "number.kompromiss_minimum_indoor_temperature",
    "number.kompromiss_target_temperature",
    "sensor.kompromiss_actual_outdoor_temperature",
    "sensor.kompromiss_cost_versus_average_price",
    "sensor.kompromiss_indoor_temperature",
    "sensor.kompromiss_model_confidence",
    "sensor.kompromiss_mpc_computation_time",
    "sensor.kompromiss_next_plan",
    "sensor.kompromiss_plan_updated",
    "sensor.kompromiss_projected_heat",
    "sensor.kompromiss_projected_indoor_temperature",
    "sensor.kompromiss_simulated_outdoor_temperature",
    "sensor.kompromiss_status",
    "sensor.kompromiss_summary",
    "sensor.kompromiss_temperature_offset",
    "switch.kompromiss_enabled",
}


async def set_up_in(hass, language, entry):
    hass.config.language = language
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)


@pytest.mark.parametrize("language", LANGUAGES)
async def test_entities_have_translated_names_and_english_ids(hass, language):
    entry = mock_entry()
    entry.add_to_hass(hass)

    entities = await set_up_in(hass, language, entry)

    assert {entity.entity_id for entity in entities} == ENTITY_IDS
    names = load("integration", language)
    for entity in entities:
        name = names[f"entity.{entity.domain}.{entity.translation_key}.name"]
        shown = hass.states.get(entity.entity_id).attributes["friendly_name"]
        assert shown == f"Kompromiss {name}"


async def test_a_registered_entity_keeps_its_swedish_id(hass):
    entry = mock_entry()
    entry.add_to_hass(hass)
    registered = er.async_get(hass).async_get_or_create(
        "number",
        DOMAIN,
        f"{entry.entry_id}_kompromiss_target_temperature",
        config_entry=entry,
        suggested_object_id="kompromiss_maltemperatur_inne",
    )

    entities = await set_up_in(hass, "sv", entry)

    assert len(entities) == len(ENTITY_IDS)
    assert registered.entity_id in {entity.entity_id for entity in entities}
