/**
 * Confidence scoring for ownership verification
 */

import { combinedSimilarity } from '../normalization/similarity';
import { normalizeOwnerName } from '../normalization/name';

// Source strength weights
export const SOURCE_WEIGHTS = {
  recorder: 1.0,
  assessor: 0.7,
};

// Status thresholds (tuneable)
export const THRESHOLDS = {
  verified: 0.92,
  likely_high: 0.88,
  likely_low: 0.85,
};

export type VerificationStatus = 'verified' | 'likely' | 'needs_review';

export interface ScoringInput {
  inputOwnerNorm: string;
  assessorOwner: string | null;
  deedGrantee: string | null;
}

export interface ScoringResult {
  status: VerificationStatus;
  confidenceScore: number;
  explanations: string[];
}

export function calculateConfidence(input: ScoringInput): ScoringResult {
  const { inputOwnerNorm, assessorOwner, deedGrantee } = input;
  const explanations: string[] = [];

  let recorderScore = 0;
  let assessorScore = 0;

  // Calculate recorder/deed match
  if (deedGrantee) {
    const deedNorm = normalizeOwnerName(deedGrantee);
    recorderScore = combinedSimilarity(inputOwnerNorm, deedNorm);
    explanations.push(
      `Deed grantee match: ${(recorderScore * 100).toFixed(0)}% similarity with "${deedGrantee}"`
    );
  } else {
    explanations.push('Recorder/deed lookup not supported in V1; showing assessor/tax ownership only.');
  }

  // Calculate assessor match
  if (assessorOwner) {
    const assessorNorm = normalizeOwnerName(assessorOwner);
    assessorScore = combinedSimilarity(inputOwnerNorm, assessorNorm);
    explanations.push(
      `Assessor owner match: ${(assessorScore * 100).toFixed(0)}% similarity with "${assessorOwner}"`
    );
  } else {
    explanations.push('No assessor owner record found.');
  }

  // Calculate weighted confidence score
  let confidenceScore = 0;
  if (recorderScore > 0 && assessorScore > 0) {
    // Both sources available - use weighted combination
    confidenceScore = recorderScore * SOURCE_WEIGHTS.recorder * 0.6 +
                      assessorScore * SOURCE_WEIGHTS.assessor * 0.4;
  } else if (recorderScore > 0) {
    confidenceScore = recorderScore * SOURCE_WEIGHTS.recorder;
  } else if (assessorScore > 0) {
    confidenceScore = assessorScore * SOURCE_WEIGHTS.assessor;
  }

  // Determine status
  let status: VerificationStatus;
  if (recorderScore >= THRESHOLDS.verified) {
    status = 'verified';
    explanations.push('Status: VERIFIED - High-confidence recorder match.');
  } else if (assessorScore >= THRESHOLDS.likely_high || recorderScore >= THRESHOLDS.likely_low) {
    status = 'likely';
    explanations.push('Status: LIKELY - Good assessor match or moderate recorder match.');
  } else {
    status = 'needs_review';
    if (assessorScore === 0 && recorderScore === 0) {
      explanations.push('Status: NEEDS REVIEW - No ownership records found.');
    } else {
      explanations.push('Status: NEEDS REVIEW - Low similarity scores; manual verification recommended.');
    }
  }

  return {
    status,
    confidenceScore: Math.round(confidenceScore * 100) / 100,
    explanations,
  };
}
