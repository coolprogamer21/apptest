

# Fix API Key Mismatch Between Vault and Edge Function

## Problem Identified

The push notification is being rejected as "Unauthorized" because there's a **mismatch between two separate secrets**:

1. **Supabase Vault** - stores `wnag-push-2026-Xq9Km4Fp8Zv3Lw7N` (used by database trigger)
2. **Edge Function secrets** - stores a different value (used by edge function to validate)

The database trigger reads the API key from the Vault and sends it in the `x-api-key` header. The edge function reads from its own environment variables to validate. These values must match.

## Solution

Update the Edge Function secret `PUSH_NOTIFICATION_API_KEY` to exactly match the vault value: `wnag-push-2026-Xq9Km4Fp8Zv3Lw7N`

## Steps

1. Update the `PUSH_NOTIFICATION_API_KEY` Edge Function secret with the exact value: `wnag-push-2026-Xq9Km4Fp8Zv3Lw7N`
2. Redeploy the edge function to pick up the new secret
3. Test the push notification flow by creating a new event

## Expected Outcome

After synchronizing the secrets:
- Database trigger sends request with key from Vault
- Edge function validates using its secret
- Keys match, authentication passes
- Push notification is sent via OneSignal

