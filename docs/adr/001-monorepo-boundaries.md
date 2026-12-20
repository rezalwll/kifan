# ADR 001: Keep delivery applications in one monorepo

Status: accepted.

The web app, API, database package, and shared wire types change together often enough to benefit from one reviewed revision and one lockfile. Workspace boundaries remain explicit so deployments can still build and scale independently.

This choice reduces contract drift without allowing the web application to import persistence code.
