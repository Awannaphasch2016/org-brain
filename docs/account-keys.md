# Account keys

What the web app shows for account keys (CD-073). A signed-in person mints a key for a tool that acts for them, such as a platform agent running the `ob` command line, and keeps it in Doppler. karant.ai keeps only the key's hash.

## Routes

All need the person's sign-in (`Authorization: Bearer <Clerk session token>`), like `GET /web/me`.

| Route | Body | Answer |
|---|---|---|
| `GET /eve/v1/web/me/keys` | | `{ keys: [Key] }`, newest first. Never a secret. |
| `POST /eve/v1/web/me/keys` | `{ name, expiresAt? }` | 201 `{ key: Key, secret }`. `secret` is the key, shown this once. |
| `POST /eve/v1/web/me/keys/:keyId/revoke` | | `{ key: Key }`. The key stops working at once. |
| `POST /eve/v1/web/me/keys/:keyId/roll` | | 201 `{ key: Key, replaces, secret }` (CD-076). A new key with the same name, so the same platform agent acting for the same person, with the same permissions; it gets the old key's lifetime from now (none if the old one had none). The old key keeps working for 24 hours, then expires; revoke it to stop it sooner. `secret` is shown this once. |

`Key` is `{ id, name, createdAt, expiresAt, revokedAt, replacedBy, status }`, where `status` is `active`, `expired` or `revoked`, and `replacedBy` is the id of the key it was rolled over to, or null.

Refusals use the usual `{ error: { code, message } }`:

- 400 `validation`: the name is not lowercase letters, digits and dashes (1 to 40, starting with a letter); the expiry is not a date, is past, or is more than 365 days away.
- 403 `permission` (reason `not_invited`): the person has no account yet.
- 404 `not_found`: no such active key on this person's account (for a roll-over: or it was already rolled over).
- 409 `conflict`: the person already has 20 active keys.

## The page

Under the person's own account, as "Keys":

- A list of their keys: name, made, expires, status, and Revoke for an active one (with a confirmation: "Anything using this key stops working at once").
- "New key": a name field (hint: the platform agent that will use it, such as `zoe`) and an optional expiry. On success, show the secret once, with Copy, and the line: "Copy this key now and save it in Doppler as `OB_KEY_<NAME>` (project karant, config platform-defaults). You won't see it again; if you lose it, revoke it and make a new one." The dialog closes only after the person ticks "I've saved it", as the Delegate agents key panel does.
- Never store the secret in the browser beyond that dialog.
- Roll over (CD-076), beside Revoke for an active key that has not been rolled over: confirm ("You'll get a new key with the same name and permissions. The old one keeps working for 24 hours."), then show the new secret once, exactly like "New key", with its Doppler line. A replaced key shows "Replaced, works until <time>" and keeps its Revoke.
- A key that expires within 7 days is marked "Expires soon" with its time, and Roll over is the suggested action. `ob` says the same in every answer that uses such a key (a `notice` in its answer).
