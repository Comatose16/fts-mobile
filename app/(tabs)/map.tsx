import React from 'react';
import { useRouter } from 'expo-router';
import { useVenues } from '../../src/context/VenuesContext';
import { MapViewCanvas } from '../../src/components/MapViewCanvas';

export default function MapTabScreen() {
  const router = useRouter();
  const { filteredLiveVenues } = useVenues();

  return (
    <MapViewCanvas
      venues={filteredLiveVenues}
      onSwitchToList={() => router.navigate('/(tabs)')}
      onSelectVenueDetail={(venueId) => router.push(`/venues/${venueId}`)}
    />
  );
}
