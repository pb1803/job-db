'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'Interested', label: 'Interested' },
  { value: 'Applied', label: 'Applied' },
  { value: 'OA', label: 'OA' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Withdrawn', label: 'Withdrawn' },
];

interface ApplicationsFilterProps {
  defaultStatus?: string;
}

export default function ApplicationsFilter({ defaultStatus = '' }: ApplicationsFilterProps) {
  const router = useRouter();
  const [status, setStatus] = useState(defaultStatus);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    const qs = params.toString();
    router.push(qs ? `/applications?${qs}` : '/applications');
  };

  return (
    <form className="flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={submit}>
      <select
        name="status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="px-4 py-2.5 text-base border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
      >
        {statusOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="px-4 py-2.5 text-base font-medium bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200 active:bg-slate-300 transition-colors sm:text-sm"
      >
        Filter
      </button>
    </form>
  );
}
