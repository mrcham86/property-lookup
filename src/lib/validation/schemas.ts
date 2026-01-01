/**
 * Zod validation schemas - V1 Address-only
 */

import { z } from 'zod';

// V1: Address-only lookup request
export const LookupRequestSchema = z.object({
  property_address: z.string().min(1, 'Property address is required').max(1000),
});

export type LookupRequest = z.infer<typeof LookupRequestSchema>;

// Evidence artifact schema
export const EvidenceSchema = z.object({
  type: z.enum(['assessor', 'recorder', 'geocode', 'debug']),
  source_url: z.string().nullable(),
  retrieved_at: z.string(),
  artifact_path: z.string().nullable(),
});

export type Evidence = z.infer<typeof EvidenceSchema>;

// Candidate record schema
export const CandidateSchema = z.object({
  parcel_apn: z.string().nullable(),
  assessor_owner: z.string().nullable(),
  property_address: z.string().nullable(),
  source_url: z.string().nullable(),
});

export type Candidate = z.infer<typeof CandidateSchema>;

// V1 status: records_found | not_found | needs_review
export const LookupStatusSchema = z.enum(['records_found', 'not_found', 'needs_review']);
export type LookupStatus = z.infer<typeof LookupStatusSchema>;

// V1 output schema
export const LookupOutputSchema = z.object({
  job_id: z.string().uuid(),
  status: LookupStatusSchema,
  state: z.string().nullable(),
  county: z.string().nullable(),
  normalized_address: z.string(),
  candidates: z.array(CandidateSchema),
  explanations: z.array(z.string()),
  evidence: z.array(EvidenceSchema),
  error_code: z.string().nullable(),
});

export type LookupOutput = z.infer<typeof LookupOutputSchema>;

// Job status for polling
export const JobStatusSchema = z.enum(['queued', 'running', 'complete', 'error']);
export type JobStatus = z.infer<typeof JobStatusSchema>;
