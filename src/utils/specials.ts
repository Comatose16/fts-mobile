import type {
  Coordinates,
  LiveVenueResponse,
  SpecialFilter,
  SpecialResponse,
} from '../types/api';

/**
 * Client-side threshold for the coral-red "Ending Soon" tier.
 * Urgency is intentionally derived on the phone from `endTime` — never a backend type.
 */
export const ENDING_SOON_THRESHOLD_MINUTES = 60;

export interface SpecialUrgency {
  isEndingSoon: boolean;
  minutesRemaining: number;
  countdownLabel: string | null;
}

export function getSpecialUrgency(
  special: Pick<SpecialResponse, 'endTime'>,
  now: Date = new Date()
): SpecialUrgency {
  const endMs = Date.parse(special.endTime);
  if (Number.isNaN(endMs)) {
    return { isEndingSoon: false, minutesRemaining: 0, countdownLabel: null };
  }

  const diffMs = endMs - now.getTime();
  const minutesRemaining = Math.max(0, Math.ceil(diffMs / 60_000));
  const isEndingSoon =
    diffMs > 0 && minutesRemaining < ENDING_SOON_THRESHOLD_MINUTES;

  return {
    isEndingSoon,
    minutesRemaining,
    countdownLabel: isEndingSoon ? `${minutesRemaining} min left` : null,
  };
}

export function isSpecialCurrentlyRunning(
  special: Pick<SpecialResponse, 'startTime' | 'endTime' | 'active'>,
  now: Date = new Date()
): boolean {
  if (!special.active) return false;
  const startMs = Date.parse(special.startTime);
  const endMs = Date.parse(special.endTime);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
  const nowMs = now.getTime();
  return startMs <= nowMs && endMs >= nowMs;
}

/**
 * Picks the headline special for a venue card or map pin:
 * prefers specials matching the active client filter, then ending-soon specials,
 * then whichever ends soonest.
 */
export function pickPrimarySpecial(
  specials: SpecialResponse[],
  now: Date = new Date(),
  activeFilter: SpecialFilter = 'ALL'
): SpecialResponse | null {
  if (specials.length === 0) return null;

  const matching =
    activeFilter === 'ALL'
      ? specials
      : specials.filter((special) =>
          activeFilter === 'ENDING_SOON'
            ? getSpecialUrgency(special, now).isEndingSoon
            : special.type === activeFilter
        );

  const pool = matching.length > 0 ? matching : specials;

  return [...pool].sort((a, b) => {
    const urgA = getSpecialUrgency(a, now);
    const urgB = getSpecialUrgency(b, now);
    if (urgA.isEndingSoon !== urgB.isEndingSoon) {
      return urgA.isEndingSoon ? -1 : 1;
    }
    return Date.parse(a.endTime) - Date.parse(b.endTime);
  })[0];
}

/**
 * Drops specials whose endTime has already elapsed as the local clock advances,
 * and omits venues that no longer have any active specials running.
 */
export function pruneExpiredLiveVenues(
  venues: LiveVenueResponse[],
  now: Date = new Date()
): LiveVenueResponse[] {
  const nowMs = now.getTime();
  const activeVenues: LiveVenueResponse[] = [];

  for (const venue of venues) {
    const activeSpecials = venue.specials.filter((special) => {
      const endMs = Date.parse(special.endTime);
      return Number.isNaN(endMs) || endMs > nowMs;
    });
    if (activeSpecials.length > 0) {
      activeVenues.push(
        activeSpecials.length === venue.specials.length
          ? venue
          : { ...venue, specials: activeSpecials }
      );
    }
  }

  return activeVenues;
}

/**
 * Defensive nearest-first sort by distanceMiles (tie-breaking on distanceMeters).
 */
export function sortVenuesByDistance<
  T extends { distanceMiles: number; distanceMeters: number },
>(venues: T[]): T[] {
  return [...venues].sort(
    (a, b) =>
      a.distanceMiles - b.distanceMiles || a.distanceMeters - b.distanceMeters
  );
}

/**
 * Client-side filter applied to the GET /api/v1/venues/live payload.
 * Mirrors the 4 chips in the Filter bottom sheet:
 * Everything | Happy hour | Specials | Ending soon.
 */
export function filterLiveVenues(
  venues: LiveVenueResponse[],
  filter: SpecialFilter,
  now: Date = new Date()
): LiveVenueResponse[] {
  if (filter === 'ALL') return venues;

  return venues.filter((venue) =>
    venue.specials.some((special) => {
      if (filter === 'ENDING_SOON') {
        return getSpecialUrgency(special, now).isEndingSoon;
      }
      return special.type === filter;
    })
  );
}

/**
 * Extracts a concise badge label for map pins (e.g., "46 min", "$3", "$8", or "LIVE").
 */
export function extractMapPinLabel(
  venue: LiveVenueResponse,
  now: Date = new Date(),
  activeFilter: SpecialFilter = 'ALL'
): { label: string; isEndingSoon: boolean } {
  const primary = pickPrimarySpecial(venue.specials, now, activeFilter);
  if (!primary) {
    return { label: 'LIVE', isEndingSoon: false };
  }

  const urgency = getSpecialUrgency(primary, now);
  if (urgency.isEndingSoon) {
    return { label: `${urgency.minutesRemaining} min`, isEndingSoon: true };
  }

  const sources = [
    primary.drinkSpecials,
    primary.foodSpecials,
    primary.title,
    primary.description,
  ];
  for (const text of sources) {
    if (!text) continue;
    const match = text.match(/\$\d+(?:\.\d{2})?/);
    if (match) {
      return { label: match[0], isEndingSoon: false };
    }
  }

  return {
    label: primary.type === 'HAPPY_HOUR' ? 'HH' : 'LIVE',
    isEndingSoon: false,
  };
}

/**
 * Shortens a venue name for the expanded selected map pin (e.g. "The Nile Bar" -> "The Nile").
 */
export function getShortVenueName(name: string): string {
  const trimmed = name.trim();
  const words = trimmed.split(/\s+/);
  if (words.length <= 2 && trimmed.length <= 16) {
    return trimmed;
  }
  const twoWords = words.slice(0, 2).join(' ');
  return twoWords.length <= 18 ? twoWords : `${twoWords.slice(0, 17)}…`;
}

/**
 * Finds the latest `localEndTime` across a venue's active specials for the
 * Venue Detail header ("LIVE UNTIL 8:00 PM").
 */
export function getLatestEndTimeLabel(specials: SpecialResponse[]): string | null {
  if (specials.length === 0) return null;
  const latest = [...specials].sort(
    (a, b) => Date.parse(b.endTime) - Date.parse(a.endTime)
  )[0];
  return latest.localEndTime || null;
}

export function formatClockTime(date: Date = new Date()): string {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const paddedMinutes = minutes < 10 ? `0${minutes}` : String(minutes);
  return `${hours}:${paddedMinutes} ${period}`;
}

export function getContextualEmptyCopy(date: Date = new Date()): string {
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const day = days[date.getDay()];
  const hour = date.getHours();

  if (hour < 12) {
    return `It's a ${day} morning — most happy hours around here kick off at 4.`;
  }
  if (hour < 16) {
    return `It's a ${day} afternoon — most happy hours around here kick off at 4.`;
  }
  if (hour < 21) {
    return `Quiet block this ${day} evening — widen your radius to catch spots still pouring.`;
  }
  return `Late ${day} night — widen your search or check all spots nearby for tomorrow's run.`;
}

const RADIUS_STEPS = [5, 15, 30, 50, 100] as const;

export function getNextWiderRadius(currentRadius: number): number {
  for (const step of RADIUS_STEPS) {
    if (step > currentRadius) return step;
  }
  return 100;
}

export function formatDistanceMiles(miles: number): string {
  if (!Number.isFinite(miles) || miles <= 0) return '0.0';
  return miles < 10 ? miles.toFixed(1) : String(Math.round(miles));
}

export function haversineDistanceMeters(a: Coordinates, b: Coordinates): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function metersToRoundedMiles(meters: number): number {
  const miles = meters / 1609.344;
  return Math.round(miles * 10) / 10;
}

export function buildDirectionsUrl(
  venue: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  },
  platform: string = 'ios'
): string {
  const label = encodeURIComponent(venue.name);
  const coords = `${venue.latitude},${venue.longitude}`;
  if (platform === 'ios') {
    return `http://maps.apple.com/?daddr=${coords}&q=${label}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${coords}`;
}
