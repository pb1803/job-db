import { createClient } from '@/lib/supabase/server';
import type {
  Company,
  CompanyWithCounts,
  Employee,
  Activity,
  Application,
  DashboardStats,
  FollowUp,
  RecentActivity,
  RecentApplication,
  CompanyActivity,
  CompanyPriority,
  CompanyStatus,
  ContactType,
  ConnectionStatus,
  ActivityType,
  ApplicationStatus,
} from '@/lib/types';

function validateRequired(value: string | undefined | null, fieldName: string): string | null {
  if (!value || value.trim() === '') {
    return `${fieldName} is required`;
  }
  return null;
}

function validateUrl(value: string | undefined | null, fieldName: string): string | null {
  if (!value || value.trim() === '') return null;
  try {
    new URL(value);
    return null;
  } catch {
    return `${fieldName} must be a valid URL`;
  }
}

export function validateCompanyData(data: {
  name: string;
  website?: string;
  careers_url?: string;
}): string | null {
  const nameError = validateRequired(data.name, 'Company name');
  if (nameError) return nameError;

  const websiteError = validateUrl(data.website, 'Website');
  if (websiteError) return websiteError;

  const careersError = validateUrl(data.careers_url, 'Careers URL');
  if (careersError) return careersError;

  return null;
}

export function validateEmployeeData(data: {
  name: string;
  linkedin_url?: string;
}): string | null {
  const nameError = validateRequired(data.name, 'Name');
  if (nameError) return nameError;

  const linkedinError = validateUrl(data.linkedin_url, 'LinkedIn URL');
  if (linkedinError) return linkedinError;

  return null;
}

export function validateApplicationData(data: {
  job_title: string;
  job_url?: string;
}): string | null {
  const titleError = validateRequired(data.job_title, 'Job title');
  if (titleError) return titleError;

  const urlError = validateUrl(data.job_url, 'Job URL');
  if (urlError) return urlError;

  return null;
}

// Companies
export async function getCompanies(search?: string, status?: CompanyStatus): Promise<CompanyWithCounts[]> {
  const supabase = await createClient();

  let query = supabase
    .from('companies')
    .select(`
      *,
      employees:employees(count),
      applications:applications(count)
    `)
    .order('created_at', { ascending: false });

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching companies:', error);
    return [];
  }

  return data.map((company) => ({
    ...company,
    employee_count: company.employees?.[0]?.count ?? 0,
    application_count: company.applications?.[0]?.count ?? 0,
  }));
}

export async function getCompany(id: string): Promise<Company | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching company:', error);
    return null;
  }

  return data;
}

export async function createCompany(data: {
  name: string;
  website?: string;
  careers_url?: string;
  priority: CompanyPriority;
  status: CompanyStatus;
  notes?: string;
}): Promise<Company | null> {
  const supabase = await createClient();

  const { data: company, error } = await supabase
    .from('companies')
    .insert(data)
    .select()
    .single();

  if (error) {
    console.error('Error creating company:', error);
    return null;
  }

  return company;
}

export async function updateCompany(
  id: string,
  data: Partial<{
    name: string;
    website: string;
    careers_url: string;
    priority: CompanyPriority;
    status: CompanyStatus;
    notes: string;
  }>
): Promise<Company | null> {
  const supabase = await createClient();

  const { data: company, error } = await supabase
    .from('companies')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating company:', error);
    return null;
  }

  return company;
}

export async function deleteCompany(id: string): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('companies')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting company:', error);
    return false;
  }

  return true;
}

// Employees
export async function getEmployeesByCompany(companyId: string): Promise<Employee[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching employees:', error);
    return [];
  }

  return data;
}

export async function getEmployee(id: string): Promise<Employee | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('employees')
    .select('*, company:companies(*)')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching employee:', error);
    return null;
  }

  return data;
}

export async function createEmployee(data: {
  company_id: string;
  name: string;
  job_title?: string;
  linkedin_url?: string;
  location?: string;
  contact_type: ContactType;
  connection_status: ConnectionStatus;
  notes?: string;
}): Promise<Employee | null> {
  const supabase = await createClient();

  const { data: employee, error } = await supabase
    .from('employees')
    .insert(data)
    .select()
    .single();

  if (error) {
    console.error('Error creating employee:', error);
    return null;
  }

  return employee;
}

export async function updateEmployee(
  id: string,
  data: Partial<{
    name: string;
    job_title: string;
    linkedin_url: string;
    location: string;
    contact_type: ContactType;
    connection_status: ConnectionStatus;
    notes: string;
  }>
): Promise<Employee | null> {
  const supabase = await createClient();

  const { data: employee, error } = await supabase
    .from('employees')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating employee:', error);
    return null;
  }

  return employee;
}

export async function deleteEmployee(id: string): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('employees')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting employee:', error);
    return false;
  }

  return true;
}

// Activities
export async function getActivitiesByEmployee(employeeId: string): Promise<Activity[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('employee_id', employeeId)
    .order('activity_date', { ascending: false });

  if (error) {
    console.error('Error fetching activities:', error);
    return [];
  }

  return data;
}

export async function createActivity(data: {
  employee_id: string;
  activity_type: ActivityType;
  activity_date: string;
  notes?: string;
  next_follow_up?: string;
}): Promise<Activity | null> {
  const supabase = await createClient();

  const { data: activity, error } = await supabase
    .from('activities')
    .insert(data)
    .select()
    .single();

  if (error) {
    console.error('Error creating activity:', error);
    return null;
  }

  return activity;
}

// Applications
export async function getApplicationsByCompany(companyId: string): Promise<Application[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching applications:', error);
    return [];
  }

  return data;
}

export async function getApplications(status?: ApplicationStatus): Promise<Application[]> {
  const supabase = await createClient();

  let query = supabase
    .from('applications')
    .select('*, company:companies(name)')
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching applications:', error);
    return [];
  }

  return data;
}

export async function createApplication(data: {
  company_id: string;
  job_title: string;
  job_url?: string;
  status: ApplicationStatus;
  application_date?: string;
  notes?: string;
}): Promise<Application | null> {
  const supabase = await createClient();

  const { data: application, error } = await supabase
    .from('applications')
    .insert(data)
    .select()
    .single();

  if (error) {
    console.error('Error creating application:', error);
    return null;
  }

  return application;
}

export async function updateApplication(
  id: string,
  data: Partial<{
    job_title: string;
    job_url: string;
    status: ApplicationStatus;
    application_date: string;
    notes: string;
  }>
): Promise<Application | null> {
  const supabase = await createClient();

  const { data: application, error } = await supabase
    .from('applications')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating application:', error);
    return null;
  }

  return application;
}

export async function deleteApplication(id: string): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('applications')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting application:', error);
    return false;
  }

  return true;
}

// Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [
    companiesResult,
    employeesResult,
    requestsResult,
    connectionsResult,
    followUpsResult,
    activeAppsResult,
    interviewsResult,
    offersResult,
  ] = await Promise.all([
    supabase.from('companies').select('id', { count: 'exact', head: true }),
    supabase.from('employees').select('id', { count: 'exact', head: true }),
    supabase.from('activities').select('id', { count: 'exact', head: true }).eq('activity_type', 'Request Sent'),
    supabase.from('employees').select('id', { count: 'exact', head: true }).eq('connection_status', 'Connected'),
    supabase.from('activities').select('id', { count: 'exact', head: true }).not('next_follow_up', 'is', null).lte('next_follow_up', new Date().toLocaleDateString('en-CA')),
    supabase.from('applications').select('id', { count: 'exact', head: true }).in('status', ['Interested', 'Applied', 'OA', 'Interview']),
    supabase.from('applications').select('id', { count: 'exact', head: true }).eq('status', 'Interview'),
    supabase.from('applications').select('id', { count: 'exact', head: true }).eq('status', 'Offer'),
  ]);

  return {
    total_companies: companiesResult.count ?? 0,
    total_employees: employeesResult.count ?? 0,
    requests_sent: requestsResult.count ?? 0,
    connections: connectionsResult.count ?? 0,
    pending_follow_ups: followUpsResult.count ?? 0,
    active_applications: activeAppsResult.count ?? 0,
    interviews: interviewsResult.count ?? 0,
    offers: offersResult.count ?? 0,
  };
}

// Follow-ups
export async function getFollowUps(): Promise<FollowUp[]> {
  const supabase = await createClient();
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local timezone

  const { data, error } = await supabase
    .from('activities')
    .select(`
      id,
      employee_id,
      activity_type,
      activity_date,
      next_follow_up,
      notes,
      employee:employees(name, connection_status, company:companies(name))
    `)
    .not('next_follow_up', 'is', null)
    .order('next_follow_up', { ascending: true });

  if (error) {
    console.error('Error fetching follow-ups:', error);
    return [];
  }

  return (data as Record<string, unknown>[]).map((activity) => {
    const employee = activity.employee as Record<string, unknown> | undefined;
    const company = employee?.company as Record<string, unknown> | undefined;
    const nextFollowUp = activity.next_follow_up as string;
    let status: 'overdue' | 'today' | 'upcoming' = 'upcoming';

    if (nextFollowUp < today) {
      status = 'overdue';
    } else if (nextFollowUp === today) {
      status = 'today';
    }

    return {
      id: activity.id as string,
      employee_id: activity.employee_id as string,
      employee_name: (employee?.name as string) ?? 'Unknown',
      company_name: (company?.name as string) ?? 'Unknown',
      employee_connection_status: (employee?.connection_status as ConnectionStatus) ?? 'Not Contacted',
      activity_type: activity.activity_type as ActivityType,
      activity_date: activity.activity_date as string,
      next_follow_up: activity.next_follow_up as string,
      notes: activity.notes as string | null,
      status,
    } satisfies FollowUp;
  });
}

// Recent activities across all companies (dashboard)
export async function getRecentActivities(limit = 6): Promise<RecentActivity[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('activities')
    .select(`
      id,
      employee_id,
      activity_type,
      activity_date,
      next_follow_up,
      notes,
      employee:employees(name, company:companies(id, name))
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent activities:', error);
    return [];
  }

  return (data as Record<string, unknown>[]).map((activity) => {
    const employee = activity.employee as Record<string, unknown> | undefined;
    const company = employee?.company as Record<string, unknown> | undefined;
    return {
      id: activity.id as string,
      employee_id: activity.employee_id as string,
      employee_name: (employee?.name as string) ?? 'Unknown',
      company_id: (company?.id as string) ?? null,
      company_name: (company?.name as string) ?? null,
      activity_type: activity.activity_type as ActivityType,
      activity_date: activity.activity_date as string,
      next_follow_up: (activity.next_follow_up as string) ?? null,
      notes: (activity.notes as string) ?? null,
    } satisfies RecentActivity;
  });
}

// Recent applications across all companies (dashboard)
export async function getRecentApplications(limit = 6): Promise<RecentApplication[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('applications')
    .select('id, company_id, job_title, status, application_date, company:companies(name)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent applications:', error);
    return [];
  }

  return (data as Record<string, unknown>[]).map((application) => {
    const company = application.company as Record<string, unknown> | undefined;
    return {
      id: application.id as string,
      company_id: application.company_id as string,
      company_name: (company?.name as string) ?? null,
      job_title: application.job_title as string,
      status: application.status as ApplicationStatus,
      application_date: (application.application_date as string) ?? null,
    } satisfies RecentApplication;
  });
}

// Recent activity for a single company (company detail page)
export async function getCompanyActivity(companyId: string, limit = 8): Promise<CompanyActivity[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('activities')
    .select(`
      id,
      employee_id,
      activity_type,
      activity_date,
      next_follow_up,
      notes,
      employee:employees!inner(name, company_id)
    `)
    .eq('employee.company_id', companyId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching company activity:', error);
    return [];
  }

  return (data as Record<string, unknown>[]).map((activity) => {
    const employee = activity.employee as Record<string, unknown> | undefined;
    return {
      id: activity.id as string,
      employee_id: activity.employee_id as string,
      employee_name: (employee?.name as string) ?? 'Unknown',
      activity_type: activity.activity_type as ActivityType,
      activity_date: activity.activity_date as string,
      next_follow_up: (activity.next_follow_up as string) ?? null,
      notes: (activity.notes as string) ?? null,
    } satisfies CompanyActivity;
  });
}

// Company counts for employee and application
export async function getCompanyCounts(companyId: string) {
  const supabase = await createClient();

  const [employeesResult, applicationsResult] = await Promise.all([
    supabase.from('employees').select('id', { count: 'exact', head: true }).eq('company_id', companyId),
    supabase.from('applications').select('id', { count: 'exact', head: true }).eq('company_id', companyId),
  ]);

  return {
    employee_count: employeesResult.count ?? 0,
    application_count: applicationsResult.count ?? 0,
  };
}