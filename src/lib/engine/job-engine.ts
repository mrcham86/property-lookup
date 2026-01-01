/**
 * Job Engine - Orchestrates property lookups with caching
 */

import { prisma } from '../db';
import { normalizeAddress } from '../normalization/address';
import { generateCacheKey } from '../normalization/hash';
import { geocode } from '../geocoder';
import { getCountyConfig } from '../adapters/registry';
import { FixtureAdapter } from '../adapters/fixture-adapter';
import { ErrorCode, Candidate, Evidence, LookupError } from '../errors/types';

// Cache TTL: 24 hours
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export type LookupStatus =
  | 'pending'
  | 'running'
  | 'records_found'
  | 'not_found'
  | 'needs_review'
  | 'error';

export interface JobResult {
  jobId: string;
  status: LookupStatus;
  state: string | null;
  county: string | null;
  normalizedAddress: string;
  candidates: Candidate[];
  explanations: string[];
  evidence: Evidence[];
  errorCode: string | null;
  errorMessage: string | null;
  cached: boolean;
}

/**
 * Check for valid cached result
 */
async function checkCache(cacheKey: string): Promise<JobResult | null> {
  const cached = await prisma.lookupJob.findUnique({
    where: { cacheKey },
    include: { evidence: true },
  });

  if (!cached) return null;

  // Check if cache is expired
  if (new Date() > cached.expiresAt) {
    // Delete expired cache entry
    await prisma.lookupJob.delete({ where: { id: cached.id } });
    return null;
  }

  // Parse candidates from JSON
  const candidates: Candidate[] = cached.candidatesJson
    ? JSON.parse(cached.candidatesJson)
    : [];

  // Map evidence artifacts
  const evidence: Evidence[] = cached.evidence.map((e) => ({
    type: e.type as Evidence['type'],
    step: e.step as Evidence['step'],
    content_type: e.contentType as Evidence['content_type'],
    source_url: e.sourceUrl || undefined,
    retrieved_at: e.retrievedAt.toISOString(),
    artifact_path: e.artifactPath || undefined,
  }));

  return {
    jobId: cached.id,
    status: cached.status as LookupStatus,
    state: cached.state,
    county: cached.countyName,
    normalizedAddress: cached.inputAddressNorm,
    candidates,
    explanations: ['Result retrieved from cache'],
    evidence,
    errorCode: cached.errorCode,
    errorMessage: cached.errorMessage,
    cached: true,
  };
}

/**
 * Create a new lookup job
 */
export async function createLookupJob(addressRaw: string): Promise<JobResult> {
  const normalizedAddress = normalizeAddress(addressRaw);
  const cacheKey = generateCacheKey(addressRaw);

  // Check cache first
  const cachedResult = await checkCache(cacheKey);
  if (cachedResult) {
    return cachedResult;
  }

  // Geocode to get state/county
  const geoResult = geocode(addressRaw);
  if (!geoResult.ok) {
    // Create error job record
    const job = await prisma.lookupJob.create({
      data: {
        inputAddressRaw: addressRaw,
        inputAddressNorm: normalizedAddress,
        cacheKey,
        status: 'error',
        errorCode: geoResult.error.code,
        errorMessage: geoResult.error.message,
        expiresAt: new Date(Date.now() + CACHE_TTL_MS),
      },
    });

    return {
      jobId: job.id,
      status: 'error',
      state: null,
      county: null,
      normalizedAddress,
      candidates: [],
      explanations: [geoResult.error.message],
      evidence: [],
      errorCode: geoResult.error.code,
      errorMessage: geoResult.error.message,
      cached: false,
    };
  }

  const { state, countyName, countyFips, normalizedAddress: geoNormalized } = geoResult.data;

  // Get county config
  const countyConfig = getCountyConfig(state, countyName);
  if (!countyConfig || countyConfig.adapter === 'unsupported') {
    const job = await prisma.lookupJob.create({
      data: {
        inputAddressRaw: addressRaw,
        inputAddressNorm: normalizedAddress,
        state,
        countyName,
        countyFips,
        cacheKey,
        status: 'error',
        errorCode: ErrorCode.UNSUPPORTED_COUNTY,
        errorMessage: `${countyName}, ${state} is not yet supported`,
        expiresAt: new Date(Date.now() + CACHE_TTL_MS),
      },
    });

    return {
      jobId: job.id,
      status: 'error',
      state,
      county: countyName,
      normalizedAddress,
      candidates: [],
      explanations: [`${countyName}, ${state} is not yet supported`],
      evidence: [],
      errorCode: ErrorCode.UNSUPPORTED_COUNTY,
      errorMessage: `${countyName}, ${state} is not yet supported`,
      cached: false,
    };
  }

  // Create pending job
  const job = await prisma.lookupJob.create({
    data: {
      inputAddressRaw: addressRaw,
      inputAddressNorm: normalizedAddress,
      state,
      countyName,
      countyFips,
      cacheKey,
      status: 'running',
      expiresAt: new Date(Date.now() + CACHE_TTL_MS),
    },
  });

  // Execute adapter
  const adapter = new FixtureAdapter(countyConfig);
  const adapterResult = await adapter.lookup({
    addressNorm: geoNormalized,
    addressRaw,
    county: countyName,
    countyFips,
  });

  let status: LookupStatus;
  let candidates: Candidate[] = [];
  let evidence: Evidence[] = [];
  let errorCode: string | null = null;
  let errorMessage: string | null = null;
  const explanations: string[] = [];

  if (adapterResult.ok) {
    candidates = adapterResult.data.candidates;
    evidence = adapterResult.data.evidence;

    if (candidates.length === 0) {
      status = 'not_found';
      explanations.push('No property records found for this address');
    } else if (candidates.length === 1) {
      status = 'records_found';
      explanations.push('Single property record found');
    } else {
      status = 'needs_review';
      explanations.push(`${candidates.length} matching properties found - manual review recommended`);
    }
  } else {
    const error = adapterResult.error;
    errorCode = error.code;
    errorMessage = error.message;
    evidence = error.evidence || [];

    if (error.code === ErrorCode.NO_RESULTS) {
      status = 'not_found';
    } else if (error.code === ErrorCode.MULTIPLE_RESULTS) {
      status = 'needs_review';
    } else {
      status = 'error';
    }
    explanations.push(error.message);
  }

  // Update job with results
  await prisma.lookupJob.update({
    where: { id: job.id },
    data: {
      status,
      candidatesJson: JSON.stringify(candidates),
      errorCode,
      errorMessage,
    },
  });

  // Store evidence artifacts
  for (const ev of evidence) {
    await prisma.evidenceArtifact.create({
      data: {
        jobId: job.id,
        type: ev.type,
        step: ev.step,
        contentType: ev.content_type,
        sourceUrl: ev.source_url || null,
        artifactPath: ev.artifact_path || null,
        retrievedAt: new Date(ev.retrieved_at),
      },
    });
  }

  return {
    jobId: job.id,
    status,
    state,
    county: countyName,
    normalizedAddress,
    candidates,
    explanations,
    evidence,
    errorCode,
    errorMessage,
    cached: false,
  };
}

/**
 * Get job status by ID
 */
export async function getJob(jobId: string): Promise<JobResult | null> {
  const job = await prisma.lookupJob.findUnique({
    where: { id: jobId },
    include: { evidence: true },
  });

  if (!job) return null;

  const candidates: Candidate[] = job.candidatesJson
    ? JSON.parse(job.candidatesJson)
    : [];

  const evidence: Evidence[] = job.evidence.map((e) => ({
    type: e.type as Evidence['type'],
    step: e.step as Evidence['step'],
    content_type: e.contentType as Evidence['content_type'],
    source_url: e.sourceUrl || undefined,
    retrieved_at: e.retrievedAt.toISOString(),
    artifact_path: e.artifactPath || undefined,
  }));

  const explanations: string[] = [];
  if (job.errorMessage) {
    explanations.push(job.errorMessage);
  } else if (job.status === 'records_found') {
    explanations.push('Property record found');
  } else if (job.status === 'not_found') {
    explanations.push('No property records found');
  } else if (job.status === 'needs_review') {
    explanations.push('Multiple candidates require review');
  }

  return {
    jobId: job.id,
    status: job.status as LookupStatus,
    state: job.state,
    county: job.countyName,
    normalizedAddress: job.inputAddressNorm,
    candidates,
    explanations,
    evidence,
    errorCode: job.errorCode,
    errorMessage: job.errorMessage,
    cached: false,
  };
}
