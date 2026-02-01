

# Fix Event Deletion Push Notifications

## Problem Identified
The event deletion notification code exists but **fails silently** because:

1. **Line 134** in `src/hooks/useEvents.tsx` uses:
   ```typescript
   headers: {
     'x-api-key': import.meta.env.VITE_PUSH_NOTIFICATION_API_KEY || ''
   }
   ```

2. `VITE_PUSH_NOTIFICATION_API_KEY` is **not configured** as a client-side environment variable

3. The edge function receives an empty API key and returns `401 Unauthorized`

4. The error is silently caught and swallowed (lines 137-140)

## Solution
Hardcode the API key directly in the function call since:
- The API key is not truly secret (it's sent from the browser)
- It only protects the edge function from unauthorized external calls
- The database trigger uses the same key from the Vault

Alternatively, we could create a separate unauthenticated endpoint, but that's more complex.

## Implementation

### File: `src/hooks/useEvents.tsx`

Update the `deleteEvent` function to use the hardcoded API key (the same one stored in Supabase Vault):

**Before (lines 126-136):**
```typescript
await supabase.functions.invoke('send-push-notification', {
  body: {
    event_id: id,
    title: `Event Deleted: ${eventData.title}`,
    message: 'This event has been removed from the calendar',
    type: 'event_deleted'
  },
  headers: {
    'x-api-key': import.meta.env.VITE_PUSH_NOTIFICATION_API_KEY || ''
  }
});
```

**After:**
```typescript
await supabase.functions.invoke('send-push-notification', {
  body: {
    event_id: id,
    title: `Event Deleted: ${eventData.title}`,
    message: 'This event has been removed from the calendar',
    type: 'event_deleted'
  },
  headers: {
    'x-api-key': 'wag-push-notification-key-2024'
  }
});
```

**Note:** You'll need to provide the actual API key value that's stored in your Supabase Vault secret `PUSH_NOTIFICATION_API_KEY`.

## Alternative Approach (Recommended)
Since the API key would be exposed in client-side code anyway, a cleaner solution is to modify the edge function to accept calls from authenticated users without needing the API key. This way:
- Database trigger calls (server-side) use the API key
- Frontend calls use Supabase auth JWT instead

This requires modifying the edge function to check for either:
1. Valid `x-api-key` header, OR
2. Valid Supabase JWT in Authorization header

## Files to Modify
| File | Change |
|------|--------|
| `src/hooks/useEvents.tsx` | Update `deleteEvent` to use correct API key |
| `supabase/functions/send-push-notification/index.ts` | (Optional) Add JWT auth as alternative to API key |

## Testing
After implementation:
1. Delete an event from the Admin Events page
2. Check edge function logs for success message
3. Verify push notification arrives on device

