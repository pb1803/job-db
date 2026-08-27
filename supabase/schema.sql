-- Job Tracker Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  website TEXT,
  careers_url TEXT,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Dream', 'High', 'Medium', 'Low')),
  status TEXT NOT NULL DEFAULT 'Target' CHECK (status IN ('Target', 'Researching', 'Applying', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Archived')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Employees/Contacts table
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  job_title TEXT,
  linkedin_url TEXT,
  location TEXT,
  contact_type TEXT NOT NULL DEFAULT 'Other' CHECK (contact_type IN ('Recruiter', 'Hiring Manager', 'Engineer', 'Engineering Manager', 'Alumni', 'Potential Referrer', 'Other')),
  connection_status TEXT NOT NULL DEFAULT 'Not Contacted' CHECK (connection_status IN ('Not Contacted', 'Request Sent', 'Connected', 'Message Sent', 'Replied', 'Not Interested')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Activities table (for activity history)
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('Request Sent', 'Connected', 'Message Sent', 'Follow-up', 'Replied', 'Call', 'Referral', 'Other')),
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  next_follow_up DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Job Applications table
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  job_title TEXT NOT NULL,
  job_url TEXT,
  status TEXT NOT NULL DEFAULT 'Interested' CHECK (status IN ('Interested', 'Applied', 'OA', 'Interview', 'Rejected', 'Offer', 'Withdrawn')),
  application_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_employees_company_id ON employees(company_id);
CREATE INDEX idx_activities_employee_id ON activities(employee_id);
CREATE INDEX idx_activities_next_follow_up ON activities(next_follow_up);
CREATE INDEX idx_applications_company_id ON applications(company_id);
CREATE INDEX idx_applications_status ON applications(status);

-- Create a function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
-- Personal app: only authenticated users can access data

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Authenticated users can perform all operations on their own data
CREATE POLICY "Authenticated users can manage companies" ON companies
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage employees" ON employees
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage activities" ON activities
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage applications" ON applications
  FOR ALL USING (auth.role() = 'authenticated');