'use client';

interface Candidate {
  parcel_apn: string | null;
  assessor_owner: string | null;
  property_address: string | null;
  source_url: string | null;
}

export function CandidateCard({ candidate, index }: { candidate: Candidate; index: number }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-medium text-gray-900">Candidate {index + 1}</h4>
        {candidate.source_url && (
          <a
            href={candidate.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline text-sm"
          >
            View Source
          </a>
        )}
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-gray-500">Owner</dt>
          <dd className="text-gray-900 font-medium">
            {candidate.assessor_owner || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Parcel/APN</dt>
          <dd className="text-gray-900 font-medium">
            {candidate.parcel_apn || '—'}
          </dd>
        </div>
        {candidate.property_address && (
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Address</dt>
            <dd className="text-gray-900">{candidate.property_address}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
