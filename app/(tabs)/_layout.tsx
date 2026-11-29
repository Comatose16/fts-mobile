import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/theme/ThemeContext';
import { FONTS } from '../../src/theme/theme';
import { BoltIcon, MapIcon, MapPinIcon } from '../../src/components/Icons';

export default function TabsLayout() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textFaint,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.tabBarBorder,
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingTop: 9,
          paddingBottom: Math.max(insets.bottom, 10),
        },
        tabBarLabelStyle: {
          fontFamily: FONTS.bold,
          fontSize: 10.5,
          letterSpacing: 0.4,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Live',
          tabBarIcon: ({ color }) => (
            <BoltIcon
              size={21}
              color={typeof color === 'string' ? color : theme.textFaint}
              filled={false}
              strokeWidth={2.2}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Map',
          tabBarIcon: ({ color }) => (
            <MapIcon
              size={21}
              color={typeof color === 'string' ? color : theme.textFaint}
              strokeWidth={2.2}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="nearby"
        options={{
          title: 'Nearby',
          tabBarIcon: ({ color }) => (
            <MapPinIcon
              size={21}
              color={typeof color === 'string' ? color : theme.textFaint}
              strokeWidth={2.2}
            />
          ),
        }}
      />
    </Tabs>
  );
}
