import { getFollowUps } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import Link from 'next/link';

export default async function FollowUpsPage() {
  const followUps = await getFollowUps();

  const overdue = followUps.filter((f) => f.status === 'overdue');
  const today = followUps.filter((f) => f.status === 'today');
  const upcoming = followUps.filter((f) => f.status === 'upcoming');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Follow-ups</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track your follow-ups and stay on top of your outreach
        </p>
      </div>

      {/* Overdue Follow-ups */}
      {overdue.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-red-600 mb-3">
            Overdue ({overdue.length})
          </h2>
          <div className="space-y-3">
            {overdue.map((followUp) => (
              <Link key={followUp.id} href={`/employees/${followUp.employee_id}`}>
                <Card className="p-4 border-red-200 bg-red-50 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900">{followUp.employee_name}</h3>
                      <p className="text-sm text-gray-500">{followUp.company_name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge type="connection" value={followUp.employee_connection_status} />
                        <span className="text-xs text-red-600 font-medium">
                          Due: {new Date(followUp.next_follow_up).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <svg
                      className="h-5 w-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Today's Follow-ups */}
      {today.length > 0 && (
        <div className="rounded-2xl border-2 border-orange-300 bg-orange-50/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-orange-500 text-white text-xs font-bold">!</span>
            <h2 className="text-lg font-bold text-orange-700">
              Do Today ({today.length})
            </h2>
          </div>
          <div className="space-y-3">
            {today.map((followUp) => (
              <Link key={followUp.id} href={`/employees/${followUp.employee_id}`}>
                <Card className="p-4 border-orange-200 bg-white hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900">{followUp.employee_name}</h3>
                      <p className="text-sm text-gray-500">{followUp.company_name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge type="connection" value={followUp.employee_connection_status} />
                        <span className="text-xs text-orange-600 font-medium">Due today</span>
                      </div>
                    </div>
                    <svg
                      className="h-5 w-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Follow-ups */}
      {upcoming.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Upcoming ({upcoming.length})
          </h2>
          <div className="space-y-3">
            {upcoming.map((followUp) => (
              <Link key={followUp.id} href={`/employees/${followUp.employee_id}`}>
                <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900">{followUp.employee_name}</h3>
                      <p className="text-sm text-gray-500">{followUp.company_name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge type="connection" value={followUp.employee_connection_status} />
                        <span className="text-xs text-gray-500">
                          Due: {new Date(followUp.next_follow_up).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <svg
                      className="h-5 w-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {followUps.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No follow-ups scheduled. Log activities with follow-up dates to see them here.</p>
        </Card>
      )}
    </div>
  );
}
