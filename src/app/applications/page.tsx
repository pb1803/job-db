import { getApplications } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import type { ApplicationStatus } from '@/lib/types';

interface ApplicationsPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function ApplicationsPage({ searchParams }: ApplicationsPageProps) {
  const params = await searchParams;
  const applications = await getApplications(params.status as ApplicationStatus | undefined);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track your job applications and their status
        </p>
      </div>

      {/* Filter */}
      <form className="flex flex-col sm:flex-row gap-3">
        <select
          name="status"
          defaultValue={params.status || ''}
          className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Interested">Interested</option>
          <option value="Applied">Applied</option>
          <option value="OA">OA</option>
          <option value="Interview">Interview</option>
          <option value="Rejected">Rejected</option>
          <option value="Offer">Offer</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
        <button
          type="submit"
          className="px-4 py-2 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200"
        >
          Filter
        </button>
      </form>

      {/* Applications List */}
      {applications.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No applications found. Add applications from company pages!</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((application) => (
            <Card key={application.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {application.job_title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {application.company?.name || 'Unknown Company'}
                  </p>
                  {application.job_url && (
                    <a
                      href={application.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      View Job Posting
                    </a>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <StatusBadge type="application" value={application.status} />
                    {application.application_date && (
                      <span className="text-xs text-gray-500">
                        Applied: {new Date(application.application_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {application.notes && (
                <p className="mt-3 text-sm text-gray-600">{application.notes}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}