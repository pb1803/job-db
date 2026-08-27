import { getCompanies } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import Link from 'next/link';
import AddCompanyButton from '@/components/companies/AddCompanyButton';
import type { CompanyStatus } from '@/lib/types';

interface CompaniesPageProps {
  searchParams: Promise<{ search?: string; status?: string }>;
}

export default async function CompaniesPage({ searchParams }: CompaniesPageProps) {
  const params = await searchParams;
  const companies = await getCompanies(params.search, params.status as CompanyStatus | undefined);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
          <p className="mt-1 text-sm text-gray-500">
            {companies.length} {companies.length === 1 ? 'company' : 'companies'} in your tracker
          </p>
        </div>
        <AddCompanyButton />
      </div>

      {/* Search and Filter */}
      <form className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <input
            type="text"
            name="search"
            placeholder="Search companies..."
            defaultValue={params.search}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          name="status"
          defaultValue={params.status || ''}
          className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Target">Target</option>
          <option value="Researching">Researching</option>
          <option value="Applying">Applying</option>
          <option value="Applied">Applied</option>
          <option value="Interviewing">Interviewing</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
          <option value="Archived">Archived</option>
        </select>
        <button
          type="submit"
          className="px-4 py-2 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200"
        >
          Search
        </button>
      </form>

      {/* Companies List */}
      {companies.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No companies found. Add your first company to get started!</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {companies.map((company) => (
            <Link key={company.id} href={`/companies/${company.id}`}>
              <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {company.name}
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <StatusBadge type="priority" value={company.priority} />
                      <StatusBadge type="status" value={company.status} />
                    </div>
                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                      <span>{company.employee_count} contacts</span>
                      <span>{company.application_count} applications</span>
                    </div>
                  </div>
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}