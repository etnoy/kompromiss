"""Register the bundled admin panel through HA's custom-panel contract."""

import asyncio
import hashlib
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN


def _asset_version(frontend_path: Path) -> str:
    """Return a content-based URL namespace for the complete frontend bundle."""
    digest = hashlib.sha256()
    for path in sorted(frontend_path.rglob("*")):
        if path.is_file():
            digest.update(path.relative_to(frontend_path).as_posix().encode())
            digest.update(path.read_bytes())
    return digest.hexdigest()[:16]


async def async_register_panel(hass: HomeAssistant, entry_id: str) -> None:
    data = hass.data.setdefault(DOMAIN, {})
    async with data.setdefault("panel_lock", asyncio.Lock()):
        await _async_register_panel(hass, entry_id, data)


async def _async_register_panel(hass: HomeAssistant, entry_id: str, data: dict) -> None:
    entries = data.setdefault("panel_entries", set())
    if DOMAIN in hass.data.get(frontend.DATA_PANELS, {}):
        entries.add(entry_id)
        return
    frontend_path = Path(__file__).parent / "frontend" / "dist"
    version = await hass.async_add_executor_job(_asset_version, frontend_path)
    # Sent with every snapshot so a page still running an older bundle, as
    # after an update and restart, knows to reload.
    data["panel_version"] = version
    asset_url = f"/kompromiss_static/{version}"
    registered_paths = data.setdefault("static_registered_paths", set())
    if asset_url not in registered_paths:
        await hass.http.async_register_static_paths(
            [StaticPathConfig(asset_url, str(frontend_path), True)]
        )
        # HA's static-route API has no unregister operation. Keep each
        # configuration-free, content-versioned asset route for panel reloads.
        registered_paths.add(asset_url)
    # Load the dashboard card on every page, so it is in the card picker
    # without adding a resource by hand. The loader is small and imports the
    # rest only when a dashboard shows the card.
    card_url = f"{asset_url}/kompromiss-card.js"
    frontend.add_extra_js_url(hass, card_url)
    data["card_url"] = card_url
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=DOMAIN,
        webcomponent_name="kompromiss-panel",
        # No sidebar entry. config_panel_domain puts an "Open Kompromiss"
        # button on the integration's page under Devices & services instead.
        # A content hash keeps the entry module and relative imports on one
        # bundle, with a new URL whenever any shipped asset changes.
        module_url=f"{asset_url}/kompromiss-panel.js",
        require_admin=True,
        config_panel_domain=DOMAIN,
    )
    entries.add(entry_id)


@callback
def async_remove_panel(hass: HomeAssistant, entry_id: str, *, removing=False) -> None:
    entries = hass.data.get(DOMAIN, {}).get("panel_entries", set())
    entries.discard(entry_id)
    # Unregistering during a reload makes HA navigate away and destroy drafts.
    # Keep discovery/retry available until the last configured entry is removed.
    configured = any(
        not removing or entry.entry_id != entry_id
        for entry in hass.config_entries.async_entries(DOMAIN)
    )
    if (
        not entries
        and not configured
        and DOMAIN in hass.data.get(frontend.DATA_PANELS, {})
    ):
        frontend.async_remove_panel(hass, DOMAIN)
        if card_url := hass.data.get(DOMAIN, {}).pop("card_url", None):
            frontend.remove_extra_js_url(hass, card_url)
