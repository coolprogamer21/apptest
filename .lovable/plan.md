

# Add Push Notification for Event Deletion

## Current State
The push notification system currently triggers on:
- **INSERT** (event_created) - via database trigger
- **UPDATE** (event_updated / event_cancelled) - via database trigger

It does NOT trigger on **DELETE** because:
1. The database trigger only handles `INSERT` and `UPDATE` operations
2. DELETE operations don't have a `NEW` record to reference (the row is gone)

## Solution Approach
Since database triggers for DELETE don't have access to `NEW`, we need to handle deletion notifications **from the frontend** before deleting the event.

### Changes Required

#### 1. Add `event_deleted` notification type
**File:** `supabase/functions/send-push-notification/index.ts`

- Add `'event_deleted'` to the `notificationTypes` array
- The edge function already handles dynamic types via the switch statement, so it will work once added

#### 2. Update notification preferences table (optional but recommended)
Add a new column `event_deleted` to `notification_preferences` so users can control this preference. For now, we can reuse `event_cancelled` preference or default to enabled.

#### 3. Call push notification before deletion
**File:** `src/hooks/useEvents.tsx`

Modify `deleteEvent()` to:
1. First fetch the event details (title) before deletion
2. Call the push notification edge function with type `event_deleted`
3. Then delete the event

```typescript
const deleteEvent = async (id: string) => {
  try {
    // 1. Get event details before deletion
    const { data: eventData } = await getEventById(id);
    
    // 2. Send push notification about deletion
    if (eventData) {
      await supabase.functions.invoke('send-push-notification', {
        body: {
          event_id: id,
          title: `Event Deleted: ${eventData.title}`,
          message: 'This event has been removed from the calendar',
          type: 'event_deleted'
        }
      });
    }
    
    // 3. Delete the event
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) throw error;
    
    toast.success("Event deleted successfully!");
    return { error: null };
  } catch (error: any) {
    // ...
  }
};
```

## Files to Modify

1. **`supabase/functions/send-push-notification/index.ts`**
   - Add `'event_deleted'` to `notificationTypes` array
   - Add case for `event_deleted` in preference filtering (can fallback to `event_cancelled`)

2. **`src/hooks/useEvents.tsx`**
   - Update `deleteEvent()` to fetch event details and send notification before deletion

3. **`supabase/migrations/[new].sql`** (optional)
   - Add `event_deleted` column to `notification_preferences` table

## Why This Approach?

- Database DELETE triggers can't access the deleted row's data in a useful way
- Calling the notification from the frontend before deletion ensures we have the event title and details
- Uses the existing push notification infrastructure
- Matches the pattern used for other notification types

