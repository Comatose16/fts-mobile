import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchVenueWithLiveSpecialsFallback } from '../../src/api/venues';
import { useLocation } from '../../src/context/LocationContext';
import { useVenues } from '../../src/context/VenuesContext';
import { useTheme } from '../../src/theme/ThemeContext';
import { DARK_MAP_STYLE, FONTS, LIGHT_MAP_STYLE } from '../../src/theme/theme';
import type { LiveVenueResponse } from '../../src/types/api';
import {
  buildDirectionsUrl,
  formatDistanceMiles,
  getLatestEndTimeLabel,
  getSpecialUrgency,
} from '../../src/utils/specials';
import {
  ChevronLeftIcon,
  DrinkIcon,
  FoodIcon,
  MapPinIcon,
  NavigationIcon,
  ShareIcon,
} from '../../src/components/Icons';
import { UrgencyBadge } from '../../src/components/UrgencyBadge';

export default function VenueDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const venueId = Number(id);

  const { mode, theme } = useTheme();
  const { coordinates, status: locationStatus } = useLocation();
  const {
    getLiveVenueById,
    refreshAll,
    isLoadingLive,
    hasLoadedLiveOnce,
    now,
  } = useVenues();

  // Primary source: live venue pulled from GET /api/v1/venues/live.
  const cachedLiveVenue = Number.isFinite(venueId)
    ? getLiveVenueById(venueId)
    : undefined;

  const [fallbackVenue, setFallbackVenue] = useState<LiveVenueResponse | null>(
    null
  );
  const [isLoadingFallback, setIsLoadingFallback] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const venue = cachedLiveVenue ?? fallbackVenue;
  const isWaitingForLive =
    !cachedLiveVenue &&
    (locationStatus === 'checking' ||
      ((locationStatus === 'gps' || locationStatus === 'neighborhood') &&
        (isLoadingLive || !hasLoadedLiveOnce)));

  const loadFallback = useCallback(
    async (signal?: AbortSignal) => {
      if (!Number.isFinite(venueId)) {
        setError('Invalid venue ID.');
        return;
      }
      setIsLoadingFallback(true);
      setError(null);
      try {
        const resolved = await fetchVenueWithLiveSpecialsFallback(
          venueId,
          coordinates,
          signal
        );
        if (!signal?.aborted) {
          setFallbackVenue(resolved);
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(
            err instanceof Error ? err.message : 'Unable to load venue details.'
          );
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoadingFallback(false);
        }
      }
    },
    [venueId, coordinates]
  );

  useEffect(() => {
    if (cachedLiveVenue) {
      setError(null);
      return;
    }
    if (isWaitingForLive) {
      return;
    }
    const controller = new AbortController();
    loadFallback(controller.signal);
    return () => controller.abort();
  }, [cachedLiveVenue, isWaitingForLive, loadFallback]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const freshLiveVenues = await refreshAll();
    const foundInLive = freshLiveVenues.some((item) => item.id === venueId);
    if (!foundInLive) {
      await loadFallback();
    }
    setIsRefreshing(false);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleShare = async () => {
    if (!venue) return;
    const headline = venue.specials[0]?.title;
    const message = headline
      ? `${venue.name} — ${headline} (${venue.address}) via For The Streets`
      : `${venue.name} (${venue.address}) via For The Streets`;
    await Share.share({ message, title: venue.name }).catch(() => {});
  };

  const handleDirections = () => {
    if (!venue) return;
    Linking.openURL(buildDirectionsUrl(venue, Platform.OS)).catch(() => {});
  };

  const sortedSpecials = useMemo(() => {
    if (!venue) return [];
    return [...venue.specials].sort((a, b) => {
      const urgA = getSpecialUrgency(a, now).isEndingSoon;
      const urgB = getSpecialUrgency(b, now).isEndingSoon;
      if (urgA !== urgB) return urgA ? -1 : 1;
      return Date.parse(a.endTime) - Date.parse(b.endTime);
    });
  }, [venue, now]);

  const latestEndTime = venue ? getLatestEndTimeLabel(venue.specials) : null;

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: theme.bg,
        paddingTop: Math.max(insets.top + 8, 16),
      }}
    >
      {/* Top Nav: Back + Share */}
      <View
        className="flex-row items-center justify-between px-5"
        style={{ height: 44 }}
      >
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Back to list"
          className="items-center justify-center rounded-full"
          style={{
            width: 40,
            height: 40,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <ChevronLeftIcon size={18} color={theme.textPrimary} />
        </Pressable>

        <Pressable
          onPress={handleShare}
          disabled={!venue}
          accessibilityRole="button"
          accessibilityLabel="Share venue"
          className="items-center justify-center rounded-full"
          style={{
            width: 40,
            height: 40,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            opacity: venue ? 1 : 0.4,
          }}
        >
          <ShareIcon size={17} color={theme.textPrimary} />
        </Pressable>
      </View>

      {(isLoadingFallback || isWaitingForLive) && !venue ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={theme.accentFill} />
        </View>
      ) : error && !venue ? (
        <View className="flex-1 items-center justify-center px-7">
          <Text
            style={{
              fontFamily: FONTS.display,
              fontSize: 24,
              color: theme.textPrimary,
            }}
          >
            VENUE UNAVAILABLE
          </Text>
          <Text
            className="mt-2 text-center"
            style={{
              fontFamily: FONTS.regular,
              fontSize: 14,
              color: theme.textMuted,
            }}
          >
            {error}
          </Text>
          <Pressable
            onPress={handleBack}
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
              Back to Live Now
            </Text>
          </Pressable>
        </View>
      ) : venue ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: Math.max(insets.bottom + 28, 36),
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.accentFill}
            />
          }
        >
          {/* Live Status Indicator */}
          <View
            className="flex-row items-center"
            style={{ gap: 8, marginBottom: 10 }}
          >
            <View
              className="rounded-full"
              style={{
                width: 8,
                height: 8,
                backgroundColor: latestEndTime ? theme.liveDot : theme.textFaint,
                shadowColor: latestEndTime ? theme.liveDot : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.6,
                shadowRadius: 6,
              }}
            />
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 12,
                letterSpacing: 1.2,
                color: latestEndTime ? theme.liveDot : theme.textFaint,
              }}
            >
              {latestEndTime
                ? `LIVE UNTIL ${latestEndTime.toUpperCase()}`
                : 'NO SPECIALS RUNNING RIGHT NOW'}
            </Text>
          </View>

          {/* Venue Title */}
          <Text
            style={{
              fontFamily: FONTS.display,
              fontSize: 40,
              lineHeight: 41,
              letterSpacing: 0.2,
              color: theme.textPrimary,
              textTransform: 'uppercase',
            }}
          >
            {venue.name}
          </Text>

          {/* Address + Distance */}
          <View
            className="flex-row items-center"
            style={{ marginTop: 12, gap: 7 }}
          >
            <MapPinIcon size={14} color={theme.textFaint} strokeWidth={2.2} />
            <Text
              className="flex-1"
              style={{
                fontFamily: FONTS.regular,
                fontSize: 13.5,
                color: theme.textMuted,
              }}
            >
              {venue.address}
              {venue.distanceMiles > 0 ? (
                <>
                  {' · '}
                  <Text
                    style={{
                      fontFamily: FONTS.bold,
                      color: theme.accent,
                    }}
                  >
                    {formatDistanceMiles(venue.distanceMiles)} mi
                  </Text>
                </>
              ) : null}
            </Text>
          </View>

          {/* Mini-map Strip + Directions CTA */}
          <View style={{ marginTop: 20 }}>
            <Pressable
              onPress={handleDirections}
              accessibilityRole="button"
              accessibilityLabel={`Open map directions to ${venue.name}`}
              className="overflow-hidden rounded-[14px]"
              style={{
                height: 108,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <MapView
                style={{ flex: 1 }}
                pointerEvents="none"
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                userInterfaceStyle={mode}
                customMapStyle={
                  mode === 'dark' ? DARK_MAP_STYLE : LIGHT_MAP_STYLE
                }
                initialRegion={{
                  latitude: venue.latitude,
                  longitude: venue.longitude,
                  latitudeDelta: 0.006,
                  longitudeDelta: 0.006,
                }}
              >
                <Marker
                  key={mode}
                  coordinate={{
                    latitude: venue.latitude,
                    longitude: venue.longitude,
                  }}
                  tracksViewChanges={false}
                >
                  <View
                    className="items-center justify-center rounded-full"
                    style={{
                      width: 28,
                      height: 28,
                      backgroundColor: 'rgba(242, 165, 65, 0.22)',
                    }}
                  >
                    <View
                      className="rounded-full"
                      style={{
                        width: 14,
                        height: 14,
                        backgroundColor: theme.accentFill,
                        borderWidth: 2.5,
                        borderColor: theme.bg,
                      }}
                    />
                  </View>
                </Marker>
              </MapView>
            </Pressable>

            <Pressable
              onPress={handleDirections}
              accessibilityRole="button"
              className="mt-3 flex-row items-center justify-center rounded-[13px]"
              style={{
                height: 50,
                gap: 9,
                backgroundColor: theme.accentFill,
              }}
            >
              <NavigationIcon size={17} color={theme.accentInk} />
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 15.5,
                  color: theme.accentInk,
                }}
              >
                Directions
              </Text>
            </Pressable>
          </View>

          {/* Running Now Section */}
          <View style={{ marginTop: 28 }}>
            <View
              className="flex-row items-baseline justify-between"
              style={{ marginBottom: 14 }}
            >
              <Text
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 17,
                  letterSpacing: 1.5,
                  color: theme.textPrimary,
                }}
              >
                RUNNING NOW
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.semibold,
                  fontSize: 12.5,
                  color: theme.textFaint,
                }}
              >
                {sortedSpecials.length}{' '}
                {sortedSpecials.length === 1 ? 'special' : 'specials'}
              </Text>
            </View>

            {sortedSpecials.length === 0 ? (
              <View
                className="rounded-2xl p-5"
                style={{
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.semibold,
                    fontSize: 15,
                    color: theme.textPrimary,
                  }}
                >
                  Quiet right now
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    fontFamily: FONTS.regular,
                    fontSize: 13.5,
                    lineHeight: 20,
                    color: theme.textMuted,
                  }}
                >
                  No happy hours or specials are running at this exact minute.
                  Pull down to refresh or check back closer to happy hour.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {sortedSpecials.map((special) => {
                  const urgency = getSpecialUrgency(special, now);
                  return (
                    <View
                      key={special.id}
                      className="rounded-2xl p-4"
                      style={{
                        backgroundColor: theme.surface,
                        borderWidth: 1,
                        borderColor: urgency.isEndingSoon
                          ? theme.urgentBorder
                          : theme.border,
                        gap: 10,
                      }}
                    >
                      <View className="flex-row items-center justify-between">
                        <UrgencyBadge
                          eventType={special.type}
                          isEndingSoon={urgency.isEndingSoon}
                        />

                        {urgency.countdownLabel ? (
                          <Text
                            style={{
                              fontFamily: FONTS.bold,
                              fontSize: 12.5,
                              color: theme.urgent,
                            }}
                          >
                            {urgency.countdownLabel}
                          </Text>
                        ) : (
                          <Text
                            style={{
                              fontFamily: FONTS.semibold,
                              fontSize: 12.5,
                              color: theme.textMuted,
                            }}
                          >
                            {special.localStartTime} – {special.localEndTime}
                          </Text>
                        )}
                      </View>

                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 16.5,
                          lineHeight: 21,
                          color: theme.textPrimary,
                        }}
                      >
                        {special.title}
                      </Text>

                      {special.description ? (
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 14,
                            lineHeight: 20,
                            color: theme.textMuted,
                          }}
                        >
                          {special.description}
                        </Text>
                      ) : null}

                      {special.drinkSpecials || special.foodSpecials ? (
                        <View
                          className="flex-row flex-wrap pt-1"
                          style={{ gap: 6 }}
                        >
                          {special.drinkSpecials ? (
                            <View
                              className="flex-row items-center rounded-[7px] px-[11px]"
                              style={{
                                height: 28,
                                gap: 6,
                                backgroundColor: theme.surfaceRaised,
                              }}
                            >
                              <DrinkIcon size={12} color={theme.accent} />
                              <Text
                                style={{
                                  fontFamily: FONTS.semibold,
                                  fontSize: 12.5,
                                  color: theme.chipText,
                                }}
                              >
                                {special.drinkSpecials}
                              </Text>
                            </View>
                          ) : null}
                          {special.foodSpecials ? (
                            <View
                              className="flex-row items-center rounded-[7px] px-[11px]"
                              style={{
                                height: 28,
                                gap: 6,
                                backgroundColor: theme.surfaceRaised,
                              }}
                            >
                              <FoodIcon size={12} color={theme.accent} />
                              <Text
                                style={{
                                  fontFamily: FONTS.semibold,
                                  fontSize: 12.5,
                                  color: theme.chipText,
                                }}
                              >
                                {special.foodSpecials}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      ) : null}

                      {special.conditions ? (
                        <View
                          className="pt-2"
                          style={{
                            borderTopWidth: 1,
                            borderTopColor: theme.borderSubtle,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: FONTS.medium,
                              fontSize: 12,
                              color: theme.textFaint,
                            }}
                          >
                            {special.conditions}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}
