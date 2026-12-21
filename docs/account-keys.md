# Account keys

What the web app shows for account keys (CD-073). A signed-in person mints a key for a tool that acts for them, such as a platform agent running the `ob` command line, and keeps it in Doppler. karant.ai keeps only the key's hash.

## Routes

All need the person's sign-in (`Authorization: Bearer <Clerk session token>`), like `GET /web/me`.

| Route | Body | Answer |
|---|---|---|
| `GET /eve/v1/web/me/keys` | | `{ keys: [Key] }`, newest first. Never a secret. |
| `POST /eve/v1/web/me/keys` | `{ name, expiresAt? }` | 201 `{ key: Key, secret }`. `secret` is the key, shown this once. |
| `POST /eve/v1/web/me/keys/:keyId/revoke` | | `{ key: Key }`. The key stops working at once. |

`Key` is `{ id, name, createdAt, expiresAt, revokedAt, status }`, where `status` is `active`, `expired` or `revoked`.

Refusals use the usual `{ error: { code, message } }`:

- 400 `validation`: the name is not lowercase letters, digits and dashes (1 to 40, starting with a letter); the expiry is not a date, is past, or is more than 365 days away.
- 403 `permission` (reason `not_invited`): the person has no account yet.
- 404 `not_found`: no such active key on this person's account.
- 409 `conflict`: the person already has 20 active keys.

## The page

Under the person's own account, as "Keys":

- A list of their keys: name, made, expires, status, and Revoke for an active one (with a confirmation: "Anything using this key stops working at once").
- "New key": a name field (hint: the platform agent that will use it, such as `zoe`) and an optional expiry. On success, show the secret once, with Copy, and the line: "Copy this key now and save it in Doppler as `OB_KEY_<NAME>` (project karant, config platform-defaults). You won't see it again; if you lose it, revoke it and make a new one." The dialog closes only after the person ticks "I've saved it", as the Delegate agents key panel does.
- Never store the secret in the browser beyond that dialog.
