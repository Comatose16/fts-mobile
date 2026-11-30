import React, { useMemo } from 'react';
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
import { formatDistanceMiles } from '../../src/utils/specials';
import { TopBar } from '../../src/components/TopBar';
import { MapPinIcon } from '../../src/components/Icons';

export default function NearbyTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const {
    radiusInMiles,
    liveVenues,
    nearbyVenues,
    isLoadingNearby,
    isRefreshing,
    nearbyError,
    refreshAll,
  } = useVenues();

  const liveIds = useMemo(
    () => new Set(liveVenues.map((v) => v.id)),
    [liveVenues]
  );

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: theme.bg,
        paddingTop: Math.max(insets.top + 8, 16),
      }}
    >
      <View className="px-5">
        <TopBar />

        <Text
          style={{
            marginTop: 18,
            fontFamily: FONTS.display,
            fontSize: 44,
            lineHeight: 46,
            letterSpacing: 0.3,
            color: theme.textPrimary,
          }}
        >
          NEARBY SPOTS
        </Text>
        <Text
          style={{
            marginTop: 6,
            fontFamily: FONTS.regular,
            fontSize: 15,
            color: theme.textMuted,
          }}
        >
          {nearbyVenues.length}{' '}
          {nearbyVenues.length === 1 ? 'spot' : 'spots'} within {radiusInMiles}{' '}
          {radiusInMiles === 1 ? 'mile' : 'miles'}
        </Text>
      </View>

      {nearbyError ? (
        <View className="flex-1 items-center justify-center px-7">
          <Text
            className="text-center"
            style={{
              fontFamily: FONTS.regular,
              fontSize: 14.5,
              color: theme.textMuted,
            }}
          >
            {nearbyError}
          </Text>
          <Pressable
            onPress={() => {
              void refreshAll();
            }}
            className="mt-4 items-center justify-center rounded-[14px] px-6"
            style={{ height: 46, backgroundColor: theme.accentFill }}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 15,
                color: theme.accentInk,
              }}
            >
              Retry
            </Text>
          </Pressable>
        </View>
      ) : isLoadingNearby && nearbyVenues.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={theme.accentFill} />
        </View>
      ) : (
        <FlatList
          data={nearbyVenues}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 18,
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
          ListEmptyComponent={
            <View className="items-center py-16">
              <Text
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 22,
                  color: theme.textPrimary,
                }}
              >
                NO SPOTS IN RANGE
              </Text>
              <Text
                className="mt-2 text-center"
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 14,
                  color: theme.textMuted,
                }}
              >
                Try widening your search radius from the top-right pill.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isLive = liveIds.has(item.id);
            return (
              <Pressable
                onPress={() => router.push(`/venues/${item.id}`)}
                className="rounded-2xl p-4"
                style={({ pressed }) => ({
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                  gap: 8,
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <View
                  className="flex-row items-start justify-between"
                  style={{ gap: 12 }}
                >
                  <View className="flex-1" style={{ gap: 6 }}>
                    {isLive ? (
                      <View
                        className="flex-row items-center self-start rounded-[5px] px-2"
                        style={{
                          height: 22,
                          gap: 6,
                          backgroundColor: theme.happyHourBg,
                        }}
                      >
                        <View
                          className="rounded-full"
                          style={{
                            width: 6,
                            height: 6,
                            backgroundColor: theme.liveDot,
                          }}
                        />
                        <Text
                          style={{
                            fontFamily: FONTS.bold,
                            fontSize: 10,
                            letterSpacing: 1.1,
                            color: theme.happyHourText,
                          }}
                        >
                          POURING NOW
                        </Text>
                      </View>
                    ) : null}

                    <Text
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 22,
                        lineHeight: 24,
                        color: theme.textPrimary,
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.name}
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
                      {formatDistanceMiles(item.distanceMiles)}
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

                <View className="flex-row items-center" style={{ gap: 6 }}>
                  <MapPinIcon size={13} color={theme.textFaint} />
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: FONTS.regular,
                      fontSize: 13.5,
                      color: theme.textMuted,
                      flex: 1,
                    }}
                  >
                    {item.address}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}
