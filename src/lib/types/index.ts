export type CompanyPriority = 'Dream' | 'High' | 'Medium' | 'Low';
export type CompanyStatus = 'Target' | 'Researching' | 'Applying' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected' | 'Archived';
export type ContactType = 'Recruiter' | 'Hiring Manager' | 'Engineer' | 'Engineering Manager' | 'Alumni' | 'Potential Referrer' | 'Other';
export type ConnectionStatus = 'Not Contacted' | 'Request Sent' | 'Connected' | 'Message Sent' | 'Replied' | 'Not Interested';
export type ActivityType = 'Request Sent' | 'Connected' | 'Message Sent' | 'Follow-up' | 'Replied' | 'Call' | 'Referral' | 'Other';
export type ApplicationStatus = 'Interested' | 'Applied' | 'OA' | 'Interview' | 'Rejected' | 'Offer' | 'Withdrawn';

export interface Company {
  id: string;
  name: string;
  website: string | null;
  careers_url: string | null;
  priority: CompanyPriority;
  status: CompanyStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  company_id: string;
  name: string;
  job_title: string | null;
  linkedin_url: string | null;
  location: string | null;
  contact_type: ContactType;
  connection_status: ConnectionStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  company?: Company;
}

export interface Activity {
  id: string;
  employee_id: string;
  activity_type: ActivityType;
  activity_date: string;
  notes: string | null;
  next_follow_up: string | null;
  created_at: string;
  // Joined fields
  employee?: Employee;
}

export interface Application {
  id: string;
  company_id: string;
  job_title: string;
  job_url: string | null;
  status: ApplicationStatus;
  application_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  company?: Company;
}

export interface CompanyWithCounts extends Company {
  employee_count: number;
  application_count: number;
}

export interface DashboardStats {
  total_companies: number;
  total_employees: number;
  requests_sent: number;
  connections: number;
  pending_follow_ups: number;
  active_applications: number;
  interviews: number;
  offers: number;
}

export interface FollowUp {
  id: string;
  employee_id: string;
  employee_name: string;
  company_name: string;
  employee_connection_status: ConnectionStatus;
  activity_type: ActivityType;
  activity_date: string;
  next_follow_up: string;
  notes: string | null;
  status: 'overdue' | 'today' | 'upcoming';
}

export interface RecentActivity {
  id: string;
  employee_id: string;
  employee_name: string;
  company_id: string | null;
  company_name: string | null;
  activity_type: ActivityType;
  activity_date: string;
  next_follow_up: string | null;
  notes: string | null;
}

export interface RecentApplication {
  id: string;
  company_id: string;
  company_name: string | null;
  job_title: string;
  status: ApplicationStatus;
  application_date: string | null;
}

export interface CompanyActivity {
  id: string;
  employee_id: string;
  employee_name: string;
  activity_type: ActivityType;
  activity_date: string;
  next_follow_up: string | null;
  notes: string | null;
}