import { useEffect } from 'react';
import despia from 'despia-native';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Hook to integrate Despia SDK with OneSignal
 * Sets the OneSignal external user ID on app load when user is authenticated
 */
export const useDespia = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      // Set OneSignal player ID using Despia SDK
      // This connects the logged-in user ID with their device in OneSignal
      console.log('Setting OneSignal external user ID via Despia:', user.id);
      despia(`setonesignalplayerid://?user_id=${user.id}`);
    }
  }, [user?.id]);

  return null;
};
