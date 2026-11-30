import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { fetchLiveVenues, fetchNearbyVenues } from '../api/venues';
import type {
  LiveVenueResponse,
  NearbyVenueResponse,
  SpecialFilter,
} from '../types/api';
import {
  filterLiveVenues,
  pruneExpiredLiveVenues,
  sortVenuesByDistance,
} from '../utils/specials';
import { useLocation } from './LocationContext';

const FOREGROUND_REFRESH_THRESHOLD_MS = 60_000;

interface VenuesContextValue {
  radiusInMiles: number;
  setRadiusInMiles: (radius: number) => void;
  activeFilter: SpecialFilter;
  setActiveFilter: (filter: SpecialFilter) => void;
  liveVenues: LiveVenueResponse[];
  filteredLiveVenues: LiveVenueResponse[];
  nearbyVenues: NearbyVenueResponse[];
  isLoadingLive: boolean;
  isLoadingNearby: boolean;
  isRefreshing: boolean;
  hasLoadedLiveOnce: boolean;
  liveError: string | null;
  nearbyError: string | null;
  now: Date;
  isFilterSheetOpen: boolean;
  openFilterSheet: () => void;
  closeFilterSheet: () => void;
  isNeighborhoodModalOpen: boolean;
  openNeighborhoodModal: () => void;
  closeNeighborhoodModal: () => void;
  refreshAll: () => Promise<LiveVenueResponse[]>;
  getLiveVenueById: (id: number) => LiveVenueResponse | undefined;
}

const VenuesContext = createContext<VenuesContextValue | null>(null);

export function VenuesProvider({ children }: { children: React.ReactNode }) {
  const { coordinates, status: locationStatus } = useLocation();

  const [radiusInMiles, setRadiusState] = useState<number>(5);
  const [activeFilter, setActiveFilter] = useState<SpecialFilter>('ALL');

  const [rawLiveVenues, setRawLiveVenues] = useState<LiveVenueResponse[]>([]);
  const [nearbyVenues, setNearbyVenues] = useState<NearbyVenueResponse[]>([]);

  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  const [isLoadingNearby, setIsLoadingNearby] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [hasLoadedLiveOnce, setHasLoadedLiveOnce] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [nearbyError, setNearbyError] = useState<string | null>(null);

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState<boolean>(false);
  const [isNeighborhoodModalOpen, setIsNeighborhoodModalOpen] =
    useState<boolean>(false);

  const [now, setNow] = useState<Date>(() => new Date());
  const abortRef = useRef<AbortController | null>(null);
  const lastFetchedAtRef = useRef<number>(0);
  const appStateRef = useRef<string>(AppState.currentState ?? 'active');
  const liveVenuesRef = useRef<LiveVenueResponse[]>([]);

  // Keep countdown badges ("46 min left") and header clock fresh every 30s.
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  const setRadiusInMiles = useCallback((radius: number) => {
    const clamped = Math.min(100, Math.max(1, Math.round(radius)));
    setRadiusState(clamped);
  }, []);

  const loadVenues = useCallback(
    async (opts?: {
      refreshing?: boolean;
      silent?: boolean;
    }): Promise<LiveVenueResponse[]> => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (opts?.refreshing) {
        setIsRefreshing(true);
      } else if (!opts?.silent) {
        setIsLoadingLive(true);
        setIsLoadingNearby(true);
      }

      setLiveError(null);
      setNearbyError(null);

      const query = {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        radiusInMiles,
        limit: 50,
        offset: 0,
      };

      const [liveResult, nearbyResult] = await Promise.allSettled([
        fetchLiveVenues(query, controller.signal),
        fetchNearbyVenues(query, controller.signal),
      ]);

      if (controller.signal.aborted) {
        return liveVenuesRef.current;
      }

      const fetchedAt = new Date();
      let nextLive = liveVenuesRef.current;

      if (liveResult.status === 'fulfilled') {
        const sortedLive = sortVenuesByDistance(liveResult.value);
        setRawLiveVenues(sortedLive);
        nextLive = pruneExpiredLiveVenues(sortedLive, fetchedAt);
        liveVenuesRef.current = nextLive;
        lastFetchedAtRef.current = fetchedAt.getTime();
      } else {
        const message =
          liveResult.reason instanceof Error
            ? liveResult.reason.message
            : 'Unable to reach venue-service.';
        setLiveError(message);
      }

      if (nearbyResult.status === 'fulfilled') {
        setNearbyVenues(sortVenuesByDistance(nearbyResult.value));
      } else {
        const message =
          nearbyResult.reason instanceof Error
            ? nearbyResult.reason.message
            : 'Unable to load nearby venues.';
        setNearbyError(message);
      }

      setHasLoadedLiveOnce(true);
      setNow(fetchedAt);
      setIsLoadingLive(false);
      setIsLoadingNearby(false);
      setIsRefreshing(false);
      return nextLive;
    },
    [coordinates.latitude, coordinates.longitude, radiusInMiles]
  );

  useEffect(() => {
    if (locationStatus !== 'gps' && locationStatus !== 'neighborhood') {
      return;
    }
    loadVenues();
    return () => {
      abortRef.current?.abort();
    };
  }, [locationStatus, loadVenues]);

  // Refresh live specials automatically when returning to the app after >60s.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasBackgrounded =
        appStateRef.current === 'background' ||
        appStateRef.current === 'inactive';
      appStateRef.current = nextState;

      if (
        wasBackgrounded &&
        nextState === 'active' &&
        (locationStatus === 'gps' || locationStatus === 'neighborhood')
      ) {
        setNow(new Date());
        if (
          Date.now() - lastFetchedAtRef.current >=
          FOREGROUND_REFRESH_THRESHOLD_MS
        ) {
          void loadVenues({ silent: true });
        }
      }
    });

    return () => subscription.remove();
  }, [locationStatus, loadVenues]);

  const refreshAll = useCallback(async (): Promise<LiveVenueResponse[]> => {
    return loadVenues({ refreshing: true });
  }, [loadVenues]);

  const liveVenues = useMemo(() => {
    const active = pruneExpiredLiveVenues(rawLiveVenues, now);
    liveVenuesRef.current = active;
    return active;
  }, [rawLiveVenues, now]);

  const filteredLiveVenues = useMemo(
    () => filterLiveVenues(liveVenues, activeFilter, now),
    [liveVenues, activeFilter, now]
  );

  const getLiveVenueById = useCallback(
    (id: number) => liveVenues.find((venue) => venue.id === id),
    [liveVenues]
  );

  const openFilterSheet = useCallback(() => setIsFilterSheetOpen(true), []);
  const closeFilterSheet = useCallback(() => setIsFilterSheetOpen(false), []);
  const openNeighborhoodModal = useCallback(
    () => setIsNeighborhoodModalOpen(true),
    []
  );
  const closeNeighborhoodModal = useCallback(
    () => setIsNeighborhoodModalOpen(false),
    []
  );

  const value = useMemo<VenuesContextValue>(
    () => ({
      radiusInMiles,
      setRadiusInMiles,
      activeFilter,
      setActiveFilter,
      liveVenues,
      filteredLiveVenues,
      nearbyVenues,
      isLoadingLive,
      isLoadingNearby,
      isRefreshing,
      hasLoadedLiveOnce,
      liveError,
      nearbyError,
      now,
      isFilterSheetOpen,
      openFilterSheet,
      closeFilterSheet,
      isNeighborhoodModalOpen,
      openNeighborhoodModal,
      closeNeighborhoodModal,
      refreshAll,
      getLiveVenueById,
    }),
    [
      radiusInMiles,
      setRadiusInMiles,
      activeFilter,
      liveVenues,
      filteredLiveVenues,
      nearbyVenues,
      isLoadingLive,
      isLoadingNearby,
      isRefreshing,
      hasLoadedLiveOnce,
      liveError,
      nearbyError,
      now,
      isFilterSheetOpen,
      openFilterSheet,
      closeFilterSheet,
      isNeighborhoodModalOpen,
      openNeighborhoodModal,
      closeNeighborhoodModal,
      refreshAll,
      getLiveVenueById,
    ]
  );

  return (
    <VenuesContext.Provider value={value}>{children}</VenuesContext.Provider>
  );
}

export function useVenues(): VenuesContextValue {
  const ctx = useContext(VenuesContext);
  if (!ctx) {
    throw new Error('useVenues must be used within a VenuesProvider');
  }
  return ctx;
}
