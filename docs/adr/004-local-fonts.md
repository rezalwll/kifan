# ADR 004: Package the Persian font locally

Status: accepted.

The Vazirmatn variable font ships with the application instead of being fetched from an external service during build or page load. This makes builds deterministic, avoids a third-party request, and improves privacy.

The global font stack retains system fallbacks for resilience and uses font-display behavior supplied by the package.
