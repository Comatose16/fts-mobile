import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractMapPinLabel,
  filterLiveVenues,
  formatClockTime,
  getLatestEndTimeLabel,
  getNextWiderRadius,
  getShortVenueName,
  getSpecialUrgency,
  isSpecialCurrentlyRunning,
  pickPrimarySpecial,
  pruneExpiredLiveVenues,
  sortVenuesByDistance,
} from '../utils/specials';
import type { LiveVenueResponse, SpecialResponse } from '../types/api';

const NOW = new Date('2026-11-28T23:14:00Z'); // 3:14 PM PST

function makeSpecial(overrides: Partial<SpecialResponse> = {}): SpecialResponse {
  return {
    id: 1,
    type: 'HAPPY_HOUR',
    title: 'Market Street After-Work Specials',
    description: '$2 off craft beers',
    startTime: '2026-11-28T22:00:00Z',
    endTime: '2026-11-29T02:00:00Z', // 166 min left
    localStartTime: '2:00 PM',
    localEndTime: '6:00 PM',
    drinkSpecials: '$3 Draft Beers',
    foodSpecials: '$5 Cheeseburgers',
    conditions: null,
    active: true,
    ...overrides,
  };
}

function makeVenue(overrides: Partial<LiveVenueResponse> = {}): LiveVenueResponse {
  return {
    id: 1,
    name: 'The Nile Bar',
    address: '207 S Market St, Inglewood, CA 90301',
    latitude: 33.96168,
    longitude: -118.35323,
    timeZone: 'America/Los_Angeles',
    distanceMeters: 482.8,
    distanceMiles: 0.3,
    specials: [makeSpecial()],
    ...overrides,
  };
}

describe('client-side urgency & special helpers', () => {
  it('flags specials closing within 60 minutes as ending soon with countdown', () => {
    const endingSoon = makeSpecial({
      type: 'SPECIAL',
      endTime: '2026-11-29T00:00:00Z', // 46 min left
    });
    const urgency = getSpecialUrgency(endingSoon, NOW);
    assert.equal(urgency.isEndingSoon, true);
    assert.equal(urgency.minutesRemaining, 46);
    assert.equal(urgency.countdownLabel, '46 min left');
  });

  it('also flags HAPPY_HOUR closing within 60 minutes as ending soon (urgency is not a backend type)', () => {
    const closingHappyHour = makeSpecial({
      type: 'HAPPY_HOUR',
      endTime: '2026-11-28T23:34:00Z', // 20 min left
    });
    const urgency = getSpecialUrgency(closingHappyHour, NOW);
    assert.equal(urgency.isEndingSoon, true);
    assert.equal(urgency.countdownLabel, '20 min left');
  });

  it('does not flag specials with 60 or more minutes remaining (strictly < 60 min boundary)', () => {
    const exactSixty = makeSpecial({ endTime: '2026-11-29T00:14:00Z' }); // exactly 60 min left
    const fiftyNine = makeSpecial({ endTime: '2026-11-29T00:13:00Z' }); // 59 min left
    const normal = makeSpecial({ endTime: '2026-11-29T01:00:00Z' });

    assert.equal(getSpecialUrgency(exactSixty, NOW).isEndingSoon, false);
    assert.equal(getSpecialUrgency(exactSixty, NOW).countdownLabel, null);
    assert.equal(getSpecialUrgency(fiftyNine, NOW).isEndingSoon, true);
    assert.equal(getSpecialUrgency(fiftyNine, NOW).countdownLabel, '59 min left');
    assert.equal(getSpecialUrgency(normal, NOW).isEndingSoon, false);
    assert.equal(getSpecialUrgency(normal, NOW).countdownLabel, null);
  });

  it('prioritizes ending-soon specials as the primary card special and respects activeFilter', () => {
    const longHappyHour = makeSpecial({
      id: 1,
      type: 'HAPPY_HOUR',
      endTime: '2026-11-29T03:00:00Z',
    });
    const urgentSpecial = makeSpecial({
      id: 2,
      type: 'SPECIAL',
      endTime: '2026-11-28T23:59:00Z',
    });

    const primaryAll = pickPrimarySpecial([longHappyHour, urgentSpecial], NOW);
    assert.equal(primaryAll?.id, 2);

    const primaryHappyHour = pickPrimarySpecial(
      [longHappyHour, urgentSpecial],
      NOW,
      'HAPPY_HOUR'
    );
    assert.equal(primaryHappyHour?.id, 1);

    const primaryEndingSoon = pickPrimarySpecial(
      [longHappyHour, urgentSpecial],
      NOW,
      'ENDING_SOON'
    );
    assert.equal(primaryEndingSoon?.id, 2);
  });

  it('prunes expired specials & empty venues as time advances and sorts nearest-first', () => {
    const expiredOnlyVenue = makeVenue({
      id: 10,
      distanceMiles: 0.2,
      distanceMeters: 320,
      specials: [makeSpecial({ id: 100, endTime: '2026-11-28T23:00:00Z' })],
    });
    const mixedVenue = makeVenue({
      id: 11,
      distanceMiles: 1.4,
      distanceMeters: 2250,
      specials: [
        makeSpecial({ id: 101, endTime: '2026-11-28T23:00:00Z' }),
        makeSpecial({ id: 102, endTime: '2026-11-29T02:00:00Z' }),
      ],
    });
    const closerVenue = makeVenue({
      id: 12,
      distanceMiles: 0.5,
      distanceMeters: 800,
    });

    const pruned = pruneExpiredLiveVenues(
      [expiredOnlyVenue, mixedVenue, closerVenue],
      NOW
    );
    assert.deepEqual(
      pruned.map((v) => v.id),
      [11, 12]
    );
    assert.deepEqual(
      pruned[0].specials.map((s) => s.id),
      [102]
    );

    const sorted = sortVenuesByDistance(pruned);
    assert.deepEqual(
      sorted.map((v) => v.id),
      [12, 11]
    );
  });

  it('filters live venues client-side by HAPPY_HOUR, SPECIAL, and ENDING_SOON tier', () => {
    const nile = makeVenue({
      id: 1,
      specials: [makeSpecial({ type: 'HAPPY_HOUR', endTime: '2026-11-29T03:00:00Z' })],
    });
    const weavers = makeVenue({
      id: 2,
      name: 'Three Weavers Brewing Company',
      specials: [
        makeSpecial({
          id: 2,
          type: 'SPECIAL',
          title: 'Game Day IPA Pint Special',
          endTime: '2026-11-29T00:00:00Z', // 46 min left
          drinkSpecials: null,
          foodSpecials: null,
        }),
      ],
    });

    assert.equal(filterLiveVenues([nile, weavers], 'ALL', NOW).length, 2);
    assert.deepEqual(
      filterLiveVenues([nile, weavers], 'HAPPY_HOUR', NOW).map((v) => v.id),
      [1]
    );
    assert.deepEqual(
      filterLiveVenues([nile, weavers], 'SPECIAL', NOW).map((v) => v.id),
      [2]
    );
    assert.deepEqual(
      filterLiveVenues([nile, weavers], 'ENDING_SOON', NOW).map((v) => v.id),
      [2]
    );
  });

  it('extracts headline price or ending-soon countdown for map pins', () => {
    const nile = makeVenue();
    assert.deepEqual(extractMapPinLabel(nile, NOW), {
      label: '$3',
      isEndingSoon: false,
    });

    const weavers = makeVenue({
      specials: [
        makeSpecial({
          type: 'SPECIAL',
          endTime: '2026-11-29T00:00:00Z',
          drinkSpecials: null,
          foodSpecials: null,
        }),
      ],
    });
    assert.deepEqual(extractMapPinLabel(weavers, NOW), {
      label: '46 min',
      isEndingSoon: true,
    });
  });

  it('checks currently running events and computes latest end time & wider radius steps', () => {
    const expired = makeSpecial({
      startTime: '2026-11-27T20:00:00Z',
      endTime: '2026-11-27T23:00:00Z',
    });
    assert.equal(isSpecialCurrentlyRunning(expired, NOW), false);
    assert.equal(isSpecialCurrentlyRunning(makeSpecial(), NOW), true);

    assert.equal(
      getLatestEndTimeLabel([
        makeSpecial({ endTime: '2026-11-29T00:00:00Z', localEndTime: '4:00 PM' }),
        makeSpecial({ endTime: '2026-11-29T04:00:00Z', localEndTime: '8:00 PM' }),
      ]),
      '8:00 PM'
    );

    assert.equal(getNextWiderRadius(5), 15);
    assert.equal(getNextWiderRadius(15), 30);
    assert.equal(getNextWiderRadius(100), 100);
    assert.equal(getShortVenueName('The Nile Bar'), 'The Nile');
    assert.equal(formatClockTime(new Date(2026, 10, 28, 19, 14)), '7:14 PM');
  });
});
