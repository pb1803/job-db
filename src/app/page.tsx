import { getDashboardStats, getFollowUps, getRecentActivities, getRecentApplications } from '@/lib/db';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import Link from 'next/link';

export default async function DashboardPage() {
  const [stats, followUps, recentActivities, recentApplications] = await Promise.all([
    getDashboardStats(),
    getFollowUps(),
    getRecentActivities(5),
    getRecentApplications(5),
  ]);

  const overdue = followUps.filter((f) => f.status === 'overdue');
  const today = followUps.filter((f) => f.status === 'today');

  const statCards = [
    { label: 'Total Companies', value: stats.total_companies, href: '/companies', color: 'bg-blue-500' },
    { label: 'Total Contacts', value: stats.total_employees, href: '/companies', color: 'bg-green-500' },
    { label: 'Requests Sent', value: stats.requests_sent, href: '/companies', color: 'bg-yellow-500' },
    { label: 'Connections', value: stats.connections, href: '/companies', color: 'bg-purple-500' },
    { label: 'Pending Follow-ups', value: stats.pending_follow_ups, href: '/follow-ups', color: 'bg-orange-500' },
    { label: 'Active Applications', value: stats.active_applications, href: '/applications', color: 'bg-indigo-500' },
    { label: 'Interviews', value: stats.interviews, href: '/applications', color: 'bg-pink-500' },
    { label: 'Offers', value: stats.offers, href: '/applications', color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-slate-900 p-5 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">Career workspace</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Your next opportunity</h1>
        <p className="mt-2 text-sm text-slate-300">Manage relationships, applications and follow-ups in one place.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/companies" className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900">Manage contacts</Link>
          <Link href="/applications" className="rounded-xl bg-slate-700 px-4 py-3 text-sm font-semibold">Applications</Link>
          <Link href="/search" className="rounded-xl bg-slate-700 px-4 py-3 text-sm font-semibold">Search workspace</Link><Link href="/backup" className="rounded-xl border border-slate-500 px-4 py-3 text-sm font-semibold">Back up data</Link>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="h-full p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${stat.color}`} /><span className="text-3xl font-bold tabular-nums text-slate-900">{stat.value}</span>
                </div>
              </div>
              <p className="mt-2 text-sm font-medium text-gray-600">{stat.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Action items */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Today's follow-ups */}
        <Card className="p-4 border-orange-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-orange-700">Do Today</h2>
            <Link href="/follow-ups" className="text-sm text-orange-600 hover:underline">View all</Link>
          </div>
          {today.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing due today. 🎉</p>
          ) : (
            <ul className="space-y-2">
              {today.slice(0, 4).map((f) => (
                <li key={f.id}>
                  <Link href={`/employees/${f.employee_id}`} className="flex items-center justify-between gap-2 text-sm hover:underline">
                    <span className="min-w-0 truncate">
                      <span className="font-medium text-gray-900">{f.employee_name}</span>
                      <span className="text-gray-500"> · {f.company_name}</span>
                    </span>
                    <StatusBadge type="connection" value={f.employee_connection_status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Overdue follow-ups */}
        <Card className="p-4 border-red-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-red-700">Overdue</h2>
            <Link href="/follow-ups" className="text-sm text-red-600 hover:underline">View all</Link>
          </div>
          {overdue.length === 0 ? (
            <p className="text-sm text-gray-500">No overdue follow-ups.</p>
          ) : (
            <ul className="space-y-2">
              {overdue.slice(0, 4).map((f) => (
                <li key={f.id}>
                  <Link href={`/employees/${f.employee_id}`} className="flex items-center justify-between gap-2 text-sm hover:underline">
                    <span className="min-w-0 truncate">
                      <span className="font-medium text-gray-900">{f.employee_name}</span>
                      <span className="text-gray-500"> · {f.company_name}</span>
                    </span>
                    <span className="text-xs text-red-600 font-medium whitespace-nowrap">
                      {new Date(f.next_follow_up).toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recently contacted */}
        <Card className="p-4">
          <h2 className="text-base font-semibold text-gray-900 mb-3">Recently Contacted</h2>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-gray-500">No activity logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentActivities.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/employees/${a.employee_id}`} className="min-w-0 truncate hover:underline">
                    <span className="font-medium text-gray-900">{a.employee_name}</span>
                    <span className="text-gray-500"> · {a.activity_type}</span>
                  </Link>
                  <StatusBadge type="connection" value={a.activity_type} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent applications */}
        <Card className="p-4">
          <h2 className="text-base font-semibold text-gray-900 mb-3">Recent Applications</h2>
          {recentApplications.length === 0 ? (
            <p className="text-sm text-gray-500">No applications yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentApplications.map((app) => (
                <li key={app.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/companies/${app.company_id}`} className="min-w-0 truncate hover:underline">
                    <span className="font-medium text-gray-900">{app.job_title}</span>
                    <span className="text-gray-500"> · {app.company_name}</span>
                  </Link>
                  <StatusBadge type="application" value={app.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
