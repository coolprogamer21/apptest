import { Capacitor } from '@capacitor/core';
import { useNativePushNotifications } from './useNativePushNotifications';

// Unified hook that uses native push on mobile
export const usePushNotifications = () => {
  const native = useNativePushNotifications();
  const isNative = Capacitor.isNativePlatform();

  return {
    permission: isNative ? (native.isRegistered ? 'granted' : 'default') : 'denied',
    isSubscribed: native.isRegistered,
    loading: native.loading,
    requestPermission: native.register,
    subscribe: native.register,
    unsubscribe: native.unregister,
    isNativePlatform: isNative,
  };
};
