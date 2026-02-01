
## What we can confirm (from the database + logs)

- `push_subscriptions` is still **empty** (`count = 0`), so `send-push-notification` has nobody to notify and logs **“No push subscriptions found”**.
- Postgres error logs show: **“there is no unique or exclusion constraint matching the ON CONFLICT specification”** right around your testing time.
  - That error only happens when the client is sending an upsert with an `onConflict` target that **doesn’t exist as a unique constraint**.
  - Your table has `UNIQUE (user_id, subscription)` (composite), so any upsert using `onConflict: 'user_id'` will fail.

## Root cause in the codebase

Even though `useDespia.tsx` is now using the correct conflict target, **`src/hooks/useNativePushNotifications.tsx` still uses `onConflict: 'user_id'`** and also includes a changing timestamp inside the JSON subscription object.

That means:
- the upsert will error (wrong conflict target), and
- no rows get created in `push_subscriptions`,
- so push delivery can never proceed.

Additionally, `useDespia.tsx` calls `despia(...)` outside a try/catch; if `despia-native` throws in any environment, it can prevent the DB write from running. We should harden this so the DB record happens even if the Despia bridge fails.

## Implementation plan (code changes)

### 1) Fix the native subscription write (required)
**File:** `src/hooks/useNativePushNotifications.tsx`

Changes:
- Replace `onConflict: 'user_id'` with `onConflict: 'user_id,subscription'` to match the database unique constraint.
- Make the stored JSON **stable**:
  - Remove `updated_at` from inside `subscription` JSON (timestamps must not be inside JSON when JSON is part of the unique key).
  - Store timestamps only in the table’s `updated_at` column (you already have a DB trigger that updates `updated_at` on UPDATE; and defaults exist).
- Optionally include a stable device identifier:
  - We can include the `token.value` coming from Capacitor registration (it’s a stable per-device value most of the time).
  - Example JSON shape:
    - `{ enabled: true, platform: 'native', native_token: token.value }`
  - This allows multiple devices per user without breaking the unique constraint.

Implementation detail:
- Change `saveSubscriptionToDatabase()` to accept an optional `nativeToken` argument, and call it from the `'registration'` listener with the token value.
- Keep error logging very explicit (log `error.code`, `error.message`, and `error.details`).

### 2) Harden Despia linking so DB writes still happen (recommended)
**File:** `src/hooks/useDespia.tsx`

Changes:
- Wrap the `despia('setonesignalplayerid...')` call in `try/catch`.
- Ensure `recordSubscription()` runs regardless of whether the Despia bridge call succeeds.
- Log a clear success/failure message for the DB upsert so we can confirm it ran.

### 3) Ensure all other `push_subscriptions` upserts match the composite key (recommended)
**File:** `src/lib/notifications.ts`

Current behavior:
- It upserts web push subscriptions without specifying `onConflict`.
Recommended change:
- Use the same `onConflict: 'user_id,subscription'` for consistency and to avoid unexpected behavior.
- (If you want to keep OneSignal-only, we can also route web push into its own table later; not required for this fix.)

### 4) Add an in-app “Push status” debug panel (recommended, makes testing much easier)
**File:** `src/pages/Profile.tsx` (or a small component used by Profile)

Add:
- A small section that shows:
  - “Subscriptions found for your account: X”
  - List the latest subscription row(s): platform + updated time
- A “Re-link device” button that:
  - re-runs the Despia upsert (and/or the native register flow if on native)
This reduces guesswork when testing on phone.

## Verification checklist (end-to-end)

1) **Log into the Despia/native app** (the same account you expect to receive notifications).
2) If you see the “Enable Notifications” prompt, tap **Enable**.
3) Confirm the database now has rows:
   - `select count(*) from public.push_subscriptions;`
   - `select * from public.push_subscriptions order by updated_at desc limit 10;`
4) Create/update an event (as pastor).
5) Check Edge Function logs for `send-push-notification`:
   - Should change from **“No push subscriptions found”** to **“Found X subscriptions”**.
6) Confirm notification arrives on the device.

## If it still doesn’t arrive after subscriptions exist
At that point the pipeline is:
- subscriptions exist -> edge function runs -> OneSignal sends -> device receives
If subscriptions exist but delivery still fails, we’ll check:
- OneSignal external user ID mapping (device must actually be associated to the Supabase user ID)
- OneSignal response payload in edge logs (recipients count, error messages)
- whether the Despia app build you’re testing is actually loading the latest web bundle (some wrappers require rebuilding/re-publishing the app to pick up changes)

## Files that will be changed (summary)

Required:
- `src/hooks/useNativePushNotifications.tsx`

Recommended:
- `src/hooks/useDespia.tsx`
- `src/lib/notifications.ts`
- `src/pages/Profile.tsx` (debug/status UI)
