/**
 * Geocoder interface and stub implementation
 * V1: Colorado-only with hardcoded sample addresses
 */

import { normalizeAddress } from '../normalization/address';

export interface GeocoderResult {
  state: string | null;
  countyName: string | null;
  countyFips: string | null;
  normalizedAddress: string;
}

export interface Geocoder {
  resolveCounty(addressRaw: string): Promise<GeocoderResult>;
}

// 5 hardcoded sample CO addresses for V1 stub
const SAMPLE_ADDRESSES: Array<{
  pattern: RegExp;
  county: string;
  fips: string;
}> = [
  // Boulder County - matches Boulder, Longmont, Louisville, Lafayette
  { pattern: /\bBOULDER\b/i, county: 'Boulder County', fips: '08013' },
  { pattern: /\bLONGMONT\b/i, county: 'Boulder County', fips: '08013' },
  // Denver County
  { pattern: /\bDENVER\b/i, county: 'Denver County', fips: '08031' },
  // Jefferson County - matches Golden, Lakewood, Arvada
  { pattern: /\bGOLDEN\b/i, county: 'Jefferson County', fips: '08059' },
  { pattern: /\bLAKEWOOD\b/i, county: 'Jefferson County', fips: '08059' },
  // Arapahoe County - matches Aurora, Centennial
  { pattern: /\bAURORA\b/i, county: 'Arapahoe County', fips: '08005' },
  // El Paso County - matches Colorado Springs
  { pattern: /\bCOLORADO SPRINGS\b/i, county: 'El Paso County', fips: '08041' },
];

/**
 * Stub geocoder for V1 - Colorado only
 * In production, replace with real geocoding API (Google, Mapbox, etc.)
 */
export class StubGeocoder implements Geocoder {
  async resolveCounty(addressRaw: string): Promise<GeocoderResult> {
    const normalizedAddress = normalizeAddress(addressRaw);

    // Check if Colorado
    const isColorado = /\bCO\b|\bCOLORADO\b/i.test(addressRaw);
    if (!isColorado) {
      return {
        state: null,
        countyName: null,
        countyFips: null,
        normalizedAddress,
      };
    }

    // Try to match a known county
    for (const sample of SAMPLE_ADDRESSES) {
      if (sample.pattern.test(addressRaw)) {
        return {
          state: 'CO',
          countyName: sample.county,
          countyFips: sample.fips,
          normalizedAddress,
        };
      }
    }

    // Colorado but unknown county
    return {
      state: 'CO',
      countyName: null,
      countyFips: null,
      normalizedAddress,
    };
  }
}

// Default geocoder instance
export const geocoder = new StubGeocoder();

// Result type for geocode function
import { Result, success, failure, makeError, ErrorCode } from '../errors/types';

type GeocodeResult = Result<{
  state: string;
  countyName: string;
  countyFips: string | null;
  normalizedAddress: string;
}>;

/**
 * Synchronous geocode function for job engine
 */
export function geocode(addressRaw: string): GeocodeResult {
  const normalizedAddress = normalizeAddress(addressRaw);

  // Check if Colorado
  const isColorado = /\bCO\b|\bCOLORADO\b/i.test(addressRaw);
  if (!isColorado) {
    return failure(
      makeError(
        ErrorCode.UNSUPPORTED_COUNTY,
        'Only Colorado addresses are supported in V1',
        { address: addressRaw }
      )
    );
  }

  // Try to match a known county
  for (const sample of SAMPLE_ADDRESSES) {
    if (sample.pattern.test(addressRaw)) {
      return success({
        state: 'CO',
        countyName: sample.county,
        countyFips: sample.fips,
        normalizedAddress,
      });
    }
  }

  // Colorado but unknown county
  return failure(
    makeError(
      ErrorCode.UNSUPPORTED_COUNTY,
      'Could not determine county from address',
      { address: addressRaw }
    )
  );
}
