/**
 * Address normalization utilities
 * Standardizes addresses for consistent matching
 */

const SUFFIX_MAP: Record<string, string> = {
  'STREET': 'ST',
  'AVENUE': 'AVE',
  'ROAD': 'RD',
  'DRIVE': 'DR',
  'COURT': 'CT',
  'LANE': 'LN',
  'PLACE': 'PL',
  'BOULEVARD': 'BLVD',
  'CIRCLE': 'CIR',
  'HIGHWAY': 'HWY',
  'PARKWAY': 'PKWY',
  'TERRACE': 'TER',
  'TRAIL': 'TRL',
  'WAY': 'WAY',
  'NORTH': 'N',
  'SOUTH': 'S',
  'EAST': 'E',
  'WEST': 'W',
  'NORTHEAST': 'NE',
  'NORTHWEST': 'NW',
  'SOUTHEAST': 'SE',
  'SOUTHWEST': 'SW',
  'APARTMENT': 'APT',
  'SUITE': 'STE',
  'UNIT': 'UNIT',
  'BUILDING': 'BLDG',
  'FLOOR': 'FL',
};

export function normalizeAddress(address: string): string {
  if (!address) return '';

  let normalized = address
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = normalized.split(' ');
  const normalizedWords = words.map((word) => SUFFIX_MAP[word] || word);

  return normalizedWords.join(' ');
}

export function parseAddressComponents(address: string): {
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
} {
  // Parse before normalizing to preserve comma structure
  const upper = address.toUpperCase();
  const zipMatch = upper.match(/\b(\d{5})(?:[-\s]?\d{4})?\s*$/);
  const zip = zipMatch ? zipMatch[1] : null;

  // State is typically before the zip
  const stateMatch = upper.match(/\b([A-Z]{2})\s+\d{5}/);
  const state = stateMatch ? stateMatch[1] : null;

  let street: string | null = null;
  let city: string | null = null;

  // Split by comma to get address parts
  const parts = address
    .replace(/\s*\d{5}(?:[-\s]?\d{4})?\s*$/, '') // Remove zip
    .replace(/\s*,?\s*[A-Z]{2}\s*$/i, '') // Remove state
    .split(/\s*,\s*/);

  if (parts.length >= 2) {
    street = normalizeAddress(parts[0]) || null;
    city = normalizeAddress(parts[parts.length - 1]) || null;
  } else if (parts.length === 1) {
    street = normalizeAddress(parts[0]) || null;
  }

  return { street, city, state, zip };
}
