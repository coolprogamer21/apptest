import { useState, useEffect } from 'react';
import { isOnline as checkOnline } from '@/lib/notifications';

export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(checkOnline());

  useEffect(() => {
    const handleOnline = () => {
      console.log('App is online');
      setIsOnline(true);
    };

    const handleOffline = () => {
      console.log('App is offline');
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
};
