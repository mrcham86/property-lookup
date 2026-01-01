/**
 * Cache key generation for address lookups
 */

import * as crypto from 'crypto';
import { normalizeAddress } from './address';

/**
 * Generate a stable cache key from a raw address
 * Uses SHA-256 hash of the normalized address
 */
export function generateCacheKey(addressRaw: string): string {
  const normalized = normalizeAddress(addressRaw);
  return crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 32);
}

/**
 * Generate cache key from already-normalized address
 */
export function cacheKeyFromNormalized(addressNorm: string): string {
  return crypto.createHash('sha256').update(addressNorm).digest('hex').slice(0, 32);
}
