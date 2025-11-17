-- Create event_category enum
create type public.event_category as enum ('Worship', 'Study', 'Youth', 'Fellowship', 'Outreach');

-- Create event_status enum
create type public.event_status as enum ('active', 'cancelled', 'completed');

-- Create events table
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  date date not null,
  time time not null,
  location text not null,
  category event_category not null,
  attendee_count integer,
  status event_status not null default 'active',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Enable RLS on events
alter table public.events enable row level security;

-- Create notification_type enum
create type public.notification_type as enum ('event_created', 'event_updated', 'event_cancelled', 'event_reminder');

-- Create notifications table
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  event_id uuid references public.events(id) on delete cascade not null,
  title text not null,
  message text not null,
  type notification_type not null,
  read boolean not null default false,
  created_at timestamp with time zone not null default now()
);

-- Enable RLS on notifications
alter table public.notifications enable row level security;

-- Create notification_preferences table
create table public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  event_created boolean not null default true,
  event_updated boolean not null default true,
  event_cancelled boolean not null default true,
  event_reminder boolean not null default true,
  reminder_time interval not null default '1 hour',
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Enable RLS on notification_preferences
alter table public.notification_preferences enable row level security;

-- RLS Policies for events
create policy "Everyone can view active events"
  on public.events
  for select
  using (status = 'active');

create policy "Pastors can manage all events"
  on public.events
  for all
  using (public.has_role(auth.uid(), 'pastor'));

-- RLS Policies for notifications
create policy "Users can view their own notifications"
  on public.notifications
  for select
  using (auth.uid() = user_id);

create policy "Users can update their own notifications"
  on public.notifications
  for update
  using (auth.uid() = user_id);

create policy "Users can delete their own notifications"
  on public.notifications
  for delete
  using (auth.uid() = user_id);

create policy "System can create notifications"
  on public.notifications
  for insert
  with check (true);

-- RLS Policies for notification_preferences
create policy "Users can view their own preferences"
  on public.notification_preferences
  for select
  using (auth.uid() = user_id);

create policy "Users can manage their own preferences"
  on public.notification_preferences
  for all
  using (auth.uid() = user_id);

-- Create function to create notification preference on user signup
create or replace function public.create_notification_preferences()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notification_preferences (user_id)
  values (new.id);
  return new;
end;
$$;

-- Trigger to create notification preferences
create trigger on_user_created_notification_prefs
  after insert on auth.users
  for each row execute function public.create_notification_preferences();

-- Trigger to update updated_at on events
create trigger update_events_updated_at
  before update on public.events
  for each row
  execute function public.update_updated_at_column();

-- Trigger to update updated_at on notification_preferences
create trigger update_notification_preferences_updated_at
  before update on public.notification_preferences
  for each row
  execute function public.update_updated_at_column();

-- Function to create notifications for event changes
create or replace function public.notify_event_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  notification_title text;
  notification_message text;
  notification_type notification_type;
  user_record record;
begin
  -- Determine notification type and message
  if TG_OP = 'INSERT' then
    notification_type := 'event_created';
    notification_title := 'New Event: ' || new.title;
    notification_message := 'A new event has been added to the calendar';
  elsif TG_OP = 'UPDATE' then
    if new.status = 'cancelled' and old.status != 'cancelled' then
      notification_type := 'event_cancelled';
      notification_title := 'Event Cancelled: ' || new.title;
      notification_message := 'This event has been cancelled';
    else
      notification_type := 'event_updated';
      notification_title := 'Event Updated: ' || new.title;
      notification_message := 'Event details have been updated';
    end if;
  else
    return new;
  end if;

  -- Create notifications for all users with appropriate preferences
  for user_record in 
    select np.user_id
    from notification_preferences np
    where (
      (notification_type = 'event_created' and np.event_created = true) or
      (notification_type = 'event_updated' and np.event_updated = true) or
      (notification_type = 'event_cancelled' and np.event_cancelled = true)
    )
  loop
    insert into notifications (user_id, event_id, title, message, type)
    values (
      user_record.user_id,
      new.id,
      notification_title,
      notification_message,
      notification_type
    );
  end loop;

  return new;
end;
$$;

-- Trigger to create notifications on event changes
create trigger on_event_change
  after insert or update on public.events
  for each row
  execute function public.notify_event_change();

-- Enable realtime for events table
alter publication supabase_realtime add table public.events;
alter table public.events replica identity full;

-- Enable realtime for notifications table
alter publication supabase_realtime add table public.notifications;
alter table public.notifications replica identity full;