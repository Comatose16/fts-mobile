import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocation } from '../src/context/LocationContext';
import { FONTS } from '../src/theme/theme';
import {
  BoltIcon,
  MapPinIcon,
  RadarOnboardingGraphic,
} from '../src/components/Icons';
import { NeighborhoodPickerModal } from '../src/components/NeighborhoodPickerModal';

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLocating, permissionError, requestGpsLocation } = useLocation();
  const [pickerVisible, setPickerVisible] = useState(false);

  const handleUseLocation = async () => {
    const granted = await requestGpsLocation();
    if (granted) {
      router.replace('/(tabs)');
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: '#0D0B0A' }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between',
          paddingTop: Math.max(insets.top + 22, 54),
          paddingBottom: Math.max(insets.bottom + 20, 36),
          gap: 24,
        }}
      >
      {/* Wordmark */}
      <View className="flex-row items-center px-7" style={{ gap: 9 }}>
        <BoltIcon size={22} color="#F2A541" filled />
        <Text
          style={{
            fontFamily: FONTS.display,
            fontSize: 19,
            letterSpacing: 1.1,
            color: '#FDF8F1',
          }}
        >
          FOR THE STREETS
        </Text>
      </View>

      {/* Radar illustration */}
      <View className="items-center justify-center" style={{ height: 256 }}>
        <RadarOnboardingGraphic />
      </View>

      {/* Hero Copy */}
      <View className="px-7">
        <Text
          style={{
            fontFamily: FONTS.display,
            fontSize: 46,
            lineHeight: 45,
            letterSpacing: 0.3,
            color: '#FDF8F1',
          }}
        >
          {"FIND WHAT'S\nPOURING\n"}
          <Text style={{ color: '#F2A541' }}>RIGHT NOW</Text>
        </Text>

        <Text
          style={{
            marginTop: 16,
            fontFamily: FONTS.regular,
            fontSize: 15.5,
            lineHeight: 23,
            color: '#A2978C',
          }}
        >
          Happy hours, flash deals and specials running this minute — sorted by
          how far you’d have to walk.
        </Text>

        {permissionError ? (
          <View
            className="mt-4 rounded-[12px] px-3.5 py-2.5"
            style={{
              backgroundColor: 'rgba(255, 106, 88, 0.14)',
              borderWidth: 1,
              borderColor: '#4A2118',
            }}
          >
            <Text
              style={{
                fontFamily: FONTS.medium,
                fontSize: 13,
                lineHeight: 18,
                color: '#FF6A58',
              }}
            >
              {permissionError}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Actions */}
      <View className="px-7" style={{ gap: 12 }}>
        <Pressable
          onPress={handleUseLocation}
          disabled={isLocating}
          accessibilityRole="button"
          className="flex-row items-center justify-center rounded-[14px]"
          style={({ pressed }) => ({
            height: 54,
            gap: 9,
            backgroundColor: '#F2A541',
            opacity: pressed || isLocating ? 0.85 : 1,
          })}
        >
          {isLocating ? (
            <ActivityIndicator size="small" color="#1A1410" />
          ) : (
            <MapPinIcon size={18} color="#1A1410" strokeWidth={2.3} />
          )}
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 16,
              color: '#1A1410',
            }}
          >
            {isLocating ? 'Locating you…' : 'Use my location'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setPickerVisible(true)}
          accessibilityRole="button"
          className="items-center justify-center"
          style={{ height: 48 }}
        >
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 15,
              color: '#A2978C',
            }}
          >
            Pick a neighborhood instead
          </Text>
        </Pressable>

        <Text
          className="text-center"
          style={{
            fontFamily: FONTS.regular,
            fontSize: 12.5,
            lineHeight: 18,
            color: '#6D645C',
          }}
        >
          {'Used only to search for spots near you.\nNo account, no location history.'}
        </Text>
      </View>
      </ScrollView>

      <NeighborhoodPickerModal
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onPicked={() => router.replace('/(tabs)')}
      />
    </View>
  );
}
