export interface SearchFilters {
  page: number
  name?: string
  job_title?: string[]
  exclude_job_titles?: string[]
  current_titles_only?: boolean
  include_related_job_titles?: boolean
  job_function?: string[]
  seniority?: string[]
  skills?: string[]
  location?: string[]
  location_radius?: number
  current_work_location?: string[]
  past_work_location?: string[]
  company?: string[]
  company_filter?: 'current' | 'past' | 'both'
  exclude_companies?: string[]
  match_experience?: 'current' | 'past' | 'both'
  domain?: string[]
  industry?: string[]
  keyword?: string
  company_size?: string[]
  years_of_experience?: string[]
  years_in_current_role?: string[]
  current_company_only?: boolean
  data_types?: string[]
  reveal_info?: boolean
  detailed_experience?: boolean
  detailed_education?: boolean
}

export interface Company {
  name: string
  url?: string
  domain?: string
  email_domain?: string
  overview?: string
  type?: string
  size?: number
  country?: string
  revenue?: number
  founded_at?: number
  industry?: string
  headquarter?: string
  website?: string
  logo_url?: string
  specialties?: string[]
  locations?: string[]
}

export interface ContactInfo {
  emails?: string[]
  personal_emails?: string[]
  work_emails?: string[]
  work_email_status?: Record<string, string>
  phones?: string[]
}

export interface Profile {
  li_vanity: string
  full_name: string
  title?: string
  headline?: string
  company?: Company
  location?: string
  country?: string
  industry?: string
  experience?: string[]
  education?: string[]
  skills?: string[]
  summary?: string
  languages?: Array<{ name: string; proficiency?: string }>
  certifications?: Array<{
    name: string
    authority?: string
    license?: string
    start_date_year?: number
    start_date_month?: number
    end_date_year?: number
    end_date_month?: number
  }>
  publications?: Array<{
    url?: string
    title: string
    description?: string
    publisher?: string
    authors?: string[]
    published_on_year?: number
    published_on_month?: number
    published_on_day?: number
  }>
  projects?: Array<{
    title: string
    description?: string
    start_date_year?: number
    start_date_month?: number
    end_date_year?: number
    end_date_month?: number
  }>
  followers?: number
  updated_at?: string
  profile_picture_url?: string
  job_function?: string
  seniority?: string
  work_status?: string
  contact_availability?: {
    personal_email?: boolean
    work_email?: boolean
    phone?: boolean
  }
  contact_info?: ContactInfo
}

export interface SearchResponse {
  status_code: number
  metadata: {
    page: number
    page_size: number
    total_results: number
  }
  profiles: Record<string, Profile>
}

export interface Lead {
  id: number
  linkedin_url: string
  li_vanity: string
  full_name: string
  title?: string
  headline?: string
  company_name?: string
  company_domain?: string
  company_industry?: string
  company_size?: number
  location?: string
  country?: string
  industry?: string
  skills?: string[]
  summary?: string
  job_function?: string
  seniority?: string
  work_status?: string
  profile_picture_url?: string
  personal_emails?: string[]
  work_emails?: string[]
  phones?: string[]
  created_at: string
  updated_at: string
}
