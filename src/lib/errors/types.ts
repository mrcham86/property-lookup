/**
 * Typed error codes for agentic recovery
 */

export const ErrorCode = {
  UNSUPPORTED_COUNTY: 'UNSUPPORTED_COUNTY',
  NO_RESULTS: 'NO_RESULTS',
  MULTIPLE_RESULTS: 'MULTIPLE_RESULTS',
  CAPTCHA: 'CAPTCHA',
  TIMEOUT: 'TIMEOUT',
  SELECTOR_CHANGED: 'SELECTOR_CHANGED',
  SITE_DOWN: 'SITE_DOWN',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface Evidence {
  type: 'assessor' | 'recorder' | 'geocode' | 'debug';
  step: 'search' | 'detail' | 'parse';
  content_type: 'text/html' | 'image/png' | 'application/json';
  source_url?: string;
  retrieved_at: string;
  artifact_path?: string;
}

export interface LookupError {
  code: ErrorCode;
  message: string;
  context?: Record<string, unknown>;
  evidence: Evidence[];
}

export interface Candidate {
  parcel_apn: string | null;
  assessor_owner: string | null;
  property_address: string | null;
  source_url: string | null;
}

export interface LookupSuccess {
  candidates: Candidate[];
  evidence: Evidence[];
}

// Result type for adapter returns
export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: LookupError };

export type AdapterResult = Result<LookupSuccess>;

// Helper functions
export function success<T>(data: T): { ok: true; data: T } {
  return { ok: true, data };
}

export function failure(error: LookupError): { ok: false; error: LookupError } {
  return { ok: false, error };
}

export function makeError(
  code: ErrorCode,
  message: string,
  context?: Record<string, unknown>,
  evidence: Evidence[] = []
): LookupError {
  return { code, message, context, evidence };
}
