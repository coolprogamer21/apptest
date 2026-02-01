import { useEffect } from 'react';
import despia from 'despia-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

// Stable subscription object for Despia/OneSignal integration
// This shape MUST remain constant to match the composite unique constraint (user_id, subscription)
const createDespiaSubscription = (userId: string) => ({
  enabled: true,
  platform: 'despia',
  onesignal_external_id: userId,
});

/**
 * Hook to integrate Despia SDK with OneSignal
 * Sets the OneSignal external user ID on app load when user is authenticated
 * Also records the subscription in push_subscriptions table for the edge function
 */
export const useDespia = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      // Try to set OneSignal player ID using Despia SDK (wrapped in try/catch so DB write always happens)
      try {
        console.log('Setting OneSignal external user ID via Despia:', user.id);
        despia(`setonesignalplayerid://?user_id=${user.id}`);
      } catch (despiaError) {
        console.warn('Despia bridge call failed (non-fatal):', despiaError);
      }

      // Record subscription in database so edge function can find users to notify
      // This runs regardless of whether Despia bridge succeeded
      const recordSubscription = async () => {
        try {
          // Use a stable subscription object (no timestamps inside JSON)
          // This allows the composite unique constraint (user_id, subscription) to work correctly
          const subscription = createDespiaSubscription(user.id);
          
          const { error } = await supabase.from('push_subscriptions').upsert({
            user_id: user.id,
            subscription: subscription,
            updated_at: new Date().toISOString(), // Set the column, not inside JSON
          }, {
            onConflict: 'user_id,subscription', // Must match the composite unique constraint
          });

          if (error) {
            console.error('Failed to record push subscription:', error.message, error.code, error.details);
          } else {
            console.log('Push subscription recorded successfully for user:', user.id);
          }
        } catch (err) {
          console.error('Error recording push subscription:', err);
        }
      };

      recordSubscription();
    }
  }, [user?.id]);

  return null;
};
