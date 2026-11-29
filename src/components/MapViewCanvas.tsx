import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';
import MapView, { Circle, Marker, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocation } from '../context/LocationContext';
import { useVenues } from '../context/VenuesContext';
import { useTheme } from '../theme/ThemeContext';
import { DARK_MAP_STYLE, FONTS, LIGHT_MAP_STYLE } from '../theme/theme';
import type { LiveVenueResponse } from '../types/api';
import {
  buildDirectionsUrl,
  extractMapPinLabel,
  formatDistanceMiles,
  getShortVenueName,
  getSpecialUrgency,
  pickPrimarySpecial,
} from '../utils/specials';
import {
  BoltIcon,
  CrosshairIcon,
  DrinkIcon,
  MapPinIcon,
  NavigationIcon,
} from './Icons';
import { ListMapToggle } from './ListMapToggle';
import { UrgencyBadge } from './UrgencyBadge';

interface MapViewCanvasProps {
  venues: LiveVenueResponse[];
  onSwitchToList: () => void;
  onSelectVenueDetail: (venueId: number) => void;
}

function regionForRadius(
  latitude: number,
  longitude: number,
  radiusInMiles: number
): Region {
  // ~69 miles per degree latitude; show ~2.4x radius across screen for breathing room.
  const latDelta = Math.max(0.025, Math.min(2.5, (radiusInMiles * 2.4) / 69));
  return {
    latitude,
    longitude,
    latitudeDelta: latDelta,
    longitudeDelta: latDelta,
  };
}

export function MapViewCanvas({
  venues,
  onSwitchToList,
  onSelectVenueDetail,
}: MapViewCanvasProps) {
  const { mode, theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { coordinates, locationLabel } = useLocation();
  const {
    radiusInMiles,
    now,
    openFilterSheet,
    openNeighborhoodModal,
  } = useVenues();

  const mapRef = useRef<MapView | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(
    venues[0]?.id ?? null
  );

  // Keep selected venue valid when filter/radius updates.
  useEffect(() => {
    if (venues.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!venues.some((v) => v.id === selectedId)) {
      setSelectedId(venues[0].id);
    }
  }, [venues, selectedId]);

  const initialRegion = useMemo(
    () =>
      regionForRadius(
        coordinates.latitude,
        coordinates.longitude,
        radiusInMiles
      ),
    [coordinates.latitude, coordinates.longitude, radiusInMiles]
  );

  useEffect(() => {
    mapRef.current?.animateToRegion(initialRegion, 350);
  }, [initialRegion]);

  const selectedVenue = useMemo(
    () => venues.find((v) => v.id === selectedId) ?? null,
    [venues, selectedId]
  );

  const selectedPrimary = selectedVenue
    ? pickPrimarySpecial(selectedVenue.specials, now)
    : null;
  const selectedUrgency = selectedPrimary
    ? getSpecialUrgency(selectedPrimary, now)
    : null;

  const handleRecenter = () => {
    mapRef.current?.animateToRegion(initialRegion, 350);
  };

  const handleOpenDirections = (venue: LiveVenueResponse) => {
    const url = buildDirectionsUrl(venue, Platform.OS);
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.bg }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={initialRegion}
        userInterfaceStyle={mode}
        customMapStyle={mode === 'dark' ? DARK_MAP_STYLE : LIGHT_MAP_STYLE}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
      >
        <Circle
          center={coordinates}
          radius={radiusInMiles * 1609.344}
          fillColor={theme.radiusFill}
          strokeColor={theme.accentFill}
          strokeWidth={1.5}
          lineDashPattern={[5, 8]}
        />

        {venues.map((venue) => {
          const isSelected = venue.id === selectedId;
          const pin = extractMapPinLabel(venue, now);
          const bgColor = isSelected
            ? theme.selectedPinBg
            : pin.isEndingSoon
              ? theme.urgentFill
              : theme.accentFill;
          const fgColor = isSelected ? theme.selectedPinInk : theme.accentInk;

          return (
            <Marker
              key={venue.id}
              coordinate={{
                latitude: venue.latitude,
                longitude: venue.longitude,
              }}
              onPress={() => setSelectedId(venue.id)}
              tracksViewChanges={false}
            >
              <View className="items-center">
                <View
                  className="flex-row items-center rounded-full"
                  style={{
                    height: isSelected ? 38 : 32,
                    paddingHorizontal: isSelected ? 13 : 10,
                    gap: 5,
                    backgroundColor: bgColor,
                    borderWidth: isSelected ? 2 : 0,
                    borderColor: isSelected ? theme.accentFill : 'transparent',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.45,
                    shadowRadius: 8,
                    elevation: 5,
                  }}
                >
                  {pin.isEndingSoon && !isSelected ? (
                    <BoltIcon size={11} color={fgColor} filled />
                  ) : (
                    <DrinkIcon size={12} color={fgColor} strokeWidth={2.4} />
                  )}
                  <Text
                    style={{
                      fontFamily: FONTS.bold,
                      fontSize: isSelected ? 13.5 : 12.5,
                      color: fgColor,
                    }}
                  >
                    {isSelected ? getShortVenueName(venue.name) : pin.label}
                  </Text>
                </View>
                <View
                  style={{
                    width: 2,
                    height: isSelected ? 10 : 8,
                    backgroundColor: bgColor,
                  }}
                />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Floating Top Bar + List/Map Toggle */}
      <View
        pointerEvents="box-none"
        className="absolute left-5 right-5"
        style={{ top: Math.max(insets.top + 10, 18), gap: 10 }}
      >
        <View
          className="flex-row items-center rounded-[15px] pl-[14px] pr-2"
          style={{
            height: 52,
            gap: 10,
            backgroundColor: theme.surfaceTranslucent,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <Pressable
            onPress={openNeighborhoodModal}
            className="flex-1 flex-row items-center"
            style={{ gap: 9 }}
          >
            <MapPinIcon size={17} color={theme.accent} />
            <Text
              numberOfLines={1}
              style={{
                fontFamily: FONTS.semibold,
                fontSize: 15,
                color: theme.textPrimary,
              }}
            >
              {locationLabel}
            </Text>
          </Pressable>

          <Pressable
            onPress={openFilterSheet}
            className="items-center justify-center rounded-[11px] px-[13px]"
            style={{
              height: 36,
              backgroundColor: theme.surfaceRaised,
            }}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 13,
                color: theme.accent,
              }}
            >
              {radiusInMiles} mi
            </Text>
          </Pressable>
        </View>

        <ListMapToggle
          value="map"
          onChange={(next) => {
            if (next === 'list') onSwitchToList();
          }}
          translucent
        />
      </View>

      {/* Recenter FAB */}
      <Pressable
        onPress={handleRecenter}
        accessibilityRole="button"
        accessibilityLabel="Recenter map"
        className="absolute right-5 items-center justify-center rounded-full"
        style={{
          bottom: selectedVenue ? 248 : 24,
          width: 46,
          height: 46,
          backgroundColor: theme.surfaceTranslucent,
          borderWidth: 1,
          borderColor: theme.border,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 8,
          elevation: 5,
        }}
      >
        <CrosshairIcon size={19} color={theme.accent} />
      </Pressable>

      {/* Selected Venue Peek Sheet */}
      {selectedVenue ? (
        <View
          className="absolute bottom-0 left-0 right-0 rounded-t-[22px] px-5 pt-[10px] pb-5"
          style={{
            backgroundColor: theme.surface,
            borderTopWidth: 1,
            borderTopColor: theme.border,
          }}
        >
          <View
            className="self-center rounded-full"
            style={{
              width: 38,
              height: 4,
              backgroundColor: theme.handleBar,
              marginBottom: 14,
            }}
          />

          <View
            className="flex-row items-start justify-between"
            style={{ gap: 12 }}
          >
            <View className="flex-1" style={{ gap: 6 }}>
              {selectedPrimary ? (
                <UrgencyBadge
                  eventType={selectedPrimary.type}
                  isEndingSoon={selectedUrgency?.isEndingSoon ?? false}
                />
              ) : null}
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  lineHeight: 26,
                  color: theme.textPrimary,
                  textTransform: 'uppercase',
                }}
              >
                {selectedVenue.name}
              </Text>
            </View>

            <View className="items-end">
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 20,
                  lineHeight: 21,
                  color: theme.textPrimary,
                }}
              >
                {formatDistanceMiles(selectedVenue.distanceMiles)}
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

          {selectedPrimary ? (
            <Text
              numberOfLines={1}
              style={{
                fontFamily: FONTS.regular,
                fontSize: 14,
                color: theme.textSecondary,
                marginTop: 9,
              }}
            >
              {selectedPrimary.title}
            </Text>
          ) : null}

          {selectedPrimary &&
          (selectedPrimary.drinkSpecials || selectedPrimary.foodSpecials) ? (
            <View
              className="flex-row flex-wrap"
              style={{ gap: 6, marginTop: 10 }}
            >
              {selectedPrimary.drinkSpecials ? (
                <View
                  className="justify-center rounded-[6px] px-[10px]"
                  style={{ height: 26, backgroundColor: theme.surfaceRaised }}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.semibold,
                      fontSize: 12,
                      color: theme.chipText,
                    }}
                  >
                    {selectedPrimary.drinkSpecials}
                  </Text>
                </View>
              ) : null}
              {selectedPrimary.foodSpecials ? (
                <View
                  className="justify-center rounded-[6px] px-[10px]"
                  style={{ height: 26, backgroundColor: theme.surfaceRaised }}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.semibold,
                      fontSize: 12,
                      color: theme.chipText,
                    }}
                  >
                    {selectedPrimary.foodSpecials}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}

          <View className="flex-row" style={{ gap: 10, marginTop: 15 }}>
            <Pressable
              onPress={() => onSelectVenueDetail(selectedVenue.id)}
              accessibilityRole="button"
              className="flex-1 items-center justify-center rounded-[13px]"
              style={{ height: 48, backgroundColor: theme.accentFill }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 15,
                  color: theme.accentInk,
                }}
              >
                View venue
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleOpenDirections(selectedVenue)}
              accessibilityRole="button"
              accessibilityLabel={`Directions to ${selectedVenue.name}`}
              className="items-center justify-center rounded-[13px]"
              style={{
                width: 48,
                height: 48,
                backgroundColor: theme.surfaceRaised,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <NavigationIcon size={18} color={theme.accent} />
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
