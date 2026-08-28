import { getApplications } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import Link from 'next/link';
import ApplicationsFilter from '@/components/applications/ApplicationsFilter';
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
      <ApplicationsFilter defaultStatus={params.status} />

      {/* Applications List */}
      {applications.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-slate-500">No applications found. Add applications from company pages!</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((application) => (
            <Card key={application.id} className="p-4 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {application.job_title}
                  </h3>
                  <Link
                    href={`/companies/${application.company_id}`}
                    className="text-sm text-slate-500 hover:text-blue-600 hover:underline"
                  >
                    {application.company?.name || 'Unknown Company'}
                  </Link>
                  {application.job_url && (
                    <a
                      href={application.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm text-blue-600 hover:underline"
                    >
                      View Job Posting
                    </a>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <StatusBadge type="application" value={application.status} />
                    {application.application_date && (
                      <span className="text-xs text-slate-500">
                        Applied: {new Date(application.application_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {application.notes && (
                <p className="mt-3 text-sm text-slate-600">{application.notes}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}