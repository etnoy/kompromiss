"""Every language translates the same strings, and Home Assistant loads them."""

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
    for category in ("config", "options", "entity", "issues"):
        loaded = await async_get_translations(hass, language, category, {DOMAIN})
        expected = {
            f"component.{DOMAIN}.{key}"
            for key in english
            if key.startswith(f"{category}.")
        }
        assert expected <= set(loaded), category


async def test_every_entity_has_a_translated_name(hass):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    names = json.loads((CATALOGS["integration"] / "en.json").read_text())["entity"]
    entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
    assert entities
    for entity in entities:
        assert entity.translation_key in names[entity.domain], entity.entity_id
