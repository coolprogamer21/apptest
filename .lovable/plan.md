
# Fix Push Notifications - Complete Plan

## Problem Summary

Push notifications are not triggering when creating/updating/cancelling events. After thorough investigation, I found **3 critical issues**:

---

## Issue 1: PUSH_NOTIFICATION_API_KEY Not in Supabase Vault

**What's happening:**
- The database trigger (`send_push_notification_trigger`) tries to read the API key from `vault.decrypted_secrets`
- The key exists in Edge Function secrets but NOT in the Supabase Vault
- Result: The trigger silently skips sending notifications

**Evidence:**
- Query `select name from vault.secrets` returned empty
- The trigger function checks for vault secret and warns if missing

---

## Issue 2: Push Subscription Data Format Mismatch

**What's happening:**
- Your native app (via Capacitor) stores FCM/APNs tokens in the `push_subscriptions` table
- But the send-push-notification function expects to send via OneSignal using `include_external_user_ids`
- The Despia SDK (`setonesignalplayerid`) links user IDs to OneSignal, but the subscription in the database is a Web Push subscription (not a OneSignal player ID)
- There's only 1 subscription in the database, and it's a Web Push format (with `endpoint`, `keys.auth`, `keys.p256dh`) - not a OneSignal player ID

**Evidence:**
```
subscription: {
  endpoint: "https://fcm.googleapis.com/fcm/send/...",
  keys: { auth: "...", p256dh: "..." }
}
```
This is a Web Push subscription, not what OneSignal needs.

---

## Issue 3: OneSignal App ID Mismatch in Native Hook

**What's happening:**
- The `useNativePushNotifications.tsx` file has a hardcoded OneSignal App ID: `8e048f31-bd05-4d3b-9691-c59c8a2babec`
- But your actual OneSignal App ID (which you set in secrets) is: `a96f0bbf-4172-4107-b873-67d56efade81`
- This means the native app is registering with the wrong OneSignal app

---

## Solution Plan

### Step 1: Store API Key in Supabase Vault
Run this SQL in the Supabase Dashboard (SQL Editor):

```sql
SELECT vault.create_secret(
  'YOUR_PUSH_NOTIFICATION_API_KEY_VALUE',
  'PUSH_NOTIFICATION_API_KEY',
  'API key for authenticating push notification requests from database triggers'
);
```

Replace `YOUR_PUSH_NOTIFICATION_API_KEY_VALUE` with a secure random string (I'll generate one for you).

Also update the Edge Function secret to use the same value.

### Step 2: Update OneSignal App ID in Native Hook
Update `src/hooks/useNativePushNotifications.tsx` to use the correct OneSignal App ID:
- Change from: `8e048f31-bd05-4d3b-9691-c59c8a2babec`
- Change to: `a96f0bbf-4172-4107-b873-67d56efade81`

### Step 3: Fix Push Subscription Storage for Native Apps
The native app should NOT be saving Web Push subscriptions. Instead, it should:
1. Register with OneSignal via Despia SDK
2. Save the Supabase user ID to link with OneSignal's external user ID
3. NOT save FCM tokens directly to the database

Update `useNativePushNotifications.tsx` to:
- Remove the Web Push token storage logic
- Keep only the Despia `setonesignalplayerid` integration
- Store a simple record in `push_subscriptions` indicating the user has notifications enabled (for filtering purposes)

### Step 4: Clear Stale Subscriptions
Remove the old Web Push subscription data that won't work with OneSignal:

```sql
DELETE FROM public.push_subscriptions 
WHERE subscription->>'endpoint' IS NOT NULL;
```

### Step 5: Re-register Devices
After deploying the fixes:
1. Users need to re-open the app
2. The Despia SDK will link their user ID to OneSignal
3. Push notifications will route through OneSignal to their devices

---

## Technical Details

### Generated PUSH_NOTIFICATION_API_KEY
I'll generate a secure 32-character key for you:
`wnag-push-2026-Xq9Km4Fp8Zv3Lw7N`

This will be used both in the Vault and in Edge Function secrets.

### Files to Modify
1. **src/hooks/useNativePushNotifications.tsx** - Fix OneSignal App ID and subscription logic
2. **Database migration** - Add API key to vault
3. **Edge Function secret** - Update PUSH_NOTIFICATION_API_KEY to match vault value

### Testing After Implementation
1. Create a new event as pastor
2. Check edge function logs for `send-push-notification`
3. Verify OneSignal dashboard shows notification was sent
4. Confirm push notification appears on device
