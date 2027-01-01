import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kazeternal.app',
  appName: 'Kazeternal',
  webDir: 'dist',
  backgroundColor: '#111216',
  android: { backgroundColor: '#111216', allowMixedContent: false },
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      backgroundColor: '#111216',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: { style: 'DARK', backgroundColor: '#111216', overlaysWebView: false },
    Keyboard: { resize: 'body', resizeOnFullScreen: true },
  },
};

export default config;
