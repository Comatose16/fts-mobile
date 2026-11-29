import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import type { SpecialFilter } from '../types/api';
import {
  getContextualEmptyCopy,
  getNextWiderRadius,
} from '../utils/specials';
import { EmptyGlassGraphic, MapPinIcon, RadiusIcon } from './Icons';

interface EmptyLiveStateProps {
  radiusInMiles: number;
  nearbyCount: number;
  activeFilter: SpecialFilter;
  totalLiveBeforeFilter: number;
  now: Date;
  onWidenRadius: (nextRadius: number) => void;
  onClearFilter: () => void;
  onBrowseNearby: () => void;
}

export function EmptyLiveState({
  radiusInMiles,
  nearbyCount,
  activeFilter,
  totalLiveBeforeFilter,
  now,
  onWidenRadius,
  onClearFilter,
  onBrowseNearby,
}: EmptyLiveStateProps) {
  const { theme } = useTheme();
  const nextRadius = getNextWiderRadius(radiusInMiles);
  const canWiden = nextRadius > radiusInMiles;
  const filteredOut = activeFilter !== 'ALL' && totalLiveBeforeFilter > 0;

  return (
    <View className="flex-1 justify-between px-6 pb-6 pt-2">
      {/* Center graphic + copy */}
      <View className="flex-1 items-center justify-center px-2">
        <EmptyGlassGraphic theme={theme} />

        <Text
          className="text-center"
          style={{
            marginTop: 20,
            fontFamily: FONTS.display,
            fontSize: 27,
            lineHeight: 30,
            letterSpacing: 0.3,
            color: theme.textPrimary,
          }}
        >
          {filteredOut
            ? 'NO MATCHING SPOTS\nWITH THIS FILTER'
            : 'NOTHING POURING\nRIGHT NOW'}
        </Text>

        <Text
          className="text-center"
          style={{
            marginTop: 12,
            fontFamily: FONTS.regular,
            fontSize: 15,
            lineHeight: 22.5,
            color: theme.textMuted,
          }}
        >
          {filteredOut
            ? `There ${totalLiveBeforeFilter === 1 ? 'is 1 live spot' : `are ${totalLiveBeforeFilter} live spots`} within ${radiusInMiles} miles — clear your filter to see them all.`
            : getContextualEmptyCopy(now)}
        </Text>
      </View>

      {/* Real Action Buttons */}
      <View style={{ gap: 11 }}>
        {filteredOut ? (
          <Pressable
            onPress={onClearFilter}
            accessibilityRole="button"
            className="flex-row items-center justify-center rounded-[14px]"
            style={{
              height: 54,
              gap: 9,
              backgroundColor: theme.accentFill,
            }}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 16,
                color: theme.accentInk,
              }}
            >
              Show all {totalLiveBeforeFilter} live{' '}
              {totalLiveBeforeFilter === 1 ? 'spot' : 'spots'}
            </Text>
          </Pressable>
        ) : canWiden ? (
          <Pressable
            onPress={() => onWidenRadius(nextRadius)}
            accessibilityRole="button"
            className="flex-row items-center justify-center rounded-[14px]"
            style={{
              height: 54,
              gap: 9,
              backgroundColor: theme.accentFill,
            }}
          >
            <RadiusIcon size={17} color={theme.accentInk} strokeWidth={2.4} />
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 16,
                color: theme.accentInk,
              }}
            >
              Widen to {nextRadius} miles
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onBrowseNearby}
          accessibilityRole="button"
          className="flex-row items-center justify-center rounded-[14px]"
          style={{
            height: 54,
            gap: 9,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <MapPinIcon size={17} color={theme.accent} strokeWidth={2.2} />
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 16,
              color: theme.textPrimary,
            }}
          >
            {nearbyCount > 0
              ? `Browse all ${nearbyCount} ${nearbyCount === 1 ? 'spot' : 'spots'} nearby`
              : 'Browse all spots nearby'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
