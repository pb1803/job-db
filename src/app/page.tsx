import { getDashboardStats } from '@/lib/db';
import Card from '@/components/ui/Card';
import Link from 'next/link';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your job search progress
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <span className="text-white text-lg font-bold">{stat.value}</span>
                </div>
              </div>
              <p className="mt-2 text-sm font-medium text-gray-600">{stat.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            href="/companies"
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            View Companies
          </Link>
          <Link
            href="/follow-ups"
            className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Check Follow-ups
          </Link>
        </div>
      </div>
    </div>
  );
}