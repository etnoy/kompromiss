"""Show Kompromiss's faults in Home Assistant's Repairs."""

from __future__ import annotations

from collections.abc import Iterable

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir

from ..const import DOMAIN
from ..issues import RULES, Issue


class IssueRepository:
    """The Repairs issues of one config entry."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._entry_id = entry_id
        self._created: set[str] = set()

    def _issue_id(self, key: str) -> str:
        return f"{key}_{self._entry_id}"

    @callback
    def sync(self, wanted: Iterable[Issue]) -> None:
        """Create or update these issues and delete the others it made."""
        keys = set()
        for issue in wanted:
            keys.add(issue.key)
            ir.async_create_issue(
                self._hass,
                DOMAIN,
                self._issue_id(issue.key),
                is_fixable=False,
                is_persistent=False,
                severity=ir.IssueSeverity(issue.severity),
                translation_key=issue.translation_key,
                translation_placeholders=issue.placeholders,
            )
        for key in self._created - keys:
            ir.async_delete_issue(self._hass, DOMAIN, self._issue_id(key))
        self._created = keys

    @callback
    def clear(self) -> None:
        """Delete every issue of this entry, also ones made before a restart."""
        for key in RULES:
            ir.async_delete_issue(self._hass, DOMAIN, self._issue_id(key))
        self._created = set()
