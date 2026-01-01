/**
 * Owner name normalization utilities
 */

const ENTITY_MAP: Record<string, string> = {
  'LIMITED LIABILITY COMPANY': 'LLC',
  'LIMITED LIABILITY CO': 'LLC',
  'L L C': 'LLC',
  'INCORPORATED': 'INC',
  'INCORP': 'INC',
  'CORPORATION': 'CORP',
  'COMPANY': 'CO',
  'TRUST': 'TRUST',
  'REVOCABLE TRUST': 'REV TRUST',
  'REVOCABLE LIVING TRUST': 'REV TRUST',
  'LIVING TRUST': 'LIV TRUST',
  'FAMILY TRUST': 'FAM TRUST',
  'IRREVOCABLE TRUST': 'IRREV TRUST',
  'TRUSTEES': 'TR',
  'TRUSTEE': 'TR',
  'AS TRUSTEE': 'TR',
  'PARTNERSHIP': 'PTNR',
  'LIMITED PARTNERSHIP': 'LP',
  'GENERAL PARTNERSHIP': 'GP',
  'LIMITED': 'LTD',
  'ASSOCIATES': 'ASSOC',
  'ASSOCIATION': 'ASSN',
  'ESTATE OF': 'EST',
  'THE ESTATE OF': 'EST',
  'ETAL': 'ET AL',
  'ET AL': 'ET AL',
  'AND': '&',
  'HUSBAND AND WIFE': 'H&W',
  'JOINT TENANTS': 'JT',
  'TENANTS IN COMMON': 'TIC',
};

const NOISE_WORDS = new Set(['THE', 'OF', 'A', 'AN']);

export function normalizeOwnerName(name: string): string {
  if (!name) return '';

  let normalized = name
    .toUpperCase()
    .replace(/[^A-Z0-9\s&]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Replace multi-word entity types first
  for (const [pattern, replacement] of Object.entries(ENTITY_MAP)) {
    if (pattern.includes(' ')) {
      const regex = new RegExp(`\\b${pattern.replace(/\s+/g, '\\s+')}\\b`, 'g');
      normalized = normalized.replace(regex, replacement);
    }
  }

  // Replace single-word entity types
  const words = normalized.split(' ');
  const normalizedWords = words
    .map((word) => ENTITY_MAP[word] || word)
    .filter((word) => !NOISE_WORDS.has(word) || word.length > 2);

  return normalizedWords.join(' ').replace(/\s+/g, ' ').trim();
}

export function isBusinessEntity(normalizedName: string): boolean {
  const indicators = [
    'LLC', 'INC', 'CORP', 'CO', 'TRUST', 'LP', 'GP', 'LTD',
    'ASSOC', 'ASSN', 'PTNR', 'HOLDINGS', 'PROPERTIES', 'INVESTMENTS',
  ];
  return indicators.some((ind) => normalizedName.includes(ind));
}
