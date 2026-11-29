import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NEIGHBORHOOD_PRESETS,
  type NeighborhoodPreset,
  useLocation,
} from '../context/LocationContext';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import { CrosshairIcon, MapPinIcon } from './Icons';

interface NeighborhoodPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onPicked?: () => void;
}

export function NeighborhoodPickerModal({
  visible,
  onClose,
  onPicked,
}: NeighborhoodPickerModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { locationLabel, isLocating, requestGpsLocation, selectNeighborhood } =
    useLocation();

  const handleSelect = async (preset: NeighborhoodPreset) => {
    await selectNeighborhood(preset);
    onClose();
    onPicked?.();
  };

  const handleUseGps = async () => {
    const ok = await requestGpsLocation();
    if (ok) {
      onClose();
      onPicked?.();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Pressable
          onPress={onClose}
          className="absolute inset-0"
          style={{ backgroundColor: theme.sheetBackdrop }}
        />

        <View
          className="rounded-t-[24px] px-6 pt-3"
          style={{
            backgroundColor: theme.surface,
            borderTopWidth: 1,
            borderTopColor: theme.borderStrong,
            paddingBottom: Math.max(insets.bottom + 18, 30),
          }}
        >
          <View
            className="self-center rounded-full"
            style={{
              width: 38,
              height: 4,
              backgroundColor: theme.handleBar,
              marginBottom: 20,
            }}
          />

          <Text
            style={{
              fontFamily: FONTS.display,
              fontSize: 24,
              letterSpacing: 0.4,
              color: theme.textPrimary,
            }}
          >
            PICK A NEIGHBORHOOD
          </Text>
          <Text
            style={{
              fontFamily: FONTS.regular,
              fontSize: 13.5,
              color: theme.textMuted,
              marginTop: 6,
            }}
          >
            Search around a preset neighborhood or switch back to live GPS.
          </Text>

          {/* GPS Shortcut */}
          <Pressable
            onPress={handleUseGps}
            disabled={isLocating}
            className="mt-4 flex-row items-center rounded-[14px] px-4"
            style={{
              height: 50,
              gap: 10,
              backgroundColor: theme.surfaceRaised,
              borderWidth: 1,
              borderColor: theme.border,
            }}
          >
            <CrosshairIcon size={18} color={theme.accent} />
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 14.5,
                color: theme.accent,
              }}
            >
              {isLocating ? 'Finding your GPS…' : 'Use my current GPS location'}
            </Text>
          </Pressable>

          {/* Presets */}
          <View style={{ marginTop: 14, gap: 8 }}>
            {NEIGHBORHOOD_PRESETS.map((preset) => {
              const isCurrent = locationLabel === preset.label;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => handleSelect(preset)}
                  className="flex-row items-center rounded-[14px] px-4 py-3"
                  style={{
                    gap: 12,
                    backgroundColor: isCurrent
                      ? theme.happyHourBg
                      : theme.bg,
                    borderWidth: 1,
                    borderColor: isCurrent ? theme.accentFill : theme.border,
                  }}
                >
                  <MapPinIcon
                    size={17}
                    color={isCurrent ? theme.accent : theme.textFaint}
                  />
                  <View className="flex-1">
                    <Text
                      style={{
                        fontFamily: FONTS.bold,
                        fontSize: 15,
                        color: theme.textPrimary,
                      }}
                    >
                      {preset.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: FONTS.regular,
                        fontSize: 12.5,
                        color: theme.textMuted,
                        marginTop: 2,
                      }}
                    >
                      {preset.subtitle}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}
