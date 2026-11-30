import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import type { LiveVenueResponse, SpecialFilter } from '../types/api';
import {
  formatDistanceMiles,
  getSpecialUrgency,
  pickPrimarySpecial,
} from '../utils/specials';
import { ClockIcon } from './Icons';
import { UrgencyBadge } from './UrgencyBadge';

interface LiveVenueCardProps {
  venue: LiveVenueResponse;
  now: Date;
  activeFilter?: SpecialFilter;
  onPress: () => void;
}

export function LiveVenueCard({
  venue,
  now,
  activeFilter = 'ALL',
  onPress,
}: LiveVenueCardProps) {
  const { theme } = useTheme();
  const primary = pickPrimarySpecial(venue.specials, now, activeFilter);
  const urgency = primary ? getSpecialUrgency(primary, now) : null;
  const isEndingSoon = urgency?.isEndingSoon ?? false;
  const extraCount = Math.max(0, venue.specials.length - 1);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${venue.name}, ${formatDistanceMiles(venue.distanceMiles)} miles away`}
      className="rounded-2xl p-4"
      style={({ pressed }) => ({
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: isEndingSoon ? theme.urgentBorder : theme.border,
        gap: 11,
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.99 : 1 }],
      })}
    >
      {/* Top Row: Badge + Venue Name | Distance */}
      <View className="flex-row items-start justify-between" style={{ gap: 12 }}>
        <View className="flex-1" style={{ gap: 6 }}>
          <View className="flex-row items-center" style={{ gap: 8 }}>
            {primary ? (
              <UrgencyBadge
                eventType={primary.type}
                isEndingSoon={isEndingSoon}
              />
            ) : null}
            {extraCount > 0 ? (
              <Text
                style={{
                  fontFamily: FONTS.semibold,
                  fontSize: 11,
                  color: theme.textFaint,
                }}
              >
                +{extraCount} more
              </Text>
            ) : null}
          </View>
          <Text
            numberOfLines={2}
            style={{
              fontFamily: FONTS.display,
              fontSize: 22,
              lineHeight: 24,
              letterSpacing: 0.2,
              color: theme.textPrimary,
              textTransform: 'uppercase',
            }}
          >
            {venue.name}
          </Text>
        </View>

        <View className="items-end">
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 19,
              lineHeight: 20,
              color: theme.textPrimary,
            }}
          >
            {formatDistanceMiles(venue.distanceMiles)}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 11,
              letterSpacing: 0.7,
              color: theme.textFaint,
              marginTop: 3,
            }}
          >
            MILES
          </Text>
        </View>
      </View>

      {/* Headline Special Title */}
      {primary ? (
        <Text
          numberOfLines={2}
          style={{
            fontFamily: FONTS.regular,
            fontSize: 14,
            lineHeight: 20,
            color: theme.textSecondary,
          }}
        >
          {primary.title}
        </Text>
      ) : null}

      {/* Drink / Food Deal Pills */}
      {primary && (primary.drinkSpecials || primary.foodSpecials) ? (
        <View className="flex-row flex-wrap" style={{ gap: 6 }}>
          {primary.drinkSpecials ? (
            <View
              className="justify-center rounded-[6px] px-[10px]"
              style={{ height: 26, backgroundColor: theme.surfaceRaised }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.semibold,
                  fontSize: 12,
                  color: theme.chipText,
                }}
              >
                {primary.drinkSpecials}
              </Text>
            </View>
          ) : null}
          {primary.foodSpecials ? (
            <View
              className="justify-center rounded-[6px] px-[10px]"
              style={{ height: 26, backgroundColor: theme.surfaceRaised }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.semibold,
                  fontSize: 12,
                  color: theme.chipText,
                }}
              >
                {primary.foodSpecials}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Footer: Wall-clock hours + Ending-Soon Countdown */}
      {primary ? (
        <View
          className="flex-row items-center justify-between pt-[9px]"
          style={{
            borderTopWidth: 1,
            borderTopColor: theme.borderSubtle,
          }}
        >
          <View className="flex-row items-center" style={{ gap: 7 }}>
            <ClockIcon size={13} color={theme.textFaint} />
            <Text
              style={{
                fontFamily: FONTS.medium,
                fontSize: 12.5,
                color: theme.textMuted,
              }}
            >
              {primary.localStartTime} – {primary.localEndTime}
            </Text>
          </View>

          {urgency?.countdownLabel ? (
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 12.5,
                color: theme.urgent,
              }}
            >
              {urgency.countdownLabel}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
