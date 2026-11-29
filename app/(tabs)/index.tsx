import React, { useState } from 'react';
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
import { formatClockTime } from '../../src/utils/specials';
import { TopBar } from '../../src/components/TopBar';
import { ListMapToggle, type ViewMode } from '../../src/components/ListMapToggle';
import { LiveVenueCard } from '../../src/components/LiveVenueCard';
import { EmptyLiveState } from '../../src/components/EmptyLiveState';
import { MapViewCanvas } from '../../src/components/MapViewCanvas';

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

  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const navigateToVenue = (venueId: number) => {
    router.push(`/venues/${venueId}`);
  };

  if (viewMode === 'map') {
    return (
      <MapViewCanvas
        venues={filteredLiveVenues}
        onSwitchToList={() => setViewMode('list')}
        onSelectVenueDetail={navigateToVenue}
      />
    );
  }

  const spotCount = filteredLiveVenues.length;
  const clockLabel = formatClockTime(now);
  const subtitle =
    spotCount > 0
      ? `${spotCount} ${spotCount === 1 ? 'spot' : 'spots'} pouring within ${radiusInMiles} ${radiusInMiles === 1 ? 'mile' : 'miles'} · ${clockLabel}`
      : `Nothing running within ${radiusInMiles} ${radiusInMiles === 1 ? 'mile' : 'miles'} · ${clockLabel}`;

  const showEmpty = !isLoadingLive && !liveError && spotCount === 0;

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

        {!showEmpty ? (
          <View style={{ marginTop: 18 }}>
            <ListMapToggle value={viewMode} onChange={setViewMode} />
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
            onPress={refreshAll}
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
              onRefresh={refreshAll}
              tintColor={theme.accentFill}
            />
          }
          renderItem={({ item }) => (
            <LiveVenueCard
              venue={item}
              now={now}
              onPress={() => navigateToVenue(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}
