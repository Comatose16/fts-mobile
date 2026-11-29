export type EventType = 'HAPPY_HOUR' | 'SPECIAL';

export type SpecialFilter = 'ALL' | 'HAPPY_HOUR' | 'SPECIAL' | 'ENDING_SOON';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface SpecialResponse {
  id: number;
  type: EventType;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  localStartTime: string;
  localEndTime: string;
  drinkSpecials: string | null;
  foodSpecials: string | null;
  conditions: string | null;
  active: boolean;
}

export interface LiveVenueResponse {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  distanceMeters: number;
  distanceMiles: number;
  specials: SpecialResponse[];
}

export interface NearbyVenueResponse {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  distanceMeters: number;
  distanceMiles: number;
}

export interface VenueResponse {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

export interface SpatialQueryParams {
  latitude: number;
  longitude: number;
  radiusInMiles?: number;
  limit?: number;
  offset?: number;
}
