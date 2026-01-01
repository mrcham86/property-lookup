import { LookupForm } from '@/components/LookupForm';

export default function Home() {
  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Property Ownership Lookup
        </h2>
        <p className="text-gray-600 text-sm mb-6">
          Enter a property address to look up ownership records from county
          assessor databases.
        </p>
        <LookupForm />
      </div>

      <div className="mt-8 text-center text-sm text-gray-500">
        <p>
          This tool checks county assessor records to find property ownership.
        </p>
        <p className="mt-1">
          Results should be verified with official county records.
        </p>
      </div>
    </div>
  );
}
