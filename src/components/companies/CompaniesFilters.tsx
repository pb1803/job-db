'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'Target', label: 'Target' },
  { value: 'Researching', label: 'Researching' },
  { value: 'Applying', label: 'Applying' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Interviewing', label: 'Interviewing' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Archived', label: 'Archived' },
];

interface CompaniesFiltersProps {
  defaultSearch?: string;
  defaultStatus?: string;
}

export default function CompaniesFilters({ defaultSearch = '', defaultStatus = '' }: CompaniesFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(defaultSearch);
  const [status, setStatus] = useState(defaultStatus);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);
    const qs = params.toString();
    router.push(qs ? `/companies?${qs}` : '/companies');
  };

  return (
    <form className="flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={submit}>
      <div className="flex-1">
        <input
          type="search"
          name="search"
          inputMode="search"
          placeholder="Search companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2.5 text-base border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>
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
        Search
      </button>
    </form>
  );
}
