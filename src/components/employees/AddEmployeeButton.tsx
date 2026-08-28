'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { createEmployeeAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import type { ContactType, ConnectionStatus } from '@/lib/types';

const contactTypeOptions = [
  { value: 'Other', label: 'Other' },
  { value: 'Recruiter', label: 'Recruiter' },
  { value: 'Hiring Manager', label: 'Hiring Manager' },
  { value: 'Engineer', label: 'Engineer' },
  { value: 'Engineering Manager', label: 'Engineering Manager' },
  { value: 'Alumni', label: 'Alumni' },
  { value: 'Potential Referrer', label: 'Potential Referrer' },
];

const connectionStatusOptions = [
  { value: 'Not Contacted', label: 'Not Contacted' },
  { value: 'Request Sent', label: 'Request Sent' },
  { value: 'Connected', label: 'Connected' },
  { value: 'Message Sent', label: 'Message Sent' },
  { value: 'Replied', label: 'Replied' },
  { value: 'Not Interested', label: 'Not Interested' },
];

interface AddEmployeeButtonProps {
  companyId: string;
}

export default function AddEmployeeButton({ companyId }: AddEmployeeButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await createEmployeeAction({
      company_id: companyId,
      name: formData.get('name') as string,
      job_title: formData.get('job_title') as string || undefined,
      linkedin_url: formData.get('linkedin_url') as string || undefined,
      location: formData.get('location') as string || undefined,
      contact_type: formData.get('contact_type') as ContactType,
      connection_status: formData.get('connection_status') as ConnectionStatus,
      notes: formData.get('notes') as string || undefined,
    });

    setIsLoading(false);

    if (result.success) {
      setIsOpen(false);
      setError('');
      router.refresh();
    } else {
      setError(result.error || 'Failed to create contact');
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => setIsOpen(true)}>+ Add Contact</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(''); }}
        title="Add Contact"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setIsOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button type="submit" form="add-employee-form" disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Contact'}
            </Button>
          </div>
        }
      >
        <form id="add-employee-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            name="name"
            label="Name"
            required
            placeholder="e.g., John Smith"
          />
          <Input
            name="job_title"
            label="Job Title"
            placeholder="e.g., Software Engineer"
          />
          <Input
            name="linkedin_url"
            label="LinkedIn URL"
            type="url"
            inputMode="url"
            placeholder="https://linkedin.com/in/..."
          />
          <Input
            name="location"
            label="Location"
            placeholder="e.g., San Francisco, CA"
          />
          <Select name="contact_type" label="Contact Type" options={contactTypeOptions} />
          <Select name="connection_status" label="Connection Status" options={connectionStatusOptions} />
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