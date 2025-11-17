import { useState, useEffect } from 'react';
import { 
  requestNotificationPermission, 
  subscribeToPushNotifications, 
  unsubscribeFromPushNotifications,
  getNotificationPermission,
  NotificationPermission
} from '@/lib/notifications';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const usePushNotifications = () => {
  const { user } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check current permission status
    setPermission(getNotificationPermission());
    
    // Check if already subscribed
    checkSubscriptionStatus();
  }, []);

  const checkSubscriptionStatus = async () => {
    if (!('serviceWorker' in navigator)) return;
    
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setIsSubscribed(!!subscription);
    } catch (error) {
      console.error('Failed to check subscription status:', error);
    }
  };

  const requestPermission = async () => {
    setLoading(true);
    try {
      const result = await requestNotificationPermission();
      setPermission(result);
      
      if (result === 'granted') {
        toast.success('Notifications enabled');
        return true;
      } else if (result === 'denied') {
        toast.error('Notification permission denied');
        return false;
      }
      return false;
    } catch (error) {
      console.error('Failed to request permission:', error);
      toast.error('Failed to enable notifications');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const subscribe = async () => {
    if (!user) {
      toast.error('You must be logged in to enable notifications');
      return false;
    }

    if (permission !== 'granted') {
      const granted = await requestPermission();
      if (!granted) return false;
    }

    setLoading(true);
    try {
      const subscription = await subscribeToPushNotifications();
      
      if (subscription) {
        // Save subscription to database
        const subscriptionJSON = subscription.toJSON();
        const { error } = await supabase
          .from('push_subscriptions')
          .upsert([{
            user_id: user.id,
            subscription: JSON.parse(JSON.stringify(subscriptionJSON)) as any,
          }], {
            onConflict: 'user_id,subscription'
          });

        if (error) {
          console.error('Failed to save subscription:', error);
          toast.error('Failed to save notification settings');
          return false;
        }

        setIsSubscribed(true);
        toast.success('Push notifications enabled');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to subscribe:', error);
      toast.error('Failed to enable push notifications');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const unsubscribe = async () => {
    if (!user) return false;

    setLoading(true);
    try {
      const success = await unsubscribeFromPushNotifications();
      
      if (success) {
        // Remove subscription from database
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        
        if (subscription) {
          const subscriptionJSON = subscription.toJSON();
          await supabase
            .from('push_subscriptions')
            .delete()
            .eq('user_id', user.id)
            .eq('subscription', JSON.parse(JSON.stringify(subscriptionJSON)) as any);
        }

        setIsSubscribed(false);
        toast.success('Push notifications disabled');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to unsubscribe:', error);
      toast.error('Failed to disable push notifications');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    permission,
    isSubscribed,
    loading,
    requestPermission,
    subscribe,
    unsubscribe
  };
};
