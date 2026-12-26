# ADR 003: Separate access and refresh credentials

Status: accepted.

Short access-token lifetime limits exposure while a separately signed refresh token supports practical sessions. Refresh always reloads the user and issues a new pair.

The client clears rejected sessions and never treats locally cached user data as authorization. Secret rotation is an operational procedure with an explicit overlap window.
