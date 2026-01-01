'use client';

type Status = 'records_found' | 'not_found' | 'needs_review' | 'error' | 'pending' | 'running';

const statusConfig: Record<Status, { label: string; className: string }> = {
  records_found: {
    label: 'Records Found',
    className: 'bg-green-100 text-green-800 border-green-200',
  },
  not_found: {
    label: 'Not Found',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
  },
  needs_review: {
    label: 'Needs Review',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  },
  error: {
    label: 'Error',
    className: 'bg-red-100 text-red-800 border-red-200',
  },
  pending: {
    label: 'Pending',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  running: {
    label: 'Running',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
  },
};

export function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status] || statusConfig.error;

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${config.className}`}
    >
      {config.label}
    </span>
  );
}
