import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocation } from '../context/LocationContext';
import { useVenues } from '../context/VenuesContext';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import {
  ChevronDownIcon,
  MapPinIcon,
  MoonIcon,
  RadiusIcon,
  SunIcon,
} from './Icons';

export function TopBar() {
  const { mode, theme, toggleMode } = useTheme();
  const { locationLabel } = useLocation();
  const {
    radiusInMiles,
    activeFilter,
    openFilterSheet,
    openNeighborhoodModal,
  } = useVenues();

  const hasActiveFilter = activeFilter !== 'ALL';

  return (
    <View
      className="flex-row items-center justify-between"
      style={{ height: 44 }}
    >
      <Pressable
        onPress={openNeighborhoodModal}
        accessibilityRole="button"
        accessibilityLabel={`Current area ${locationLabel}. Change neighborhood`}
        className="flex-row items-center py-2 pr-2"
        style={{ gap: 7 }}
      >
        <MapPinIcon size={18} color={theme.accent} />
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FONTS.semibold,
            fontSize: 15,
            color: theme.textPrimary,
            maxWidth: 185,
          }}
        >
          {locationLabel}
        </Text>
        <ChevronDownIcon size={14} color={theme.textFaint} />
      </Pressable>

      <View className="flex-row items-center" style={{ gap: 8 }}>
        <Pressable
          onPress={toggleMode}
          accessibilityRole="button"
          accessibilityLabel={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}
          className="items-center justify-center rounded-full"
          style={{
            width: 34,
            height: 34,
            borderWidth: 1,
            borderColor: theme.borderStrong,
            backgroundColor: theme.surface,
          }}
        >
          {mode === 'dark' ? (
            <MoonIcon size={15} color={theme.accent} />
          ) : (
            <SunIcon size={15} color={theme.accent} />
          )}
        </Pressable>

        <Pressable
          onPress={openFilterSheet}
          accessibilityRole="button"
          accessibilityLabel={`Search radius ${radiusInMiles} miles. Open filters`}
          className="flex-row items-center rounded-full px-[13px]"
          style={{
            height: 34,
            gap: 7,
            borderWidth: 1,
            borderColor: hasActiveFilter ? theme.accentFill : theme.borderStrong,
            backgroundColor: theme.surface,
          }}
        >
          <RadiusIcon size={14} color={theme.accent} />
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 13,
              color: theme.accent,
            }}
          >
            {radiusInMiles} mi
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
