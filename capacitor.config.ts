import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.williamsportag.app',
  appName: 'williamsportag',
  webDir: 'dist',
  server: {
    url: 'https://2c4f391b-fbb0-44d6-af4f-f97d686e6fc2.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
