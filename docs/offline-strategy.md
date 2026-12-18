# Offline strategy

The manifest makes Pooliva installable, but financial writes remain online-first. Cached shell assets may render navigation and explanatory states while offline; balances are never presented as freshly synchronized without a timestamp.

Future queued writes must carry a client operation identifier, preserve ordering per account, and surface conflicts instead of silently replacing server state. Sensitive API responses are excluded from shared caches.

Reconnect behavior refreshes authoritative data before enabling destructive actions.
