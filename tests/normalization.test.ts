import { describe, it, expect } from 'vitest';
import { normalizeAddress, parseAddressComponents } from '../src/lib/normalization/address';
import { generateCacheKey, cacheKeyFromNormalized } from '../src/lib/normalization/hash';

describe('normalizeAddress', () => {
  it('converts to uppercase', () => {
    expect(normalizeAddress('123 main street')).toBe('123 MAIN ST');
  });

  it('normalizes street suffixes', () => {
    expect(normalizeAddress('100 Oak Avenue')).toBe('100 OAK AVE');
    expect(normalizeAddress('200 Pine Road')).toBe('200 PINE RD');
    expect(normalizeAddress('300 Elm Drive')).toBe('300 ELM DR');
    expect(normalizeAddress('400 Cedar Court')).toBe('400 CEDAR CT');
    expect(normalizeAddress('500 Maple Lane')).toBe('500 MAPLE LN');
    expect(normalizeAddress('600 Birch Boulevard')).toBe('600 BIRCH BLVD');
  });

  it('normalizes directional prefixes', () => {
    expect(normalizeAddress('123 North Main St')).toBe('123 N MAIN ST');
    expect(normalizeAddress('456 South Oak Ave')).toBe('456 S OAK AVE');
    expect(normalizeAddress('789 East Elm Drive')).toBe('789 E ELM DR');
    expect(normalizeAddress('101 West Pine Road')).toBe('101 W PINE RD');
  });

  it('strips punctuation', () => {
    expect(normalizeAddress('123 Main St., Apt. #5')).toBe('123 MAIN ST APT 5');
  });

  it('collapses whitespace', () => {
    expect(normalizeAddress('123   Main    Street')).toBe('123 MAIN ST');
  });

  it('handles empty input', () => {
    expect(normalizeAddress('')).toBe('');
  });

  it('handles full addresses', () => {
    const result = normalizeAddress('1234 Pearl Street, Boulder, CO 80302');
    expect(result).toBe('1234 PEARL ST BOULDER CO 80302');
  });
});

describe('parseAddressComponents', () => {
  it('extracts zip code', () => {
    const result = parseAddressComponents('123 Main St, Boulder, CO 80302');
    expect(result.zip).toBe('80302');
  });

  it('extracts state', () => {
    const result = parseAddressComponents('123 Main St, Boulder, CO 80302');
    expect(result.state).toBe('CO');
  });

  it('extracts street', () => {
    const result = parseAddressComponents('123 Main St, Boulder, CO 80302');
    expect(result.street).toBe('123 MAIN ST');
  });

  it('handles missing zip', () => {
    const result = parseAddressComponents('123 Main St, Boulder, CO');
    expect(result.zip).toBe(null);
  });
});

describe('generateCacheKey', () => {
  it('returns consistent hash for same address', () => {
    const key1 = generateCacheKey('123 Main Street, Boulder, CO 80302');
    const key2 = generateCacheKey('123 Main Street, Boulder, CO 80302');
    expect(key1).toBe(key2);
  });

  it('returns same hash for equivalent addresses', () => {
    const key1 = generateCacheKey('123 Main Street, Boulder, CO 80302');
    const key2 = generateCacheKey('123 main street, boulder, co 80302');
    expect(key1).toBe(key2);
  });

  it('returns same hash for normalized variations', () => {
    const key1 = generateCacheKey('123 Main St, Boulder, CO 80302');
    const key2 = generateCacheKey('123 Main Street, Boulder, CO 80302');
    expect(key1).toBe(key2);
  });

  it('returns different hash for different addresses', () => {
    const key1 = generateCacheKey('123 Main St, Boulder, CO 80302');
    const key2 = generateCacheKey('456 Oak Ave, Denver, CO 80201');
    expect(key1).not.toBe(key2);
  });

  it('returns 32-character hex string', () => {
    const key = generateCacheKey('123 Main St, Boulder, CO 80302');
    expect(key).toMatch(/^[a-f0-9]{32}$/);
  });
});

describe('cacheKeyFromNormalized', () => {
  it('matches generateCacheKey for normalized input', () => {
    const normalized = normalizeAddress('123 Main Street, Boulder, CO 80302');
    const key1 = cacheKeyFromNormalized(normalized);
    const key2 = generateCacheKey('123 Main Street, Boulder, CO 80302');
    expect(key1).toBe(key2);
  });
});
