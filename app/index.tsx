import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useLocation } from '../src/context/LocationContext';
import { useTheme } from '../src/theme/ThemeContext';

export default function EntryGate() {
  const { status } = useLocation();
  const { theme } = useTheme();

  if (status === 'checking') {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: theme.bg }}
      >
        <ActivityIndicator size="small" color={theme.accentFill} />
      </View>
    );
  }

  if (status === 'unresolved') {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}
