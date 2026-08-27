import { getEmployee, getActivitiesByEmployee } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LogActivityButton from '@/components/employees/LogActivityButton';
import EmployeeActions from '@/components/employees/EmployeeActions';

interface EmployeeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function EmployeeDetailPage({ params }: EmployeeDetailPageProps) {
  const { id } = await params;
  const employee = await getEmployee(id);

  if (!employee) {
    notFound();
  }

  const activities = await getActivitiesByEmployee(id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            href={employee.company_id ? `/companies/${employee.company_id}` : '/companies'}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-flex items-center"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to {employee.company?.name || 'Company'}
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{employee.name}</h1>
          {employee.job_title && (
            <p className="text-gray-600">{employee.job_title}</p>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            <StatusBadge type="connection" value={employee.connection_status} />
            <span className="text-sm text-gray-500">{employee.contact_type}</span>
          </div>
        </div>
        <EmployeeActions employee={employee} />
      </div>

      {/* Employee Info */}
      <Card className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Contact Details</h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {employee.job_title && (
            <div>
              <dt className="text-sm text-gray-500">Job Title</dt>
              <dd className="mt-1 text-gray-900">{employee.job_title}</dd>
            </div>
          )}
          {employee.location && (
            <div>
              <dt className="text-sm text-gray-500">Location</dt>
              <dd className="mt-1 text-gray-900">{employee.location}</dd>
            </div>
          )}
          {employee.linkedin_url && (
            <div>
              <dt className="text-sm text-gray-500">LinkedIn</dt>
              <dd className="mt-1">
                <a
                  href={employee.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline inline-flex items-center"
                >
                  Open LinkedIn
                  <svg className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                </a>
              </dd>
            </div>
          )}
          {employee.notes && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-gray-500">Notes</dt>
              <dd className="mt-1 text-gray-700">{employee.notes}</dd>
            </div>
          )}
        </dl>
      </Card>

      {/* Activity Timeline */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Activity History ({activities.length})
          </h2>
          <LogActivityButton employeeId={id} />
        </div>
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No activities logged yet.</p>
        ) : (
          <div className="space-y-4">
            {activities.map((activity, index) => (
              <div key={activity.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  {index < activities.length - 1 && (
                    <div className="w-0.5 flex-1 bg-gray-200"></div>
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{activity.activity_type}</span>
                    <span className="text-sm text-gray-500">
                      {new Date(activity.activity_date).toLocaleDateString()}
                    </span>
                  </div>
                  {activity.notes && (
                    <p className="mt-1 text-sm text-gray-600">{activity.notes}</p>
                  )}
                  {activity.next_follow_up && (
                    <p className="mt-1 text-sm text-orange-600">
                      Follow-up: {new Date(activity.next_follow_up).toLocaleDateString()}
                    </p>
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