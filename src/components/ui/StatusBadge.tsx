import type { CompanyPriority, CompanyStatus, ConnectionStatus, ApplicationStatus } from '@/lib/types';

interface StatusBadgeProps {
  type: 'priority' | 'status' | 'connection' | 'application';
  value: string;
  className?: string;
}

export default function StatusBadge({ type, value, className = '' }: StatusBadgeProps) {
  const variant = getVariant(type, value);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variant} ${className}`}
    >
      {value}
    </span>
  );
}

function getVariant(type: string, value: string): string {
  switch (type) {
    case 'priority':
      switch (value as CompanyPriority) {
        case 'Dream':
        case 'High':
          return 'bg-red-100 text-red-800';
        case 'Medium':
          return 'bg-yellow-100 text-yellow-800';
        case 'Low':
          return 'bg-gray-100 text-gray-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    case 'status':
      switch (value as CompanyStatus) {
        case 'Target':
        case 'Researching':
          return 'bg-blue-100 text-blue-800';
        case 'Applying':
        case 'Applied':
          return 'bg-yellow-100 text-yellow-800';
        case 'Interviewing':
        case 'Offer':
          return 'bg-green-100 text-green-800';
        case 'Rejected':
        case 'Archived':
          return 'bg-red-100 text-red-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    case 'connection':
      switch (value as ConnectionStatus) {
        case 'Not Contacted':
          return 'bg-gray-100 text-gray-800';
        case 'Request Sent':
        case 'Message Sent':
          return 'bg-yellow-100 text-yellow-800';
        case 'Connected':
          return 'bg-blue-100 text-blue-800';
        case 'Replied':
          return 'bg-green-100 text-green-800';
        case 'Not Interested':
          return 'bg-red-100 text-red-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    case 'application':
      switch (value as ApplicationStatus) {
        case 'Interested':
          return 'bg-blue-100 text-blue-800';
        case 'Applied':
        case 'OA':
        case 'Interview':
          return 'bg-yellow-100 text-yellow-800';
        case 'Rejected':
        case 'Withdrawn':
          return 'bg-red-100 text-red-800';
        case 'Offer':
          return 'bg-green-100 text-green-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    default:
      return 'bg-gray-100 text-gray-800';
  }
}