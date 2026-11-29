import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import type { Coordinates } from '../types/api';

const LOCATION_STORAGE_KEY = 'fts:location-choice';

/** Default Inglewood, CA center per architecture conventions. */
export const INGLEWOOD_CENTER: Coordinates = {
  latitude: 33.9617,
  longitude: -118.3531,
};

export interface NeighborhoodPreset {
  id: string;
  label: string;
  subtitle: string;
  coordinates: Coordinates;
}

export const NEIGHBORHOOD_PRESETS: NeighborhoodPreset[] = [
  {
    id: 'inglewood-market',
    label: 'Inglewood, CA',
    subtitle: 'Market St & Downtown Inglewood',
    coordinates: { latitude: 33.9617, longitude: -118.3531 },
  },
  {
    id: 'sofi-hollywood-park',
    label: 'Hollywood Park',
    subtitle: 'SoFi Stadium & Century Blvd',
    coordinates: { latitude: 33.9535, longitude: -118.3392 },
  },
  {
    id: 'imperial-inglewood',
    label: 'South Inglewood',
    subtitle: 'Imperial Hwy & Prairie Ave',
    coordinates: { latitude: 33.931, longitude: -118.3374 },
  },
  {
    id: 'westchester-lax',
    label: 'Westchester',
    subtitle: 'Sepulveda & Manchester',
    coordinates: { latitude: 33.9598, longitude: -118.3965 },
  },
  {
    id: 'culver-city',
    label: 'Culver City',
    subtitle: 'Downtown Culver & Washington Blvd',
    coordinates: { latitude: 34.0211, longitude: -118.3965 },
  },
];

export type LocationStatus = 'checking' | 'unresolved' | 'gps' | 'neighborhood';

interface LocationContextValue {
  status: LocationStatus;
  coordinates: Coordinates;
  locationLabel: string;
  isLocating: boolean;
  permissionError: string | null;
  requestGpsLocation: () => Promise<boolean>;
  selectNeighborhood: (preset: NeighborhoodPreset) => Promise<void>;
}

const LocationContext = createContext<LocationContextValue | null>(null);

async function reverseGeocodeLabel(coords: Coordinates): Promise<string> {
  try {
    const [place] = await Location.reverseGeocodeAsync(coords);
    if (place?.city && place?.region) {
      return `${place.city}, ${place.region}`;
    }
    if (place?.city) return place.city;
    if (place?.subregion) return place.subregion;
  } catch {
    // Geocoder can fail offline or on simulators without network geocoding.
  }
  return 'Inglewood, CA';
}

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<LocationStatus>('checking');
  const [coordinates, setCoordinates] = useState<Coordinates>(INGLEWOOD_CENTER);
  const [locationLabel, setLocationLabel] = useState<string>('Inglewood, CA');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function hydrateLocation() {
      try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (permission.granted) {
          if (!active) return;
          setStatus('gps');
          try {
            const position = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });
            if (!active) return;
            const nextCoords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            setCoordinates(nextCoords);
            const label = await reverseGeocodeLabel(nextCoords);
            if (active) setLocationLabel(label);
          } catch {
            // Fall back to Inglewood center while remaining unlocked.
            if (active) {
              setCoordinates(INGLEWOOD_CENTER);
              setLocationLabel('Inglewood, CA');
            }
          }
          return;
        }

        const saved = await AsyncStorage.getItem(LOCATION_STORAGE_KEY);
        if (saved && active) {
          const parsed = JSON.parse(saved) as Partial<NeighborhoodPreset>;
          if (parsed.coordinates && parsed.label) {
            setCoordinates(parsed.coordinates);
            setLocationLabel(parsed.label);
            setStatus('neighborhood');
            return;
          }
        }
      } catch {
        // Ignore hydration errors and show onboarding permission gate.
      }

      if (active) {
        setStatus('unresolved');
      }
    }

    hydrateLocation();
    return () => {
      active = false;
    };
  }, []);

  const requestGpsLocation = useCallback(async (): Promise<boolean> => {
    setIsLocating(true);
    setPermissionError(null);
    try {
      const { status: permStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (permStatus !== Location.PermissionStatus.GRANTED) {
        setPermissionError(
          'Location access was denied. Pick a neighborhood below or enable GPS in Settings.'
        );
        return false;
      }

      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const nextCoords: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setCoordinates(nextCoords);
        const label = await reverseGeocodeLabel(nextCoords);
        setLocationLabel(label);
      } catch {
        // Simulator without simulated GPS falls back to Inglewood, CA center.
        setCoordinates(INGLEWOOD_CENTER);
        setLocationLabel('Inglewood, CA');
      }

      setStatus('gps');
      await AsyncStorage.removeItem(LOCATION_STORAGE_KEY).catch(() => {});
      return true;
    } catch {
      setPermissionError(
        'Could not read your GPS coordinates. Falling back to Inglewood, CA.'
      );
      setCoordinates(INGLEWOOD_CENTER);
      setLocationLabel('Inglewood, CA');
      setStatus('neighborhood');
      return true;
    } finally {
      setIsLocating(false);
    }
  }, []);

  const selectNeighborhood = useCallback(async (preset: NeighborhoodPreset) => {
    setPermissionError(null);
    setCoordinates(preset.coordinates);
    setLocationLabel(preset.label);
    setStatus('neighborhood');
    await AsyncStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(preset)).catch(
      () => {}
    );
  }, []);

  const value = useMemo<LocationContextValue>(
    () => ({
      status,
      coordinates,
      locationLabel,
      isLocating,
      permissionError,
      requestGpsLocation,
      selectNeighborhood,
    }),
    [
      status,
      coordinates,
      locationLabel,
      isLocating,
      permissionError,
      requestGpsLocation,
      selectNeighborhood,
    ]
  );

  return (
    <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
  );
}

export function useLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return ctx;
}
