import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVenues } from '../context/VenuesContext';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import type { SpecialFilter } from '../types/api';
import { filterLiveVenues } from '../utils/specials';
import { BoltIcon, MoonIcon, SunIcon } from './Icons';

const FILTER_OPTIONS: {
  id: SpecialFilter;
  label: string;
  urgent?: boolean;
}[] = [
  { id: 'ALL', label: 'Everything' },
  { id: 'HAPPY_HOUR', label: 'Happy hour' },
  { id: 'SPECIAL', label: 'Specials' },
  { id: 'ENDING_SOON', label: 'Ending soon', urgent: true },
];

export function FilterBottomSheet() {
  const { mode, theme, setMode } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    radiusInMiles,
    setRadiusInMiles,
    activeFilter,
    setActiveFilter,
    liveVenues,
    now,
    isFilterSheetOpen,
    closeFilterSheet,
  } = useVenues();

  const [draftRadius, setDraftRadius] = useState<number>(radiusInMiles);
  const [draftFilter, setDraftFilter] = useState<SpecialFilter>(activeFilter);

  useEffect(() => {
    if (isFilterSheetOpen) {
      setDraftRadius(radiusInMiles);
      setDraftFilter(activeFilter);
    }
  }, [isFilterSheetOpen, radiusInMiles, activeFilter]);

  const previewCount = useMemo(
    () => filterLiveVenues(liveVenues, draftFilter, now).length,
    [liveVenues, draftFilter, now]
  );

  const radiusChanged = draftRadius !== radiusInMiles;

  const handleApply = () => {
    setActiveFilter(draftFilter);
    if (radiusChanged) {
      setRadiusInMiles(draftRadius);
    }
    closeFilterSheet();
  };

  return (
    <Modal
      visible={isFilterSheetOpen}
      transparent
      animationType="slide"
      onRequestClose={closeFilterSheet}
    >
      <View className="flex-1 justify-end">
        {/* Dimmed backdrop */}
        <Pressable
          onPress={closeFilterSheet}
          className="absolute inset-0"
          style={{ backgroundColor: theme.sheetBackdrop }}
        />

        {/* Sheet body */}
        <View
          className="rounded-t-[24px] px-6 pt-3"
          style={{
            backgroundColor: theme.surface,
            borderTopWidth: 1,
            borderTopColor: theme.borderStrong,
            paddingBottom: Math.max(insets.bottom + 18, 32),
          }}
        >
          {/* Drag handle */}
          <View
            className="self-center rounded-full"
            style={{
              width: 38,
              height: 4,
              backgroundColor: theme.handleBar,
              marginBottom: 22,
            }}
          />

          {/* Search Radius */}
          <View className="flex-row items-baseline justify-between">
            <Text
              style={{
                fontFamily: FONTS.display,
                fontSize: 24,
                letterSpacing: 0.5,
                color: theme.textPrimary,
              }}
            >
              SEARCH RADIUS
            </Text>
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 15,
                color: theme.accent,
              }}
            >
              {draftRadius} {draftRadius === 1 ? 'mile' : 'miles'}
            </Text>
          </View>

          <View style={{ marginTop: 18 }}>
            <Slider
              minimumValue={1}
              maximumValue={100}
              step={1}
              value={draftRadius}
              onValueChange={(val) => setDraftRadius(Math.round(val))}
              minimumTrackTintColor={theme.accentFill}
              maximumTrackTintColor={theme.sliderTrack}
              thumbTintColor={theme.sliderThumb}
            />
            <View className="mt-2 flex-row justify-between">
              {['1 mi', '10', '25', '50', '100 mi'].map((tick) => (
                <Text
                  key={tick}
                  style={{
                    fontFamily: FONTS.semibold,
                    fontSize: 11.5,
                    color: theme.textFaint,
                  }}
                >
                  {tick}
                </Text>
              ))}
            </View>
          </View>

          {/* Client-side Type / Urgency Tier Chips */}
          <View style={{ marginTop: 28 }}>
            <View className="flex-row items-center" style={{ gap: 8 }}>
              <Text
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 15,
                  letterSpacing: 1.2,
                  color: theme.textPrimary,
                }}
              >
                SHOW
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 12,
                  color: theme.textFaint,
                }}
              >
                — filtered on the phone
              </Text>
            </View>

            <View
              className="flex-row flex-wrap"
              style={{ gap: 8, marginTop: 14 }}
            >
              {FILTER_OPTIONS.map((option) => {
                const selected = draftFilter === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setDraftFilter(option.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className="flex-row items-center rounded-full px-4"
                    style={{
                      height: 40,
                      gap: 6,
                      backgroundColor: selected
                        ? theme.accentFill
                        : theme.surfaceRaised,
                      borderWidth: 1,
                      borderColor: selected ? theme.accentFill : theme.border,
                    }}
                  >
                    {option.urgent ? (
                      <BoltIcon
                        size={11}
                        color={selected ? theme.accentInk : theme.urgent}
                        filled
                      />
                    ) : null}
                    <Text
                      style={{
                        fontFamily: selected ? FONTS.bold : FONTS.semibold,
                        fontSize: 13.5,
                        color: selected ? theme.accentInk : theme.textSecondary,
                      }}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Appearance Toggle (Manual Dark / Light) */}
          <View
            style={{
              marginTop: 28,
              paddingTop: 22,
              borderTopWidth: 1,
              borderTopColor: theme.borderSubtle,
            }}
          >
            <Text
              style={{
                fontFamily: FONTS.display,
                fontSize: 15,
                letterSpacing: 1.2,
                color: theme.textPrimary,
              }}
            >
              APPEARANCE
            </Text>

            <View
              className="flex-row rounded-[12px] p-1"
              style={{
                gap: 4,
                marginTop: 14,
                backgroundColor: theme.tabBarBg,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <Pressable
                onPress={() => setMode('light')}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === 'light' }}
                className="flex-1 flex-row items-center justify-center rounded-[9px]"
                style={{
                  height: 40,
                  gap: 7,
                  backgroundColor:
                    mode === 'light' ? theme.accentFill : 'transparent',
                }}
              >
                <SunIcon
                  size={15}
                  color={mode === 'light' ? theme.accentInk : theme.textMuted}
                />
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 14,
                    color:
                      mode === 'light' ? theme.accentInk : theme.textMuted,
                  }}
                >
                  Light
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMode('dark')}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === 'dark' }}
                className="flex-1 flex-row items-center justify-center rounded-[9px]"
                style={{
                  height: 40,
                  gap: 7,
                  backgroundColor:
                    mode === 'dark' ? theme.accentFill : 'transparent',
                }}
              >
                <MoonIcon
                  size={15}
                  color={mode === 'dark' ? theme.accentInk : theme.textMuted}
                />
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 14,
                    color: mode === 'dark' ? theme.accentInk : theme.textMuted,
                  }}
                >
                  Dark
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Primary Apply CTA */}
          <Pressable
            onPress={handleApply}
            accessibilityRole="button"
            className="items-center justify-center rounded-[14px]"
            style={{
              marginTop: 26,
              height: 54,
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
              {radiusChanged
                ? `Search within ${draftRadius} ${draftRadius === 1 ? 'mile' : 'miles'}`
                : `Show ${previewCount} ${previewCount === 1 ? 'spot' : 'spots'}`}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
