# API contract

The API publishes Swagger documentation at `/docs`. Routes use feature nouns, JSON request bodies, and consistent authentication guards. Validation errors are transport failures; missing or foreign resources use not-found semantics to avoid exposing another user's identifiers.

Clients should treat identifiers and enum values as opaque. New response fields are additive, while renamed fields or changed units require a versioned contract. Amounts are integers, ISO dates are strings, and timestamps are UTC values.

The health route is unauthenticated and intentionally contains no configuration or dependency secrets.
