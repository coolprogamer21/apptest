import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications, Token, PushNotificationSchema } from '@capacitor/push-notifications';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

// OneSignal App ID - replace with your actual App ID from OneSignal dashboard
const ONESIGNAL_APP_ID = '8e048f31-bd05-4d3b-9691-c59c8a2babec';

export const useNativePushNotifications = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isNativePlatform = Capacitor.isNativePlatform();

  // Save OneSignal player ID to Supabase
  const savePlayerIdToDatabase = useCallback(async (id: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.warn('No user logged in, cannot save player ID');
        return;
      }

      const { error } = await supabase.from('push_subscriptions').upsert({
        user_id: user.id,
        subscription: { player_id: id },
      }, {
        onConflict: 'user_id',
      });

      if (error) {
        console.error('Error saving player ID:', error);
        throw error;
      }

      console.log('OneSignal player ID saved to database');
    } catch (error) {
      console.error('Failed to save player ID:', error);
    }
  }, []);

  // Remove player ID from Supabase
  const removePlayerIdFromDatabase = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('push_subscriptions')
        .delete()
        .eq('user_id', user.id);

      console.log('Player ID removed from database');
    } catch (error) {
      console.error('Failed to remove player ID:', error);
    }
  }, []);

  // Initialize push notifications using Capacitor's native push
  // Note: For full OneSignal integration, install onesignal-cordova-plugin
  const initializePushNotifications = useCallback(async () => {
    if (!isNativePlatform) {
      console.log('Not a native platform, skipping push notification setup');
      return;
    }

    try {
      // Request permission
      const permResult = await PushNotifications.requestPermissions();
      
      if (permResult.receive !== 'granted') {
        console.warn('Push notification permission not granted');
        return;
      }

      // Register for push notifications
      await PushNotifications.register();
    } catch (error) {
      console.error('Error initializing push notifications:', error);
    }
  }, [isNativePlatform]);

  // Set up listeners
  useEffect(() => {
    if (!isNativePlatform) return;

    // Registration success - save token as player_id for OneSignal compatibility
    const registrationListener = PushNotifications.addListener('registration', async (token: Token) => {
      console.log('Push registration success, token:', token.value);
      setPlayerId(token.value);
      setIsRegistered(true);
      // Store the FCM/APNs token - OneSignal will use this when properly configured
      await savePlayerIdToDatabase(token.value);
    });

    // Registration error
    const errorListener = PushNotifications.addListener('registrationError', (error) => {
      console.error('Push registration error:', error);
      setIsRegistered(false);
    });

    // Notification received while app is in foreground
    const foregroundListener = PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema) => {
        console.log('Push notification received:', notification);
        toast(notification.title || 'New Notification', {
          description: notification.body,
        });
      }
    );

    // Notification tapped
    const actionListener = PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action) => {
        console.log('Push notification action performed:', action);
        const data = action.notification.data;
        if (data?.url) {
          navigate(data.url);
        } else if (data?.event_id) {
          navigate(`/event/${data.event_id}`);
        }
      }
    );

    // Check if already registered
    const checkRegistration = async () => {
      try {
        const permStatus = await PushNotifications.checkPermissions();
        if (permStatus.receive === 'granted') {
          await initializePushNotifications();
        }
      } catch (error) {
        console.error('Error checking push notification status:', error);
      }
    };

    checkRegistration();

    // Cleanup
    return () => {
      registrationListener.then(l => l.remove());
      errorListener.then(l => l.remove());
      foregroundListener.then(l => l.remove());
      actionListener.then(l => l.remove());
    };
  }, [isNativePlatform, savePlayerIdToDatabase, navigate, initializePushNotifications]);

  // Register for push notifications
  const register = useCallback(async () => {
    if (!isNativePlatform) {
      toast.error('Push notifications require the native app');
      return false;
    }

    setLoading(true);
    try {
      await initializePushNotifications();
      toast.success('Push notifications enabled');
      return true;
    } catch (error) {
      console.error('Failed to register for push notifications:', error);
      toast.error('Failed to enable push notifications');
      return false;
    } finally {
      setLoading(false);
    }
  }, [isNativePlatform, initializePushNotifications]);

  // Unregister from push notifications
  const unregister = useCallback(async () => {
    if (!isNativePlatform) return false;

    setLoading(true);
    try {
      await PushNotifications.unregister();
      await removePlayerIdFromDatabase();
      setIsRegistered(false);
      setPlayerId(null);
      toast.success('Push notifications disabled');
      return true;
    } catch (error) {
      console.error('Failed to unregister from push notifications:', error);
      toast.error('Failed to disable push notifications');
      return false;
    } finally {
      setLoading(false);
    }
  }, [isNativePlatform, removePlayerIdFromDatabase]);

  return {
    isNativePlatform,
    isRegistered,
    playerId,
    loading,
    register,
    unregister,
  };
};
