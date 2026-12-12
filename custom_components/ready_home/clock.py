"""Today's date in Home Assistant's configured timezone."""

from __future__ import annotations

from datetime import date

from homeassistant.util import dt as dt_util


def local_today() -> date:
    """Return today's date in the Home Assistant time zone.

    ``date.today()`` uses the timezone of the host process, which on Core or
    Docker installs may differ from the one configured in Home Assistant. That
    would move "expires today" and the daily refresh to the wrong midnight.
    """
    return dt_util.now().date()
