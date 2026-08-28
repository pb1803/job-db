'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { updateEmployeeAction, deleteEmployeeAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import type { Employee, ContactType, ConnectionStatus } from '@/lib/types';

const contactTypeOptions = [
  { value: 'Recruiter', label: 'Recruiter' },
  { value: 'Hiring Manager', label: 'Hiring Manager' },
  { value: 'Engineer', label: 'Engineer' },
  { value: 'Engineering Manager', label: 'Engineering Manager' },
  { value: 'Alumni', label: 'Alumni' },
  { value: 'Potential Referrer', label: 'Potential Referrer' },
  { value: 'Other', label: 'Other' },
];

const connectionStatusOptions = [
  { value: 'Not Contacted', label: 'Not Contacted' },
  { value: 'Request Sent', label: 'Request Sent' },
  { value: 'Connected', label: 'Connected' },
  { value: 'Message Sent', label: 'Message Sent' },
  { value: 'Replied', label: 'Replied' },
  { value: 'Not Interested', label: 'Not Interested' },
];

interface EmployeeActionsProps {
  employee: Employee;
}

export default function EmployeeActions({ employee }: EmployeeActionsProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await updateEmployeeAction(employee.id, employee.company_id, {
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
      setIsEditOpen(false);
      setError('');
      router.refresh();
    } else {
      setError(result.error || 'Failed to update contact');
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    const result = await deleteEmployeeAction(employee.id, employee.company_id);

    if (result.success) {
      router.push(`/companies/${employee.company_id}`);
    } else {
      setError(result.error || 'Failed to delete contact');
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setIsEditOpen(true)}>
          Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => setIsDeleteOpen(true)}>
          Delete
        </Button>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => { setIsEditOpen(false); setError(''); }}
        title="Edit Contact"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setIsEditOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button type="submit" form="edit-employee-form" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        }
      >
        <form id="edit-employee-form" onSubmit={handleEdit} className="space-y-4">
          <Input
            name="name"
            label="Name"
            required
            defaultValue={employee.name}
          />
          <Input
            name="job_title"
            label="Job Title"
            defaultValue={employee.job_title || ''}
          />
          <Input
            name="linkedin_url"
            label="LinkedIn URL"
            type="url"
            inputMode="url"
            defaultValue={employee.linkedin_url || ''}
          />
          <Input
            name="location"
            label="Location"
            defaultValue={employee.location || ''}
          />
          <Select
            name="contact_type"
            label="Contact Type"
            options={contactTypeOptions}
            defaultValue={employee.contact_type}
          />
          <Select
            name="connection_status"
            label="Connection Status"
            options={connectionStatusOptions}
            defaultValue={employee.connection_status}
          />
          <Input
            name="notes"
            label="Notes"
            defaultValue={employee.notes || ''}
          />
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => { setIsDeleteOpen(false); setError(''); }}
        title="Delete Contact"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => { setIsDeleteOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={isLoading}
            >
              {isLoading ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Are you sure you want to delete <strong>{employee.name}</strong>? This will also delete all associated activities.
          </p>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}
        </div>
      </Modal>
    </>
  );
}