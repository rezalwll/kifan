# API contract

The API publishes Swagger documentation at `/docs`. Routes use feature nouns, JSON request bodies, and consistent authentication guards. Validation errors are transport failures; missing or foreign resources use not-found semantics to avoid exposing another user's identifiers.

Clients should treat identifiers and enum values as opaque. New response fields are additive, while renamed fields or changed units require a versioned contract. Amounts are integers, ISO dates are strings, and timestamps are UTC values.

The health route is unauthenticated and intentionally contains no configuration or dependency secrets.

Monetary inputs use integer strings. Persian and Arabic digits and correctly grouped thousands separators are accepted. Asset quantities can have up to four decimal places. The API rounds their product with the unit price to the nearest whole currency unit, rounding halves up. The supplied asset total is optional and is never authoritative.

Account totals and transaction reports use the user's preferred currency. Transfers require different accounts in the same currency. Report totals that would lose precision as JavaScript numbers are returned as decimal strings.

Loan due days refer to UTC calendar months. The first due date is on or after the start date. A day beyond the end of a month is clipped to its final day. Schedules support 1 to 1200 installments. An edit that would replace a paid or transaction-linked installment is rejected.
