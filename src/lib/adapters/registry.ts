/**
 * County Registry - Pure data config mapping county -> adapter strategy
 * Default unknown/unsupported county -> UnsupportedAdapter
 */

export type AdapterType = 'fixture' | 'playwright' | 'unsupported';

export interface CountyConfig {
  adapter: AdapterType;
  baseUrl?: string;
  searchPath?: string;
  fixturePath?: string;
  selectors?: {
    resultsTable?: string;
    resultRows?: string;
    ownerField?: string;
    apnField?: string;
    addressField?: string;
    detailLink?: string;
  };
}

export interface StateRegistry {
  [countyName: string]: CountyConfig;
}

export interface CountryRegistry {
  [stateCode: string]: StateRegistry;
}

/**
 * County configuration registry
 * V1: Only Boulder County has a fixture adapter; rest are unsupported
 */
export const COUNTY_REGISTRY: CountryRegistry = {
  CO: {
    'Boulder County': {
      adapter: 'fixture',
      fixturePath: 'fixtures/single-result.html',
      baseUrl: 'https://www.bouldercounty.org',
      searchPath: '/assessor/property-search',
      selectors: {
        resultsTable: 'table.results',
        resultRows: 'tbody tr',
        ownerField: '.owner',
        apnField: '.apn',
        addressField: '.address',
      },
    },
    'Denver County': {
      adapter: 'unsupported',
    },
    'Jefferson County': {
      adapter: 'unsupported',
    },
    'Arapahoe County': {
      adapter: 'unsupported',
    },
    'El Paso County': {
      adapter: 'unsupported',
    },
  },
};

/**
 * Get county config, returns null if not found
 */
export function getCountyConfig(state: string, county: string): CountyConfig | null {
  const stateRegistry = COUNTY_REGISTRY[state];
  if (!stateRegistry) return null;
  return stateRegistry[county] || null;
}

/**
 * Check if a county has a working adapter (not unsupported)
 */
export function isCountySupported(state: string, county: string): boolean {
  const config = getCountyConfig(state, county);
  return config !== null && config.adapter !== 'unsupported';
}

/**
 * Get adapter type for a county, defaults to 'unsupported'
 */
export function getAdapterType(state: string, county: string): AdapterType {
  const config = getCountyConfig(state, county);
  return config?.adapter ?? 'unsupported';
}
