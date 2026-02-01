import { useEffect } from 'react';
import despia from 'despia-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook to integrate Despia SDK with OneSignal
 * Sets the OneSignal external user ID on app load when user is authenticated
 * Also records the subscription in push_subscriptions table for the edge function
 */
export const useDespia = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      // Set OneSignal player ID using Despia SDK
      // This connects the logged-in user ID with their device in OneSignal
      console.log('Setting OneSignal external user ID via Despia:', user.id);
      despia(`setonesignalplayerid://?user_id=${user.id}`);

      // Record subscription in database so edge function can find users to notify
      const recordSubscription = async () => {
        try {
          const { error } = await supabase.from('push_subscriptions').upsert({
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

          if (error) {
            console.error('Failed to record push subscription:', error);
          } else {
            console.log('Push subscription recorded for user:', user.id);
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
