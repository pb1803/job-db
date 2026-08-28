'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { createCompanyAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import type { CompanyPriority, CompanyStatus } from '@/lib/types';

const priorityOptions = [
  { value: 'Medium', label: 'Medium' },
  { value: 'Dream', label: 'Dream' },
  { value: 'High', label: 'High' },
  { value: 'Low', label: 'Low' },
];

const statusOptions = [
  { value: 'Target', label: 'Target' },
  { value: 'Researching', label: 'Researching' },
  { value: 'Applying', label: 'Applying' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Interviewing', label: 'Interviewing' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Archived', label: 'Archived' },
];

export default function AddCompanyButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createCompanyAction({
      name: formData.get('name') as string,
      website: formData.get('website') as string || undefined,
      careers_url: formData.get('careers_url') as string || undefined,
      priority: formData.get('priority') as CompanyPriority,
      status: formData.get('status') as CompanyStatus,
      notes: formData.get('notes') as string || undefined,
    });

    setIsLoading(false);

    if (result.success) {
      setIsOpen(false);
      setError('');
      router.refresh();
    } else {
      setError(result.error || 'Failed to create company');
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Add Company</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(''); }}
        title="Add Company"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setIsOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button type="submit" form="add-company-form" disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Company'}
            </Button>
          </div>
        }
      >
        <form id="add-company-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            name="name"
            label="Company Name"
            required
            placeholder="e.g., Google"
          />
          <Input
            name="website"
            label="Website"
            type="url"
            inputMode="url"
            placeholder="https://google.com"
          />
          <Input
            name="careers_url"
            label="Careers URL"
            type="url"
            inputMode="url"
            placeholder="https://google.com/careers"
          />
          <Select name="priority" label="Priority" options={priorityOptions} />
          <Select name="status" label="Status" options={statusOptions} />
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