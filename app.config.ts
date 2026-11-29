import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'For The Streets',
  slug: 'fts-mobile',
  scheme: 'forthestreets',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  backgroundColor: '#0D0B0A',
  platforms: ['ios', 'android'],
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.forthestreets.mobile',
    backgroundColor: '#0D0B0A',
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'Used only to search for happy hours and live specials near you. No account, no location history.',
    },
  },
  android: {
    package: 'com.forthestreets.mobile',
    backgroundColor: '#0D0B0A',
    adaptiveIcon: {
      backgroundColor: '#0D0B0A',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'],
    ...(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
      ? {
          config: {
            googleMaps: {
              apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
            },
          },
        }
      : {}),
  },
  plugins: [
    'expo-router',
    'expo-font',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#0D0B0A',
        image: './assets/icon.png',
        imageWidth: 160,
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Used only to search for happy hours and live specials near you. No account, no location history.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
