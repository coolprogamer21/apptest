-- Store the PUSH_NOTIFICATION_API_KEY in the Supabase Vault
-- This allows the database trigger to authenticate with the edge function
SELECT vault.create_secret(
  'wnag-push-2026-Xq9Km4Fp8Zv3Lw7N',
  'PUSH_NOTIFICATION_API_KEY',
  'API key for authenticating push notification requests from database triggers'
);

-- Clear stale Web Push subscriptions that won't work with OneSignal
DELETE FROM public.push_subscriptions 
WHERE subscription->>'endpoint' IS NOT NULL;