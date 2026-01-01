/**
 * Fixture Adapter Tests
 */

import { describe, it, expect } from 'vitest';
import { createTestFixtureAdapter } from '../src/lib/adapters/fixture-adapter';
import { ErrorCode } from '../src/lib/errors/types';

describe('FixtureAdapter', () => {
  describe('single-result.html', () => {
    it('should parse single result correctly', async () => {
      const adapter = createTestFixtureAdapter('fixtures/single-result.html');
      const result = await adapter.lookup({
        addressNorm: '1234 PEARL ST BOULDER CO 80302',
        addressRaw: '1234 Pearl St, Boulder, CO 80302',
        county: 'Boulder County',
        countyFips: '08013',
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.candidates).toHaveLength(1);
        expect(result.data.candidates[0]).toEqual({
          parcel_apn: 'R0123456',
          assessor_owner: 'SMITH JOHN A',
          property_address: '1234 PEARL ST, BOULDER, CO 80302',
          source_url: 'https://test.example.com',
        });
        expect(result.data.evidence).toHaveLength(1);
        expect(result.data.evidence[0].type).toBe('assessor');
      }
    });
  });

  describe('multiple-results.html', () => {
    it('should parse multiple results correctly', async () => {
      const adapter = createTestFixtureAdapter('fixtures/multiple-results.html');
      const result = await adapter.lookup({
        addressNorm: '1234 PEARL ST BOULDER CO 80302',
        addressRaw: '1234 Pearl St, Boulder, CO 80302',
        county: 'Boulder County',
        countyFips: '08013',
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.candidates).toHaveLength(3);

        expect(result.data.candidates[0].parcel_apn).toBe('R0123456');
        expect(result.data.candidates[0].assessor_owner).toBe('SMITH JOHN A');

        expect(result.data.candidates[1].parcel_apn).toBe('R0123457');
        expect(result.data.candidates[1].assessor_owner).toBe('SMITH JOHN B');

        expect(result.data.candidates[2].parcel_apn).toBe('R0123458');
        expect(result.data.candidates[2].assessor_owner).toBe('JOHNSON MARY L');
      }
    });
  });

  describe('captcha.html', () => {
    it('should detect CAPTCHA and return error', async () => {
      const adapter = createTestFixtureAdapter('fixtures/captcha.html');
      const result = await adapter.lookup({
        addressNorm: '1234 PEARL ST BOULDER CO 80302',
        addressRaw: '1234 Pearl St, Boulder, CO 80302',
        county: 'Boulder County',
        countyFips: '08013',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe(ErrorCode.CAPTCHA);
        expect(result.error.message).toContain('CAPTCHA');
        expect(result.error.evidence).toHaveLength(1);
      }
    });
  });

  describe('no-results.html', () => {
    it('should detect no results and return error', async () => {
      const adapter = createTestFixtureAdapter('fixtures/no-results.html');
      const result = await adapter.lookup({
        addressNorm: '9999 NONEXISTENT ST BOULDER CO 80302',
        addressRaw: '9999 Nonexistent St, Boulder, CO 80302',
        county: 'Boulder County',
        countyFips: '08013',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe(ErrorCode.NO_RESULTS);
        expect(result.error.message).toContain('No property records found');
      }
    });
  });

  describe('missing fixture', () => {
    it('should return SITE_DOWN error for missing file', async () => {
      const adapter = createTestFixtureAdapter('fixtures/nonexistent.html');
      const result = await adapter.lookup({
        addressNorm: '1234 PEARL ST BOULDER CO 80302',
        addressRaw: '1234 Pearl St, Boulder, CO 80302',
        county: 'Boulder County',
        countyFips: '08013',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.code).toBe(ErrorCode.SITE_DOWN);
        expect(result.error.message).toContain('not found');
      }
    });
  });
});
