'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { updateCompanyAction, deleteCompanyAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import type { Company, CompanyPriority, CompanyStatus } from '@/lib/types';

const priorityOptions = [
  { value: 'Dream', label: 'Dream' },
  { value: 'High', label: 'High' },
  { value: 'Medium', label: 'Medium' },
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

interface CompanyActionsProps {
  company: Company;
}

export default function CompanyActions({ company }: CompanyActionsProps) {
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
    const result = await updateCompanyAction(company.id, {
      name: formData.get('name') as string,
      website: formData.get('website') as string || undefined,
      careers_url: formData.get('careers_url') as string || undefined,
      priority: formData.get('priority') as CompanyPriority,
      status: formData.get('status') as CompanyStatus,
      notes: formData.get('notes') as string || undefined,
    });

    setIsLoading(false);

    if (result.success) {
      setIsEditOpen(false);
      setError('');
      router.refresh();
    } else {
      setError(result.error || 'Failed to update company');
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    const result = await deleteCompanyAction(company.id);

    if (result.success) {
      router.push('/companies');
    } else {
      setError(result.error || 'Failed to delete company');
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
        title="Edit Company"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setIsEditOpen(false); setError(''); }}
            >
              Cancel
            </Button>
            <Button type="submit" form="edit-company-form" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        }
      >
        <form id="edit-company-form" onSubmit={handleEdit} className="space-y-4">
          <Input
            name="name"
            label="Company Name"
            required
            defaultValue={company.name}
          />
          <Input
            name="website"
            label="Website"
            type="url"
            inputMode="url"
            defaultValue={company.website || ''}
          />
          <Input
            name="careers_url"
            label="Careers URL"
            type="url"
            inputMode="url"
            defaultValue={company.careers_url || ''}
          />
          <Select
            name="priority"
            label="Priority"
            options={priorityOptions}
            defaultValue={company.priority}
          />
          <Select
            name="status"
            label="Status"
            options={statusOptions}
            defaultValue={company.status}
          />
          <Input
            name="notes"
            label="Notes"
            defaultValue={company.notes || ''}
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
        title="Delete Company"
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
            Are you sure you want to delete <strong>{company.name}</strong>? This will also delete all associated contacts and applications.
          </p>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}
        </div>
      </Modal>
    </>
  );
}