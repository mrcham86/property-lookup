'use client';

import { StatusBadge } from './StatusBadge';
import { CandidateCard } from './CandidateCard';
import { EvidenceList } from './EvidenceList';

interface Candidate {
  parcel_apn: string | null;
  assessor_owner: string | null;
  property_address: string | null;
  source_url: string | null;
}

interface Evidence {
  type: 'assessor' | 'recorder' | 'geocode' | 'debug';
  step: 'search' | 'detail' | 'parse';
  content_type: 'text/html' | 'image/png' | 'application/json';
  source_url?: string;
  retrieved_at: string;
  artifact_path?: string;
}

interface LookupResult {
  job_id: string;
  status: 'records_found' | 'not_found' | 'needs_review' | 'error';
  state: string | null;
  county: string | null;
  normalized_address: string;
  candidates: Candidate[];
  explanations: string[];
  evidence: Evidence[];
  error_code: string | null;
  error_message: string | null;
}

export function ResultsDisplay({ result }: { result: LookupResult }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <StatusBadge status={result.status} />
        <div className="text-right text-sm text-gray-500">
          Job: <code className="text-xs">{result.job_id.slice(0, 8)}...</code>
        </div>
      </div>

      {/* Location */}
      {(result.state || result.county) && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm">
            <span className="text-gray-500">Location: </span>
            <span className="text-gray-900 font-medium">
              {result.county ? `${result.county}, ${result.state}` : result.state}
            </span>
          </div>
          <div className="text-sm mt-1">
            <span className="text-gray-500">Normalized: </span>
            <span className="text-gray-700">{result.normalized_address}</span>
          </div>
        </div>
      )}

      {/* Error Display */}
      {result.status === 'error' && result.error_message && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{result.error_code}</p>
          <p className="text-red-700 text-sm mt-1">{result.error_message}</p>
        </div>
      )}

      {/* Candidates */}
      {result.candidates.length > 0 && (
        <div>
          <h3 className="font-medium text-gray-900 mb-3">
            {result.candidates.length === 1 ? 'Property Record' : `${result.candidates.length} Candidates Found`}
          </h3>
          <div className="space-y-3">
            {result.candidates.map((candidate, i) => (
              <CandidateCard key={i} candidate={candidate} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {result.status === 'not_found' && result.candidates.length === 0 && (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <p className="text-gray-600">No property records found for this address.</p>
          <p className="text-gray-500 text-sm mt-2">
            Try checking the address format or searching a different address.
          </p>
        </div>
      )}

      {/* Explanations */}
      {result.explanations.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-medium text-gray-900 mb-3">Analysis</h3>
          <ul className="space-y-2">
            {result.explanations.map((exp, i) => (
              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-gray-400">•</span>
                {exp}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Evidence */}
      <EvidenceList evidence={result.evidence} />
    </div>
  );
}
