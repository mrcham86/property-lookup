/**
 * Fixture Adapter - Reads local HTML fixture files for deterministic testing
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  AdapterResult,
  Candidate,
  Evidence,
  ErrorCode,
  success,
  failure,
  makeError,
} from '../errors/types';
import { CountyConfig } from './registry';

export interface FixtureAdapterInput {
  addressNorm: string;
  addressRaw: string;
  county: string;
  countyFips: string | null;
}

/**
 * Parse HTML to extract candidates
 * Simple regex-based parsing for V1 fixtures
 */
function parseFixtureHtml(html: string, sourceUrl: string): {
  candidates: Candidate[];
  hasCaptcha: boolean;
  hasNoResults: boolean;
} {
  // Check for CAPTCHA indicators
  const captchaPatterns = [
    /g-recaptcha/i,
    /recaptcha/i,
    /captcha/i,
    /security.*check/i,
  ];
  const hasCaptcha = captchaPatterns.some((p) => p.test(html));

  // Check for no results
  const noResultsPatterns = [
    /no\s+properties?\s+found/i,
    /no\s+results/i,
    /0\s+records?\s+found/i,
  ];
  const hasNoResults = noResultsPatterns.some((p) => p.test(html));

  // Parse table rows for candidates
  const candidates: Candidate[] = [];

  // Match table rows with class-based cells
  const rowPattern = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const rows = html.match(rowPattern) || [];

  for (const row of rows) {
    // Skip header rows
    if (/<th/i.test(row)) continue;

    // Extract fields
    const apnMatch = row.match(/<td[^>]*class="[^"]*apn[^"]*"[^>]*>([^<]+)</i);
    const ownerMatch = row.match(/<td[^>]*class="[^"]*owner[^"]*"[^>]*>([^<]+)</i);
    const addressMatch = row.match(/<td[^>]*class="[^"]*address[^"]*"[^>]*>([^<]+)</i);

    if (apnMatch || ownerMatch) {
      candidates.push({
        parcel_apn: apnMatch ? apnMatch[1].trim() : null,
        assessor_owner: ownerMatch ? ownerMatch[1].trim() : null,
        property_address: addressMatch ? addressMatch[1].trim() : null,
        source_url: sourceUrl,
      });
    }
  }

  return { candidates, hasCaptcha, hasNoResults };
}

/**
 * Fixture adapter for testing with local HTML files
 */
export class FixtureAdapter {
  readonly name = 'fixture';

  constructor(private config: CountyConfig) {}

  async lookup(input: FixtureAdapterInput): Promise<AdapterResult> {
    const fixturePath = this.config.fixturePath;
    if (!fixturePath) {
      return failure(
        makeError(
          ErrorCode.SELECTOR_CHANGED,
          'No fixture path configured for this county',
          { county: input.county }
        )
      );
    }

    const fullPath = path.join(process.cwd(), fixturePath);
    const sourceUrl = `${this.config.baseUrl || 'file://'}${this.config.searchPath || ''}`;

    // Check if fixture file exists
    if (!fs.existsSync(fullPath)) {
      return failure(
        makeError(
          ErrorCode.SITE_DOWN,
          `Fixture file not found: ${fixturePath}`,
          { path: fullPath }
        )
      );
    }

    const evidence: Evidence[] = [];
    const retrievedAt = new Date().toISOString();

    try {
      const html = fs.readFileSync(fullPath, 'utf-8');

      evidence.push({
        type: 'assessor',
        step: 'search',
        content_type: 'text/html',
        source_url: sourceUrl,
        retrieved_at: retrievedAt,
        artifact_path: fixturePath,
      });

      const { candidates, hasCaptcha, hasNoResults } = parseFixtureHtml(html, sourceUrl);

      // Check for CAPTCHA
      if (hasCaptcha) {
        return failure(
          makeError(
            ErrorCode.CAPTCHA,
            'CAPTCHA detected on assessor site',
            { county: input.county },
            evidence
          )
        );
      }

      // Check for no results
      if (hasNoResults || candidates.length === 0) {
        return failure(
          makeError(
            ErrorCode.NO_RESULTS,
            'No property records found for this address',
            { address: input.addressNorm },
            evidence
          )
        );
      }

      // Check for multiple results
      if (candidates.length > 1) {
        // Still return success but with multiple candidates
        // The job engine can decide how to handle this
        return success({ candidates, evidence });
      }

      return success({ candidates, evidence });
    } catch (err) {
      return failure(
        makeError(
          ErrorCode.SITE_DOWN,
          `Failed to read fixture: ${err}`,
          { path: fullPath },
          evidence
        )
      );
    }
  }
}

/**
 * Create a fixture adapter for testing with a specific fixture file
 */
export function createTestFixtureAdapter(fixturePath: string): FixtureAdapter {
  return new FixtureAdapter({
    adapter: 'fixture',
    fixturePath,
    baseUrl: 'https://test.example.com',
  });
}
