'use client';

interface Evidence {
  type: 'assessor' | 'recorder' | 'geocode' | 'debug';
  step: 'search' | 'detail' | 'parse';
  content_type: 'text/html' | 'image/png' | 'application/json';
  source_url?: string;
  retrieved_at: string;
  artifact_path?: string;
}

const typeLabels: Record<Evidence['type'], string> = {
  assessor: 'Assessor',
  recorder: 'Recorder',
  geocode: 'Geocode',
  debug: 'Debug',
};

const stepLabels: Record<Evidence['step'], string> = {
  search: 'Search',
  detail: 'Detail',
  parse: 'Parse',
};

export function EvidenceList({ evidence }: { evidence: Evidence[] }) {
  if (evidence.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="font-medium text-gray-900 mb-3">Evidence</h3>
      <ul className="space-y-3">
        {evidence.map((ev, i) => (
          <li
            key={i}
            className="flex items-center justify-between text-sm border-b border-gray-100 pb-2 last:border-0 last:pb-0"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                {typeLabels[ev.type]}
              </span>
              <span className="text-gray-500">{stepLabels[ev.step]}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-400 text-xs">
                {new Date(ev.retrieved_at).toLocaleString()}
              </span>
              {ev.source_url && (
                <a
                  href={ev.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-xs"
                >
                  Source
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
