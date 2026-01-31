import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.weborange.app',
  appName: 'Web Orange',
  webDir: 'dist',
  server: {
    // For development, use the backend URL
    // In production, the app is self-contained
    url: process.env.NODE_ENV === 'development'
      ? 'http://localhost:5173'
      : undefined,
    cleartext: true,
  },
  ios: {
    contentInset: 'automatic',
    scheme: 'Web Orange',
    preferredContentMode: 'mobile',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#ffffff',
      showSpinner: false,
    },
    StatusBar: {
      style: 'default',
    },
  },
}

export default config
