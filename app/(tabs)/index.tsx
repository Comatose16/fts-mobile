import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVenues } from '../../src/context/VenuesContext';
import { useTheme } from '../../src/theme/ThemeContext';
import { FONTS } from '../../src/theme/theme';
import type { SpecialFilter } from '../../src/types/api';
import { formatClockTime } from '../../src/utils/specials';
import { TopBar } from '../../src/components/TopBar';
import { ListMapToggle } from '../../src/components/ListMapToggle';
import { LiveVenueCard } from '../../src/components/LiveVenueCard';
import { EmptyLiveState } from '../../src/components/EmptyLiveState';

const ACTIVE_FILTER_LABELS: Record<Exclude<SpecialFilter, 'ALL'>, string> = {
  HAPPY_HOUR: 'Happy hour',
  SPECIAL: 'Specials',
  ENDING_SOON: 'Ending soon',
};

export default function LiveNowScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const {
    radiusInMiles,
    setRadiusInMiles,
    activeFilter,
    setActiveFilter,
    liveVenues,
    filteredLiveVenues,
    nearbyVenues,
    isLoadingLive,
    isRefreshing,
    liveError,
    now,
    refreshAll,
  } = useVenues();

  const navigateToVenue = (venueId: number) => {
    router.push(`/venues/${venueId}`);
  };

  const spotCount = filteredLiveVenues.length;
  const clockLabel = formatClockTime(now);
  const subtitle =
    spotCount > 0
      ? `${spotCount} ${spotCount === 1 ? 'spot' : 'spots'} pouring within ${radiusInMiles} ${radiusInMiles === 1 ? 'mile' : 'miles'} · ${clockLabel}`
      : `Nothing running within ${radiusInMiles} ${radiusInMiles === 1 ? 'mile' : 'miles'} · ${clockLabel}`;

  const showEmpty = !isLoadingLive && !liveError && spotCount === 0;
  const activeFilterLabel =
    activeFilter !== 'ALL' ? ACTIVE_FILTER_LABELS[activeFilter] : null;
  const isUrgentFilter = activeFilter === 'ENDING_SOON';

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: theme.bg,
        paddingTop: Math.max(insets.top + 8, 16),
      }}
    >
      {/* Header */}
      <View className="px-5">
        <TopBar />

        <View
          className="flex-row items-center"
          style={{ marginTop: 18, gap: 12 }}
        >
          <Text
            style={{
              fontFamily: FONTS.display,
              fontSize: 54,
              lineHeight: 54,
              letterSpacing: 0.3,
              color: theme.textPrimary,
            }}
          >
            LIVE NOW
          </Text>
          {spotCount > 0 ? (
            <View
              className="rounded-full"
              style={{
                width: 10,
                height: 10,
                marginBottom: 6,
                backgroundColor: theme.pulseDot,
                shadowColor: theme.pulseDot,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.75,
                shadowRadius: 8,
              }}
            />
          ) : null}
        </View>

        <Text
          style={{
            marginTop: 6,
            fontFamily: FONTS.regular,
            fontSize: 15,
            color: theme.textMuted,
          }}
        >
          {subtitle}
        </Text>

        {activeFilterLabel ? (
          <View className="flex-row items-center" style={{ marginTop: 10 }}>
            <Pressable
              onPress={() => setActiveFilter('ALL')}
              accessibilityRole="button"
              accessibilityLabel={`Clear ${activeFilterLabel} filter`}
              className="flex-row items-center rounded-full px-3"
              style={{
                height: 30,
                gap: 8,
                backgroundColor: isUrgentFilter
                  ? theme.endingSoonBg
                  : theme.happyHourBg,
                borderWidth: 1,
                borderColor: isUrgentFilter
                  ? theme.urgentBorder
                  : theme.accentFill,
              }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 12,
                  color: isUrgentFilter
                    ? theme.endingSoonText
                    : theme.happyHourText,
                }}
              >
                Filter: {activeFilterLabel}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 12,
                  color: isUrgentFilter
                    ? theme.endingSoonText
                    : theme.happyHourText,
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>
        ) : null}

        {!showEmpty ? (
          <View style={{ marginTop: 18 }}>
            <ListMapToggle
              value="list"
              onChange={(next) => {
                if (next === 'map') {
                  router.navigate('/(tabs)/map');
                }
              }}
            />
          </View>
        ) : null}
      </View>

      {/* Error State */}
      {liveError ? (
        <View className="flex-1 items-center justify-center px-7">
          <Text
            className="text-center"
            style={{
              fontFamily: FONTS.display,
              fontSize: 24,
              color: theme.textPrimary,
            }}
          >
            COULD NOT REACH THE STREET
          </Text>
          <Text
            className="mt-2 text-center"
            style={{
              fontFamily: FONTS.regular,
              fontSize: 14,
              lineHeight: 20,
              color: theme.textMuted,
            }}
          >
            {liveError}
          </Text>
          <Pressable
            onPress={() => {
              void refreshAll();
            }}
            className="mt-5 items-center justify-center rounded-[14px] px-6"
            style={{ height: 48, backgroundColor: theme.accentFill }}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 15,
                color: theme.accentInk,
              }}
            >
              Try again
            </Text>
          </Pressable>
        </View>
      ) : isLoadingLive && liveVenues.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={theme.accentFill} />
          <Text
            style={{
              marginTop: 12,
              fontFamily: FONTS.medium,
              fontSize: 14,
              color: theme.textMuted,
            }}
          >
            Scanning spots near you…
          </Text>
        </View>
      ) : showEmpty ? (
        <EmptyLiveState
          radiusInMiles={radiusInMiles}
          nearbyCount={nearbyVenues.length}
          activeFilter={activeFilter}
          totalLiveBeforeFilter={liveVenues.length}
          now={now}
          onWidenRadius={(next) => setRadiusInMiles(next)}
          onClearFilter={() => setActiveFilter('ALL')}
          onBrowseNearby={() => router.push('/(tabs)/nearby')}
        />
      ) : (
        <FlatList
          data={filteredLiveVenues}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 28,
            gap: 12,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => {
                void refreshAll();
              }}
              tintColor={theme.accentFill}
            />
          }
          renderItem={({ item }) => (
            <LiveVenueCard
              venue={item}
              now={now}
              activeFilter={activeFilter}
              onPress={() => navigateToVenue(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}
