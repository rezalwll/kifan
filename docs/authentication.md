# Authentication lifecycle

Registration creates a user with an Argon2 password hash and returns an access/refresh pair. Login performs a constant-time password verification through the hashing library. Refresh verifies the refresh secret, reloads the user, and issues a new session so deleted accounts cannot retain access.

The web provider hydrates once from local storage, validates the stored shape, and cancels queued work during unmount. Protected pages wait for hydration before redirecting, preventing a logged-in user from seeing a false sign-in transition.

Clients should retry an idempotent request at most once after refresh and clear the local session when refresh is rejected.
