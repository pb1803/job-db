'use server';

import { revalidatePath } from 'next/cache';
import {
  createCompany,
  updateCompany,
  deleteCompany,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  createActivity,
  createApplication,
  updateApplication,
  deleteApplication,
  validateCompanyData,
  validateEmployeeData,
  validateApplicationData,
} from '@/lib/db';
import type {
  CompanyPriority,
  CompanyStatus,
  ContactType,
  ConnectionStatus,
  ActivityType,
  ApplicationStatus,
} from '@/lib/types';

export async function createCompanyAction(formData: {
  name: string;
  website?: string;
  careers_url?: string;
  priority: CompanyPriority;
  status: CompanyStatus;
  notes?: string;
}) {
  const validationError = validateCompanyData(formData);
  if (validationError) {
    return { success: false, error: validationError };
  }

  const company = await createCompany(formData);
  if (company) {
    revalidatePath('/companies');
    revalidatePath('/');
    return { success: true, data: company };
  }
  return { success: false, error: 'Failed to create company' };
}

export async function updateCompanyAction(
  id: string,
  formData: {
    name?: string;
    website?: string;
    careers_url?: string;
    priority?: CompanyPriority;
    status?: CompanyStatus;
    notes?: string;
  }
) {
  if (formData.name !== undefined || formData.website !== undefined || formData.careers_url !== undefined) {
    const validationError = validateCompanyData({
      name: formData.name || '',
      website: formData.website,
      careers_url: formData.careers_url,
    });
    if (validationError) {
      return { success: false, error: validationError };
    }
  }

  const company = await updateCompany(id, formData);
  if (company) {
    revalidatePath('/companies');
    revalidatePath(`/companies/${id}`);
    revalidatePath('/');
    return { success: true, data: company };
  }
  return { success: false, error: 'Failed to update company' };
}

export async function deleteCompanyAction(id: string) {
  const success = await deleteCompany(id);
  if (success) {
    revalidatePath('/companies');
    revalidatePath('/');
    return { success: true };
  }
  return { success: false, error: 'Failed to delete company' };
}

export async function createEmployeeAction(formData: {
  company_id: string;
  name: string;
  job_title?: string;
  linkedin_url?: string;
  location?: string;
  contact_type: ContactType;
  connection_status: ConnectionStatus;
  notes?: string;
}) {
  const validationError = validateEmployeeData(formData);
  if (validationError) {
    return { success: false, error: validationError };
  }

  const employee = await createEmployee(formData);
  if (employee) {
    revalidatePath(`/companies/${formData.company_id}`);
    revalidatePath('/');
    return { success: true, data: employee };
  }
  return { success: false, error: 'Failed to create employee' };
}

export async function updateEmployeeAction(
  id: string,
  companyId: string,
  formData: {
    name?: string;
    job_title?: string;
    linkedin_url?: string;
    location?: string;
    contact_type?: ContactType;
    connection_status?: ConnectionStatus;
    notes?: string;
  }
) {
  if (formData.name !== undefined || formData.linkedin_url !== undefined) {
    const validationError = validateEmployeeData({
      name: formData.name || '',
      linkedin_url: formData.linkedin_url,
    });
    if (validationError) {
      return { success: false, error: validationError };
    }
  }

  const employee = await updateEmployee(id, formData);
  if (employee) {
    revalidatePath(`/companies/${companyId}`);
    revalidatePath(`/employees/${id}`);
    revalidatePath('/');
    return { success: true, data: employee };
  }
  return { success: false, error: 'Failed to update employee' };
}

export async function deleteEmployeeAction(id: string, companyId: string) {
  const success = await deleteEmployee(id);
  if (success) {
    revalidatePath(`/companies/${companyId}`);
    revalidatePath('/');
    return { success: true };
  }
  return { success: false, error: 'Failed to delete employee' };
}

export async function createActivityAction(formData: {
  employee_id: string;
  activity_type: ActivityType;
  activity_date: string;
  notes?: string;
  next_follow_up?: string;
}) {
  if (!formData.activity_date) {
    return { success: false, error: 'Activity date is required' };
  }

  const activity = await createActivity(formData);
  if (activity) {
    revalidatePath(`/employees/${formData.employee_id}`);
    revalidatePath('/follow-ups');
    revalidatePath('/');
    return { success: true, data: activity };
  }
  return { success: false, error: 'Failed to create activity' };
}

export async function createApplicationAction(formData: {
  company_id: string;
  job_title: string;
  job_url?: string;
  status: ApplicationStatus;
  application_date?: string;
  notes?: string;
}) {
  const validationError = validateApplicationData(formData);
  if (validationError) {
    return { success: false, error: validationError };
  }

  const application = await createApplication(formData);
  if (application) {
    revalidatePath(`/companies/${formData.company_id}`);
    revalidatePath('/applications');
    revalidatePath('/');
    return { success: true, data: application };
  }
  return { success: false, error: 'Failed to create application' };
}

export async function updateApplicationAction(
  id: string,
  companyId: string,
  formData: {
    job_title?: string;
    job_url?: string;
    status?: ApplicationStatus;
    application_date?: string;
    notes?: string;
  }
) {
  if (formData.job_title !== undefined || formData.job_url !== undefined) {
    const validationError = validateApplicationData({
      job_title: formData.job_title || '',
      job_url: formData.job_url,
    });
    if (validationError) {
      return { success: false, error: validationError };
    }
  }

  const application = await updateApplication(id, formData);
  if (application) {
    revalidatePath(`/companies/${companyId}`);
    revalidatePath('/applications');
    revalidatePath('/');
    return { success: true, data: application };
  }
  return { success: false, error: 'Failed to update application' };
}

export async function deleteApplicationAction(id: string, companyId: string) {
  const success = await deleteApplication(id);
  if (success) {
    revalidatePath(`/companies/${companyId}`);
    revalidatePath('/applications');
    revalidatePath('/');
    return { success: true };
  }
  return { success: false, error: 'Failed to delete application' };
}