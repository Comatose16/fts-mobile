import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildApiUrl, getApiBaseUrl } from '../api/client';

describe('API URL builder', () => {
  it('defaults to localhost:8080 when EXPO_PUBLIC_API_BASE_URL is unset', () => {
    const prev = process.env.EXPO_PUBLIC_API_BASE_URL;
    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    try {
      assert.equal(getApiBaseUrl(), 'http://localhost:8080');
      assert.equal(
        buildApiUrl('/api/v1/venues/live', {
          latitude: 33.9617,
          longitude: -118.3531,
          radiusInMiles: 5,
        }),
        'http://localhost:8080/api/v1/venues/live?latitude=33.9617&longitude=-118.3531&radiusInMiles=5'
      );
    } finally {
      if (prev !== undefined) process.env.EXPO_PUBLIC_API_BASE_URL = prev;
    }
  });

  it('respects EXPO_PUBLIC_API_BASE_URL and trims trailing slashes', () => {
    const prev = process.env.EXPO_PUBLIC_API_BASE_URL;
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.forthestreets.app///';
    try {
      assert.equal(getApiBaseUrl(), 'https://api.forthestreets.app');
      assert.equal(
        buildApiUrl('/api/v1/venues/nearby', {
          latitude: 33.9617,
          longitude: -118.3531,
          radiusInMiles: 15,
          limit: undefined,
        }),
        'https://api.forthestreets.app/api/v1/venues/nearby?latitude=33.9617&longitude=-118.3531&radiusInMiles=15'
      );
    } finally {
      if (prev !== undefined) {
        process.env.EXPO_PUBLIC_API_BASE_URL = prev;
      } else {
        delete process.env.EXPO_PUBLIC_API_BASE_URL;
      }
    }
  });
});
