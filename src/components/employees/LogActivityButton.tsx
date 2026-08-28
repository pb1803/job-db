'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { createActivityAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import type { ActivityType } from '@/lib/types';

const activityTypeOptions = [
  { value: 'Request Sent', label: 'Request Sent' },
  { value: 'Connected', label: 'Connected' },
  { value: 'Message Sent', label: 'Message Sent' },
  { value: 'Follow-up', label: 'Follow-up' },
  { value: 'Replied', label: 'Replied' },
  { value: 'Call', label: 'Call' },
  { value: 'Referral', label: 'Referral' },
  { value: 'Other', label: 'Other' },
];

interface LogActivityButtonProps {
  employeeId: string;
}

export default function LogActivityButton({ employeeId }: LogActivityButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createActivityAction({
      employee_id: employeeId,
      activity_type: formData.get('activity_type') as ActivityType,
      activity_date: formData.get('activity_date') as string,
      notes: formData.get('notes') as string || undefined,
      next_follow_up: formData.get('next_follow_up') as string || undefined,
    });

    setIsLoading(false);

    if (result.success) {
      setIsOpen(false);
      setError('');
      router.refresh();
    } else {
      setError(result.error || 'Failed to log activity');
    }
  };

  const today = new Date().toLocaleDateString('en-CA');

  return (
    <>
      <Button size="sm" onClick={() => setIsOpen(true)}>+ Log Activity</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(''); }}
        title="Log Activity"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setIsOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button type="submit" form="log-activity-form" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Log Activity'}
            </Button>
          </div>
        }
      >
        <form id="log-activity-form" onSubmit={handleSubmit} className="space-y-4">
          <Select name="activity_type" label="Activity Type" options={activityTypeOptions} />
          <Input
            name="activity_date"
            label="Activity Date"
            type="date"
            required
            defaultValue={today}
          />
          <Input
            name="notes"
            label="Notes"
            placeholder="Any additional notes..."
          />
          <Input
            name="next_follow_up"
            label="Next Follow-up Date"
            type="date"
          />
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}
        </form>
      </Modal>
    </>
  );
}