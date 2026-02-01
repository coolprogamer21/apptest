
# Fix Push Notifications with Despia Integration

## Problem
The push notification edge function works correctly, but returns "No push subscriptions found" because the `push_subscriptions` table is empty. The Despia SDK registers users with OneSignal, but nothing records this in the database.

## Current Architecture
1. **Despia SDK** (`useDespia`) sets the OneSignal external user ID when a user logs in
2. **Edge Function** looks up users in `push_subscriptions` to determine who to notify
3. **Gap**: No record is created in `push_subscriptions` when Despia registers the user

## Solution
Update `useDespia` to also create a `push_subscriptions` record when it links the user to OneSignal. This way:
- The edge function can find users to notify
- OneSignal uses the external user ID to deliver to the correct device

## Technical Changes

### File: `src/hooks/useDespia.tsx`
- Add Supabase import
- After calling `despia('setonesignalplayerid://...')`, upsert a record into `push_subscriptions`
- Store minimal subscription data indicating Despia/OneSignal is being used
- Handle errors gracefully (don't block login if subscription save fails)

### Implementation Details
```tsx
// After setting OneSignal external user ID
await supabase.from('push_subscriptions').upsert({
  user_id: user.id,
  subscription: { 
    enabled: true, 
    platform: 'despia',
    onesignal_external_id: user.id,
    updated_at: new Date().toISOString()
  },
}, {
  onConflict: 'user_id',
});
```

## Expected Outcome
1. When a user logs in on the Despia app, their user ID is set in OneSignal AND recorded in `push_subscriptions`
2. When an event is created/updated, the edge function finds users in `push_subscriptions`
3. The edge function sends to OneSignal using the user IDs as external IDs
4. OneSignal delivers notifications to the correct devices

## Testing
After the change:
1. Log into the app (Despia version)
2. Check that a record appears in `push_subscriptions` table
3. Create/update an event
4. Verify push notification is sent (no more "No subscriptions found")
