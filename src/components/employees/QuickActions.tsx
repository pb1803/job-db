'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { logQuickActivityAction } from '@/lib/actions';
import type { ActivityType } from '@/lib/types';

const quickActions: { type: ActivityType; label: string; tone: string }[] = [
  { type: 'Request Sent', label: 'Request Sent', tone: 'bg-sky-600 hover:bg-sky-700 focus:ring-sky-500' },
  { type: 'Connected', label: 'Connected', tone: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500' },
  { type: 'Message Sent', label: 'Message Sent', tone: 'bg-violet-600 hover:bg-violet-700 focus:ring-violet-500' },
  { type: 'Replied', label: 'Replied', tone: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500' },
];

export default function QuickActions({ employeeId }: { employeeId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<ActivityType | null>(null);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [error, setError] = useState('');

  const log = async (type: ActivityType, nextFollowUp?: string) => {
    setError('');
    setPending(type);
    const result = await logQuickActivityAction(employeeId, type, nextFollowUp);
    setPending(null);
    if (result.success) {
      if (type === 'Follow-up') {
        setShowFollowUp(false);
        setFollowUpDate('');
      }
      router.refresh();
    } else {
      setError(result.error || 'Something went wrong');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900 mb-3">Quick Outreach</h2>
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action) => (
          <button
            key={action.type}
            onClick={() => log(action.type)}
            disabled={pending !== null}
            className={`inline-flex items-center px-3 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-colors active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${action.tone}`}
          >
            {pending === action.type ? 'Saving…' : action.label}
          </button>
        ))}
        <button
          onClick={() => setShowFollowUp((v) => !v)}
          disabled={pending !== null}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg shadow-sm hover:bg-slate-200 active:scale-[0.98] transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {showFollowUp ? 'Cancel' : 'Follow-up…'}
        </button>
      </div>

      {showFollowUp && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Next Follow-up Date
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => log('Follow-up', followUpDate)}
            disabled={pending === 'Follow-up' || !followUpDate}
            className="px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg shadow-sm hover:bg-orange-600 active:scale-[0.98] transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pending === 'Follow-up' ? 'Saving…' : 'Set Follow-up'}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
      )}
    </div>
  );
}
