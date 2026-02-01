
## What’s happening (root cause)

Your `send-push-notification` edge function is now authenticating correctly, but it can’t find any rows in `push_subscriptions`, so it logs **“No push subscriptions found”** and has nobody to notify.

We found the reason your new Despia upsert isn’t creating rows:

1) **Database constraint mismatch**
- `push_subscriptions` was created with `UNIQUE(user_id, subscription)` (composite unique).
- Your code uses:
  - `upsert(..., { onConflict: 'user_id' })`
- Because there is **no unique constraint on `user_id` alone**, Postgres rejects the upsert (it can’t target that conflict), so **no row is inserted**.

2) **The `subscription` JSON changes every login**
- You’re currently putting `updated_at: new Date().toISOString()` **inside the JSON**.
- Even if we changed `onConflict` to `user_id,subscription`, the JSON would be different every time, so it would never “conflict” and would create new rows (or fail uniqueness depending on shape).

Result: table stays empty → edge function prints “No push subscriptions found”.

---

## Implementation approach (minimal + reliable)

### A) Fix Despia subscription recording (required)
Update `src/hooks/useDespia.tsx` so it:
- Builds a **stable** subscription object (no timestamps inside JSON)
- Uses an upsert conflict target that matches the DB: **`user_id,subscription`**
- Optionally sets the table column `updated_at` (top-level column), not inside JSON

Proposed stored JSON shape (stable):
```ts
{
  enabled: true,
  platform: 'despia',
  onesignal_external_id: user.id
}
```

And use:
- `onConflict: 'user_id,subscription'`

This will make the write **idempotent** (safe to call repeatedly).

### B) Prevent duplicate sends if multiple rows ever exist (recommended)
In `supabase/functions/send-push-notification/index.ts`:
- Deduplicate `externalUserIds` using a `Set` before sending to OneSignal
- Optionally ignore disabled rows (if `subscription.enabled === false`)

This prevents accidental multiple notifications to the same user if they end up with more than one row (multiple devices or historical rows).

### C) Make sure users actually receive the updated code (recommended)
Your custom `public/sw.js` uses **cache-first for scripts**, and `CACHE_NAME` is hardcoded to `williamsport-ag-v1`. This can cause phones/installed PWAs to keep running an old bundle after you “fix” code.

To avoid “I fixed it but it’s still not working” caused by stale caching, we should do one of:
- Option 1 (cleanest): remove the custom SW registration and rely on `vite-plugin-pwa` auto-update behavior
- Option 2 (smaller change): change the SW strategy for JS/CSS to “network-first” or “stale-while-revalidate”, and/or bump cache versioning so updates actually propagate

---

## Step-by-step work (what I will change)

1) **`src/hooks/useDespia.tsx`**
   - Replace `onConflict: 'user_id'` with `onConflict: 'user_id,subscription'`
   - Remove `updated_at` from the JSON payload
   - (Optional) set the row’s `updated_at` column to `new Date().toISOString()` so we can see “last linked” time in DB
   - Keep the logging so we can confirm success/failure quickly

2) **`supabase/functions/send-push-notification/index.ts`** (recommended)
   - Deduplicate `externalUserIds` before calling OneSignal
   - Optionally filter out disabled subscriptions

3) **Service worker update strategy** (recommended)
   - Decide between:
     - (Preferred) using only VitePWA-generated SW, removing custom `sw.js` registration, OR
     - Adjusting `public/sw.js` so JS/CSS aren’t permanently cached and updates can roll out reliably

---

## How we’ll verify (end-to-end)

1) Log into the app (Despia build) with a test user.
2) Confirm the table now has a row:
   - `push_subscriptions` should show `user_id = <that user id>` and a JSON `subscription` with `platform: "despia"`.
3) Create/update an event as pastor.
4) Check edge logs:
   - Should change from **“No push subscriptions found”** to **“Found X subscriptions”** and then show OneSignal send results.
5) Confirm notification arrives on the device (and/or appears in OneSignal delivery logs).

---

## Notes / edge cases

- If you test from a phone/installed PWA and it still won’t update, it’s likely the **service worker cache**. The SW fix (section C) will prevent that going forward.
- The database schema supports multiple devices per user via `UNIQUE(user_id, subscription)`. Our Despia record is “one per user” unless we later add a real device identifier into the JSON.

---

## Files involved
- Required: `src/hooks/useDespia.tsx`
- Recommended: `supabase/functions/send-push-notification/index.ts`
- Recommended (if stale updates are happening): `public/sw.js`, `src/lib/notifications.ts`, and/or `vite.config.ts`
