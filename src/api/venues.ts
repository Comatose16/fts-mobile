import { apiGet } from './client';
import type {
  Coordinates,
  LiveVenueResponse,
  NearbyVenueResponse,
  SpatialQueryParams,
  SpecialResponse,
  VenueResponse,
} from '../types/api';
import {
  haversineDistanceMeters,
  isSpecialCurrentlyRunning,
  metersToRoundedMiles,
} from '../utils/specials';

/**
 * Core FTS discovery query: pulls all venues within the search radius that have
 * at least one live happy hour or special running right now, nearest first.
 */
export async function fetchLiveVenues(
  params: SpatialQueryParams,
  signal?: AbortSignal
): Promise<LiveVenueResponse[]> {
  return apiGet<LiveVenueResponse[]>(
    '/api/v1/venues/live',
    {
      latitude: params.latitude,
      longitude: params.longitude,
      radiusInMiles: params.radiusInMiles ?? 5,
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
    },
    signal
  );
}

/**
 * Spatial sweep of all registered venues within the search radius, regardless of
 * whether a special is running right now (powers the Nearby tab and empty-state CTA).
 */
export async function fetchNearbyVenues(
  params: SpatialQueryParams,
  signal?: AbortSignal
): Promise<NearbyVenueResponse[]> {
  return apiGet<NearbyVenueResponse[]>(
    '/api/v1/venues/nearby',
    {
      latitude: params.latitude,
      longitude: params.longitude,
      radiusInMiles: params.radiusInMiles ?? 5,
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
    },
    signal
  );
}

/**
 * Fallback lookup used when drilling down to a venue that isn't currently in the
 * cached /api/v1/venues/live response (e.g., tapping a non-live venue from Nearby
 * or opening a deep link directly).
 */
export async function fetchVenueWithLiveSpecialsFallback(
  venueId: number,
  userCoords?: Coordinates | null,
  signal?: AbortSignal,
  now: Date = new Date()
): Promise<LiveVenueResponse> {
  const [venue, events] = await Promise.all([
    apiGet<VenueResponse>(`/api/v1/venues/${venueId}`, undefined, signal),
    apiGet<SpecialResponse[]>(`/api/v1/venues/${venueId}/events`, undefined, signal),
  ]);

  const liveSpecials = events.filter((event) =>
    isSpecialCurrentlyRunning(event, now)
  );

  const distanceMeters = userCoords
    ? Math.round(
        haversineDistanceMeters(userCoords, {
          latitude: venue.latitude,
          longitude: venue.longitude,
        }) * 10
      ) / 10
    : 0;

  return {
    id: venue.id,
    name: venue.name,
    address: venue.address,
    latitude: venue.latitude,
    longitude: venue.longitude,
    timeZone: venue.timeZone,
    distanceMeters,
    distanceMiles: metersToRoundedMiles(distanceMeters),
    specials: liveSpecials,
  };
}
