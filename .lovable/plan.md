

# Fix OneSignal Android Channel ID Error

## Problem
The push notification edge function is correctly finding subscriptions and attempting to send via OneSignal, but the API call fails with:
```
OneSignal API error: { errors: [ "Could not find android_channel_id" ] }
```

The function sends `android_channel_id: 'default'` but this channel doesn't exist in your OneSignal app configuration.

## Solution
Remove the `android_channel_id` parameter from the OneSignal API request. OneSignal will automatically use its built-in default channel when no channel is specified.

## Technical Details

### File: `supabase/functions/send-push-notification/index.ts`

**Current code (line 67-76):**
```typescript
body: JSON.stringify({
  app_id: appId,
  include_external_user_ids: externalUserIds,
  headings: { en: title },
  contents: { en: message },
  data: data,
  android_channel_id: 'default',  // <-- This causes the error
  ios_sound: 'default',
  android_sound: 'default',
}),
```

**Updated code:**
```typescript
body: JSON.stringify({
  app_id: appId,
  include_external_user_ids: externalUserIds,
  headings: { en: title },
  contents: { en: message },
  data: data,
  // Remove android_channel_id - let OneSignal use its default
  ios_sound: 'default',
  android_sound: 'default',
}),
```

## Expected Outcome
After this change:
1. The OneSignal API call will succeed (no more "Could not find android_channel_id" error)
2. Push notifications will be delivered to registered devices
3. OneSignal will use its built-in default notification channel on Android

## Verification
1. Deploy the updated edge function
2. Create or update an event
3. Check edge function logs - should show "OneSignal notification sent successfully" instead of the error
4. Confirm notification arrives on the device

