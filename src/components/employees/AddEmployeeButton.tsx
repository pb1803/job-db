'use client';

import { useState, useRef } from 'react';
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
  const [justAdded, setJustAdded] = useState(false);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const close = () => {
    setIsOpen(false);
    setError('');
    setJustAdded(false);
  };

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
      // Keep the modal open so several contacts can be added in a row.
      // The company page behind the modal refreshes to reveal the new contact.
      formRef.current?.reset();
      setJustAdded(true);
      setError('');
      router.refresh();
      // Refocus the name field for fast consecutive entry.
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
      });
    } else {
      setError(result.error || 'Failed to create contact');
    }
  };

  return (
    <>
      <Button size="sm" onClick={() => { setIsOpen(true); setJustAdded(false); }}>+ Add Contact</Button>

      <Modal
        isOpen={isOpen}
        onClose={close}
        title="Add Contact"
        footer={
          <div className="flex justify-between gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={close}
            >
              Done
            </Button>
            <Button type="submit" form="add-employee-form" disabled={isLoading}>
              {isLoading ? 'Adding...' : justAdded ? 'Add Another' : 'Add Contact'}
            </Button>
          </div>
        }
      >
        <form id="add-employee-form" ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {justAdded && (
            <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              <svg className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              Contact added. Add another or tap Done.
            </div>
          )}
          <Input
            name="name"
            label="Name"
            required
            autoFocus={justAdded}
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