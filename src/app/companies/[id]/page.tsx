import { getCompany, getEmployeesByCompany, getApplicationsByCompany, getCompanyActivity } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddEmployeeButton from '@/components/employees/AddEmployeeButton';
import AddApplicationButton from '@/components/applications/AddApplicationButton';
import CompanyActions from '@/components/companies/CompanyActions';

interface CompanyDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CompanyDetailPage({ params }: CompanyDetailPageProps) {
  const { id } = await params;
  const company = await getCompany(id);

  if (!company) {
    notFound();
  }

  const [employees, applications, activity] = await Promise.all([
    getEmployeesByCompany(id),
    getApplicationsByCompany(id),
    getCompanyActivity(id),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/companies"
            className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-flex items-center"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to Companies
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{company.name}</h1>
          <div className="flex flex-wrap gap-2 mt-2">
            <StatusBadge type="priority" value={company.priority} />
            <StatusBadge type="status" value={company.status} />
          </div>
        </div>
        <CompanyActions company={company} />
      </div>

      {/* Company Info */}
      <Card className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Company Details</h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {company.website && (
            <div>
              <dt className="text-sm text-gray-500">Website</dt>
              <dd className="mt-1">
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {company.website}
                </a>
              </dd>
            </div>
          )}
          {company.careers_url && (
            <div>
              <dt className="text-sm text-gray-500">Careers</dt>
              <dd className="mt-1">
                <a
                  href={company.careers_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {company.careers_url}
                </a>
              </dd>
            </div>
          )}
          {company.notes && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-gray-500">Notes</dt>
              <dd className="mt-1 text-gray-700">{company.notes}</dd>
            </div>
          )}
        </dl>
      </Card>

      {/* Employees */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Contacts ({employees.length})
          </h2>
          <AddEmployeeButton companyId={id} />
        </div>
        {employees.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No contacts yet. Add your first contact!</p>
        ) : (
          <div className="space-y-3">
            {employees.map((employee) => (
              <div key={employee.id} className="flex items-stretch gap-2 p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
                <Link href={`/employees/${employee.id}`} className="flex-1 min-w-0 flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{employee.name}</h3>
                    {employee.job_title && (
                      <p className="text-sm text-gray-500 truncate">{employee.job_title}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-1">
                      <StatusBadge type="connection" value={employee.connection_status} />
                      <span className="text-xs text-gray-500">{employee.contact_type}</span>
                    </div>
                  </div>
                  <svg
                    className="h-5 w-5 text-gray-400 flex-shrink-0 self-center"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </Link>
                {employee.linkedin_url && (
                  <a
                    href={employee.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open LinkedIn"
                    className="self-center inline-flex items-center justify-center h-9 w-9 rounded-lg text-[#0a66c2] hover:bg-[#0a66c2]/10 active:scale-95 transition-colors shrink-0"
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14zM8.34 18.34V9.9H5.67v8.44h2.67zM7 8.66a1.55 1.55 0 110-3.1 1.55 1.55 0 010 3.1zm11.34 9.68v-4.63c0-2.47-1.32-3.62-3.08-3.62-1.42 0-2.06.78-2.42 1.33V9.9h-2.66v8.44h2.66v-4.18c0-.22.02-.44.08-.6.17-.44.56-.9 1.21-.9.86 0 1.2.65 1.2 1.6v4.08h2.61z" />
                    </svg>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Applications */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Applications ({applications.length})
          </h2>
          <AddApplicationButton companyId={id} />
        </div>
        {applications.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No applications yet.</p>
        ) : (
          <div className="space-y-3">
            {applications.map((application) => (
              <div key={application.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900">{application.job_title}</h3>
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
                    <div className="flex items-center gap-2 mt-1">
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
                  <p className="mt-2 text-sm text-gray-600">{application.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recent Activity */}
      <Card className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {activity.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No activity logged yet.</p>
        ) : (
          <div className="space-y-4">
            {activity.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/employees/${item.employee_id}`}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {item.employee_name}
                    </Link>
                    <StatusBadge type="connection" value={item.activity_type} />
                    <span className="text-sm text-gray-500">
                      {new Date(item.activity_date).toLocaleDateString()}
                    </span>
                  </div>
                  {item.next_follow_up && (
                    <p className="mt-1 text-sm text-orange-600">
                      Follow-up: {new Date(item.next_follow_up).toLocaleDateString()}
                    </p>
                  )}
                  {item.notes && (
                    <p className="mt-1 text-sm text-gray-600">{item.notes}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}