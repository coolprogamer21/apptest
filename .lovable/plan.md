
## What we know (from direct verification)

1. **The DB trigger is correctly sending `x-api-key` from Vault**
   - `public.send_push_notification_trigger()` currently selects `api_key` from `vault.decrypted_secrets` and includes it in `net.http_post` headers.
   - There is exactly **1** Vault secret named `PUSH_NOTIFICATION_API_KEY`.

2. **The Edge Function is still rejecting the key**
   - A direct call to `/send-push-notification` using the Vault value returns **401 Unauthorized**.
   - That means `Deno.env.get('PUSH_NOTIFICATION_API_KEY')` inside the edge function is **not matching** what we think it is (or it contains whitespace/newline differences).

3. **The “Unauthorized push notification request” logs are real and frequent**
   - The `send-push-notification` function is receiving requests, but failing API-key auth before doing anything else.

## Likely root causes

- **Secrets not actually applied to the Edge Function runtime** (most commonly: function not redeployed after secret update, or secret updated in a different environment than the one executing).
- **Whitespace/newline mismatch** in one of:
  - the stored secret value, or
  - the incoming `x-api-key` header (less likely), or
  - the edge runtime’s environment variable.

## Fix approach (practical + reliable)

### Phase A — Make the auth check resilient to whitespace
Update all edge functions that validate `x-api-key` to compare **trimmed** values:
- `supabase/functions/send-push-notification/index.ts`
- `supabase/functions/generate-recurring-events/index.ts`
- `supabase/functions/event-reminders/index.ts` (it sends the key; we’ll also sanitize before sending)

Implementation details:
- Replace:
  - `apiKey !== expectedApiKey`
- With:
  - `apiKey?.trim() !== expectedApiKey?.trim()`
- Add a small diagnostic log only on failure (no secret printing), e.g.:
  - whether header is present
  - `apiKey.length` vs `expectedApiKey.length`
  - whether `expectedApiKey.trim().length !== expectedApiKey.length` (indicates hidden whitespace)

Why this matters:
- If your secret was saved with a trailing newline (very common), the system will **always** 401 even though “the string looks the same”.

### Phase B — Redeploy the functions that depend on `PUSH_NOTIFICATION_API_KEY`
Redeploy these edge functions so they definitely pick up the current secret:
- `send-push-notification`
- `event-reminders`
- `generate-recurring-events`

### Phase C — Validate with a controlled test (no UI involved)
After redeploy:
1. Call `/send-push-notification` via our edge-function test call using the Vault key.
   - Expected: **200** with either:
     - `{ success: true, message: 'No subscriptions to notify' }` (if no subscribers), or
     - `{ success: true, sent: ... }`
2. Call `/generate-recurring-events` with the same key.
   - Expected: **200** (or a non-auth related response), but **not 401**.

### Phase D — Validate end-to-end (real trigger)
1. Create or update an event (pastor/admin flow).
2. Confirm `send-push-notification` logs show:
   - `Notification details:` and downstream behavior
   - and **no** “Unauthorized push notification request”.

### Phase E — If it still fails after trimming + redeploy
If (and only if) we still get 401:
- We’ll rotate to a brand-new key and set it in both places in a single “atomic” change:
  1) Update Vault secret using `vault.update_secret(secret_id, ...)`
  2) Update Supabase Edge secret `PUSH_NOTIFICATION_API_KEY`
  3) Redeploy the 3 functions again
- Then re-run Phase C tests.

This avoids guesswork if the current secret state is inconsistent across environments.

## Files involved (code changes)
- `supabase/functions/send-push-notification/index.ts` (trimmed comparison + safe diagnostics)
- `supabase/functions/generate-recurring-events/index.ts` (trimmed comparison)
- `supabase/functions/event-reminders/index.ts` (sanitize key before sending; optional CORS header list update)

## Success criteria
- Direct edge-function test call succeeds (no 401) using the known key.
- Creating/updating an event triggers `send-push-notification` without “Unauthorized…”.
- Push delivery proceeds to OneSignal (or returns “No subscriptions to notify” if none exist).

## Notes / safety
- We will **not log secrets**. Diagnostics will only log booleans and lengths.
- Trimming does not reduce security in practice; it prevents invisible formatting from breaking auth.
