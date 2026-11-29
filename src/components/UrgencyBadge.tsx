import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import type { EventType } from '../types/api';
import { BoltIcon } from './Icons';

interface UrgencyBadgeProps {
  eventType: EventType;
  isEndingSoon: boolean;
}

export function UrgencyBadge({ eventType, isEndingSoon }: UrgencyBadgeProps) {
  const { theme } = useTheme();

  if (isEndingSoon) {
    return (
      <View
        className="flex-row items-center self-start rounded-[5px] px-[9px]"
        style={{ height: 22, gap: 5, backgroundColor: theme.endingSoonBg }}
      >
        <BoltIcon size={10} color={theme.endingSoonText} filled />
        <Text
          style={{
            fontFamily: FONTS.bold,
            fontSize: 10,
            letterSpacing: 1.2,
            color: theme.endingSoonText,
          }}
        >
          ENDING SOON
        </Text>
      </View>
    );
  }

  if (eventType === 'HAPPY_HOUR') {
    return (
      <View
        className="flex-row items-center self-start rounded-[5px] px-[9px]"
        style={{ height: 22, backgroundColor: theme.happyHourBg }}
      >
        <Text
          style={{
            fontFamily: FONTS.bold,
            fontSize: 10,
            letterSpacing: 1.2,
            color: theme.happyHourText,
          }}
        >
          HAPPY HOUR
        </Text>
      </View>
    );
  }

  return (
    <View
      className="flex-row items-center self-start rounded-[5px] px-[9px]"
      style={{ height: 22, backgroundColor: theme.standardBg }}
    >
      <Text
        style={{
          fontFamily: FONTS.bold,
          fontSize: 10,
          letterSpacing: 1.2,
          color: theme.standardText,
        }}
      >
        SPECIAL
      </Text>
    </View>
  );
}
