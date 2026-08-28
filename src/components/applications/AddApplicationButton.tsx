'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { createApplicationAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import type { ApplicationStatus } from '@/lib/types';

const statusOptions = [
  { value: 'Interested', label: 'Interested' },
  { value: 'Applied', label: 'Applied' },
  { value: 'OA', label: 'OA' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Withdrawn', label: 'Withdrawn' },
];

interface AddApplicationButtonProps {
  companyId: string;
}

export default function AddApplicationButton({ companyId }: AddApplicationButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createApplicationAction({
      company_id: companyId,
      job_title: formData.get('job_title') as string,
      job_url: formData.get('job_url') as string || undefined,
      status: formData.get('status') as ApplicationStatus,
      application_date: formData.get('application_date') as string || undefined,
      notes: formData.get('notes') as string || undefined,
    });

    setIsLoading(false);

    if (result.success) {
      setIsOpen(false);
      setError('');
      router.refresh();
    } else {
      setError(result.error || 'Failed to create application');
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => setIsOpen(true)}>+ Add Application</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(''); }}
        title="Add Application"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setIsOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button type="submit" form="add-application-form" disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Application'}
            </Button>
          </div>
        }
      >
        <form id="add-application-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            name="job_title"
            label="Job Title"
            required
            placeholder="e.g., Senior Software Engineer"
          />
          <Input
            name="job_url"
            label="Job URL"
            type="url"
            inputMode="url"
            placeholder="https://..."
          />
          <Select name="status" label="Status" options={statusOptions} />
          <Input
            name="application_date"
            label="Application Date"
            type="date"
          />
          <Input
            name="notes"
            label="Notes"
            placeholder="Any additional notes..."
          />
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}
        </form>
      </Modal>
    </>
  );
}