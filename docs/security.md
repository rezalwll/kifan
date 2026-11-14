# Security model

Passwords are hashed with Argon2 and never returned by the API. Short-lived access tokens authorize requests; refresh tokens are verified independently and rotated through the authentication service. Browser storage is treated as a recoverable session cache, not a trust boundary.

Every resource query includes the authenticated user identifier. DTO validation rejects malformed values before application code runs, and Swagger documents only public fields. Production deployments must set unique JWT secrets, terminate TLS at a trusted proxy, restrict database network access, and redact authorization headers from logs.

Dependency auditing, linting, tests, and build checks are required before release.
