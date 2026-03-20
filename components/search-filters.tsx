'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { X, Search } from 'lucide-react'
import type { SearchFilters } from '@/lib/types'

interface SearchFiltersProps {
  onSearch: (filters: SearchFilters) => void
  isLoading: boolean
  filters: SearchFilters
  onFiltersChange: (filters: SearchFilters) => void
}

const JOB_FUNCTIONS = [
  'operations',
  'business development',
  'sales',
  'education',
  'engineering',
  'healthcare services',
  'information technology',
  'administrative',
  'arts and design',
  'customer success and support',
  'finance',
  'community and social services',
  'media and communication',
  'accounting',
  'marketing',
  'human resources',
  'research',
  'program and project management',
  'legal',
  'military and protective services',
  'consulting',
  'entrepreneurship',
  'real estate',
  'quality assurance',
  'purchasing',
  'product management',
  'leadership'
]

const SENIORITY_LEVELS = [
  'owner / founder',
  'cxo',
  'partner',
  'vp',
  'head',
  'director',
  'manager',
  'senior',
  'entry',
  'intern'
]

const COMPANY_SIZES = [
  { value: '1_10', label: '1-10' },
  { value: '11_50', label: '11-50' },
  { value: '51_200', label: '51-200' },
  { value: '201_500', label: '201-500' },
  { value: '501_1000', label: '501-1000' },
  { value: '1001_5000', label: '1001-5000' },
  { value: '5001_10000', label: '5001-10000' },
  { value: '10001', label: '10001+' },
]

const YEARS_EXPERIENCE = [
  { value: '0_1', label: '0-1 years' },
  { value: '1_2', label: '1-2 years' },
  { value: '3_5', label: '3-5 years' },
  { value: '6_10', label: '6-10 years' },
  { value: '10', label: '10+ years' },
]

const DATA_TYPES = [
  { value: 'personal_email', label: 'Personal Email' },
  { value: 'work_email', label: 'Work Email' },
  { value: 'phone', label: 'Phone' },
]

const INDUSTRIES = [
  'Defense & Space',
  'Computer Hardware',
  'Computer Software',
  'Computer Networking',
  'Internet',
  'Semiconductors',
  'Telecommunications',
  'Law Practice',
  'Legal Services',
  'Management Consulting',
  'Biotechnology',
  'Medical Practice',
  'Hospital & Health Care',
  'Pharmaceuticals',
  'Veterinary',
  'Medical Device',
  'Cosmetics',
  'Apparel & Fashion',
  'Sporting Goods',
  'Tobacco',
  'Supermarkets',
  'Food Production',
  'Consumer Electronics',
  'Consumer Goods',
  'Furniture',
  'Retail',
  'Entertainment',
  'Gambling & Casinos',
  'Leisure, Travel & Tourism',
  'Hospitality',
  'Restaurants',
  'Sports',
  'Food & Beverages',
  'Motion Pictures & Film',
  'Broadcast Media',
  'Museums & Institutions',
  'Fine Art',
  'Performing Arts',
  'Recreational Facilities & Services',
  'Banking',
  'Insurance',
  'Financial Services',
  'Real Estate',
  'Investment Banking',
  'Investment Management',
  'Accounting',
  'Construction',
  'Building Materials',
  'Architecture & Planning',
  'Civil Engineering',
  'Aviation & Aerospace',
  'Automotive',
  'Chemicals',
  'Machinery',
  'Mining & Metals',
  'Oil & Energy',
  'Shipbuilding',
  'Utilities',
  'Textiles',
  'Paper & Forest Products',
  'Railroad Manufacture',
  'Farming',
  'Ranching',
  'Dairy',
  'Fishery',
  'Primary/Secondary Education',
  'Higher Education',
  'Education Management',
  'Research',
  'Military',
  'Legislative Office',
  'Judiciary',
  'International Affairs',
  'Government Administration',
  'Executive Office',
  'Law Enforcement',
  'Public Safety',
  'Public Policy',
  'Marketing & Advertising',
  'Newspapers',
  'Publishing',
  'Printing',
  'Information Services',
  'Libraries',
  'Environmental Services',
  'Package/Freight Delivery',
  'Individual & Family Services',
  'Religious Institutions',
  'Civic & Social Organization',
  'Consumer Services',
  'Transportation/Trucking/Railroad',
  'Warehousing',
  'Airlines/Aviation',
  'Maritime',
  'Information Technology & Services',
  'Market Research',
  'Public Relations & Communications',
  'Design',
  'Non-profit Organization Management',
  'Fundraising',
  'Program Development',
  'Writing & Editing',
  'Staffing & Recruiting',
  'Professional Training & Coaching',
  'Venture Capital & Private Equity',
  'Political Organization',
  'Translation & Localization',
  'Computer Games',
  'Events Services',
  'Arts & Crafts',
  'Electrical & Electronic Manufacturing',
  'Online Media',
  'Nanotechnology',
  'Music',
  'Logistics & Supply Chain',
  'Plastics',
  'Computer & Network Security',
  'Wireless',
  'Alternative Dispute Resolution',
  'Security & Investigations',
  'Facilities Services',
  'Outsourcing/Offshoring',
  'Health, Wellness & Fitness',
  'Alternative Medicine',
  'Media Production',
  'Animation',
  'Commercial Real Estate',
  'Capital Markets',
  'Think Tanks',
  'Philanthropy',
  'E-learning',
  'Wholesale',
  'Import & Export',
  'Mechanical Or Industrial Engineering',
  'Photography',
  'Human Resources',
  'Business Supplies & Equipment',
  'Mental Health Care',
  'Graphic Design',
  'International Trade & Development',
  'Wine & Spirits',
  'Luxury Goods & Jewelry',
  'Renewables & Environment',
  'Glass, Ceramics & Concrete',
  'Packaging & Containers',
  'Industrial Automation',
  'Government Relations',
]

export function SearchFiltersComponent({
  onSearch,
  isLoading,
  filters,
  onFiltersChange,
}: SearchFiltersProps) {
  // Multi-value inputs stored as comma-separated strings for UI
  const [jobTitleInput, setJobTitleInput] = useState('')
  const [excludeJobTitleInput, setExcludeJobTitleInput] = useState('')
  const [skillsInput, setSkillsInput] = useState('')
  const [locationInput, setLocationInput] = useState('')
  const [companyInput, setCompanyInput] = useState('')
  const [excludeCompanyInput, setExcludeCompanyInput] = useState('')
  const [industryInput, setIndustryInput] = useState('')
  const [domainInput, setDomainInput] = useState('')

  const handleAddTag = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    filterKey: keyof SearchFilters
  ) => {
    if (!value.trim()) return
    const currentValues = (filters[filterKey] as string[]) || []
    if (!currentValues.includes(value.trim())) {
      onFiltersChange({
        ...filters,
        [filterKey]: [...currentValues, value.trim()],
      })
    }
    setter('')
  }

  const handleRemoveTag = (value: string, filterKey: keyof SearchFilters) => {
    const currentValues = (filters[filterKey] as string[]) || []
    onFiltersChange({
      ...filters,
      [filterKey]: currentValues.filter((v) => v !== value),
    })
  }

  const handleSearch = () => {
    onSearch({ ...filters, page: 1 })
  }

  const handleClearFilters = () => {
    onFiltersChange({ page: 1 })
    setJobTitleInput('')
    setExcludeJobTitleInput('')
    setSkillsInput('')
    setLocationInput('')
    setCompanyInput('')
    setExcludeCompanyInput('')
    setIndustryInput('')
    setDomainInput('')
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Search Filters</CardTitle>
          <Button variant="ghost" size="sm" onClick={handleClearFilters}>
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Basic Info */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={filters.name || ''}
              onChange={(e) => onFiltersChange({ ...filters, name: e.target.value })}
              placeholder="John Smith"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="keyword">Keyword</Label>
            <Input
              id="keyword"
              value={filters.keyword || ''}
              onChange={(e) => onFiltersChange({ ...filters, keyword: e.target.value })}
              placeholder="Computer Networking"
            />
          </div>
        </div>

        <Accordion type="multiple" className="w-full">
          {/* Job Title Section */}
          <AccordionItem value="job-title">
            <AccordionTrigger className="text-sm font-medium">
              Job Title & Function
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              <TagInput
                label="Job Titles"
                value={jobTitleInput}
                onChange={setJobTitleInput}
                onAdd={() => handleAddTag(jobTitleInput, setJobTitleInput, 'job_title')}
                tags={filters.job_title || []}
                onRemove={(tag) => handleRemoveTag(tag, 'job_title')}
                placeholder="Vice President, VP Of Product"
              />

              <TagInput
                label="Exclude Job Titles"
                value={excludeJobTitleInput}
                onChange={setExcludeJobTitleInput}
                onAdd={() => handleAddTag(excludeJobTitleInput, setExcludeJobTitleInput, 'exclude_job_titles')}
                tags={filters.exclude_job_titles || []}
                onRemove={(tag) => handleRemoveTag(tag, 'exclude_job_titles')}
                placeholder="Sales, Marketing"
              />

              <div className="flex items-center justify-between">
                <Label htmlFor="current-titles" className="text-sm">Current Titles Only</Label>
                <Switch
                  id="current-titles"
                  checked={filters.current_titles_only || false}
                  onCheckedChange={(checked) =>
                    onFiltersChange({ ...filters, current_titles_only: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="related-titles" className="text-sm">Include Related Job Titles</Label>
                <Switch
                  id="related-titles"
                  checked={filters.include_related_job_titles || false}
                  onCheckedChange={(checked) =>
                    onFiltersChange({ ...filters, include_related_job_titles: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Job Function</Label>
                <div className="flex flex-wrap gap-1">
                  {JOB_FUNCTIONS.map((func) => (
                    <Badge
                      key={func}
                      variant={(filters.job_function || []).includes(func) ? 'default' : 'outline'}
                      className="cursor-pointer text-xs capitalize"
                      onClick={() => {
                        const current = filters.job_function || []
                        if (current.includes(func)) {
                          onFiltersChange({
                            ...filters,
                            job_function: current.filter((f) => f !== func),
                          })
                        } else {
                          onFiltersChange({
                            ...filters,
                            job_function: [...current, func],
                          })
                        }
                      }}
                    >
                      {func}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Seniority</Label>
                <div className="flex flex-wrap gap-1">
                  {SENIORITY_LEVELS.map((level) => (
                    <Badge
                      key={level}
                      variant={(filters.seniority || []).includes(level) ? 'default' : 'outline'}
                      className="cursor-pointer text-xs capitalize"
                      onClick={() => {
                        const current = filters.seniority || []
                        if (current.includes(level)) {
                          onFiltersChange({
                            ...filters,
                            seniority: current.filter((l) => l !== level),
                          })
                        } else {
                          onFiltersChange({
                            ...filters,
                            seniority: [...current, level],
                          })
                        }
                      }}
                    >
                      {level}
                    </Badge>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Skills Section */}
          <AccordionItem value="skills">
            <AccordionTrigger className="text-sm font-medium">
              Skills
            </AccordionTrigger>
            <AccordionContent className="pt-2">
              <TagInput
                label="Skills"
                value={skillsInput}
                onChange={setSkillsInput}
                onAdd={() => handleAddTag(skillsInput, setSkillsInput, 'skills')}
                tags={filters.skills || []}
                onRemove={(tag) => handleRemoveTag(tag, 'skills')}
                placeholder="Network Security, Networking"
              />
            </AccordionContent>
          </AccordionItem>

          {/* Location Section */}
          <AccordionItem value="location">
            <AccordionTrigger className="text-sm font-medium">
              Location
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              <TagInput
                label="Location"
                value={locationInput}
                onChange={setLocationInput}
                onAdd={() => handleAddTag(locationInput, setLocationInput, 'location')}
                tags={filters.location || []}
                onRemove={(tag) => handleRemoveTag(tag, 'location')}
                placeholder="Sydney, Australia"
              />

              <div className="space-y-2">
                <Label htmlFor="location-radius">Location Radius (miles)</Label>
                <Input
                  id="location-radius"
                  type="number"
                  value={filters.location_radius || ''}
                  onChange={(e) =>
                    onFiltersChange({
                      ...filters,
                      location_radius: parseInt(e.target.value) || undefined,
                    })
                  }
                  placeholder="50"
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Company Section */}
          <AccordionItem value="company">
            <AccordionTrigger className="text-sm font-medium">
              Company
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              <TagInput
                label="Company"
                value={companyInput}
                onChange={setCompanyInput}
                onAdd={() => handleAddTag(companyInput, setCompanyInput, 'company')}
                tags={filters.company || []}
                onRemove={(tag) => handleRemoveTag(tag, 'company')}
                placeholder="ContactOut, Google"
              />

              <TagInput
                label="Exclude Companies"
                value={excludeCompanyInput}
                onChange={setExcludeCompanyInput}
                onAdd={() => handleAddTag(excludeCompanyInput, setExcludeCompanyInput, 'exclude_companies')}
                tags={filters.exclude_companies || []}
                onRemove={(tag) => handleRemoveTag(tag, 'exclude_companies')}
                placeholder="Google, Facebook"
              />

              <div className="space-y-2">
                <Label>Company Filter</Label>
                <Select
                  value={filters.company_filter || ''}
                  onValueChange={(value) =>
                    onFiltersChange({
                      ...filters,
                      company_filter: value as 'current' | 'past' | 'both',
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select filter type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">Current</SelectItem>
                    <SelectItem value="past">Past</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="current-company" className="text-sm">Current Company Only</Label>
                <Switch
                  id="current-company"
                  checked={filters.current_company_only || false}
                  onCheckedChange={(checked) =>
                    onFiltersChange({ ...filters, current_company_only: checked })
                  }
                />
              </div>

              <MultiSelect
                label="Company Size"
                options={COMPANY_SIZES}
                selected={filters.company_size || []}
                onToggle={(value) => {
                  const currentValues = filters.company_size || []
                  if (currentValues.includes(value)) {
                    onFiltersChange({
                      ...filters,
                      company_size: currentValues.filter((v) => v !== value),
                    })
                  } else {
                    onFiltersChange({
                      ...filters,
                      company_size: [...currentValues, value],
                    })
                  }
                }}
              />

              <SearchableMultiSelect
                label="Industry"
                options={INDUSTRIES}
                selected={filters.industry || []}
                onChange={(values) => onFiltersChange({ ...filters, industry: values })}
                placeholder="Type to search industries"
              />

              <TagInput
                label="Domain"
                value={domainInput}
                onChange={setDomainInput}
                onAdd={() => handleAddTag(domainInput, setDomainInput, 'domain')}
                tags={filters.domain || []}
                onRemove={(tag) => handleRemoveTag(tag, 'domain')}
                placeholder="https://contactout.com"
              />
            </AccordionContent>
          </AccordionItem>

          {/* Experience Section */}
          <AccordionItem value="experience">
            <AccordionTrigger className="text-sm font-medium">
              Experience
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Match Experience</Label>
                <Select
                  value={filters.match_experience || ''}
                  onValueChange={(value) =>
                    onFiltersChange({
                      ...filters,
                      match_experience: value as 'current' | 'past' | 'both',
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select experience type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">Current</SelectItem>
                    <SelectItem value="past">Past</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <MultiSelect
                label="Years of Experience"
                options={YEARS_EXPERIENCE}
                selected={filters.years_of_experience || []}
                onToggle={(value) => {
                  const currentValues = filters.years_of_experience || []
                  if (currentValues.includes(value)) {
                    onFiltersChange({
                      ...filters,
                      years_of_experience: currentValues.filter((v) => v !== value),
                    })
                  } else {
                    onFiltersChange({
                      ...filters,
                      years_of_experience: [...currentValues, value],
                    })
                  }
                }}
              />

              <MultiSelect
                label="Years in Current Role"
                options={YEARS_EXPERIENCE}
                selected={filters.years_in_current_role || []}
                onToggle={(value) => {
                  const currentValues = filters.years_in_current_role || []
                  if (currentValues.includes(value)) {
                    onFiltersChange({
                      ...filters,
                      years_in_current_role: currentValues.filter((v) => v !== value),
                    })
                  } else {
                    onFiltersChange({
                      ...filters,
                      years_in_current_role: [...currentValues, value],
                    })
                  }
                }}
              />
            </AccordionContent>
          </AccordionItem>

          {/* Data Options Section */}
          <AccordionItem value="data-options">
            <AccordionTrigger className="text-sm font-medium">
              Data Options
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              <MultiSelect
                label="Data Types"
                options={DATA_TYPES}
                selected={filters.data_types || []}
                onToggle={(value) => {
                  const currentValues = filters.data_types || []
                  if (currentValues.includes(value)) {
                    onFiltersChange({
                      ...filters,
                      data_types: currentValues.filter((v) => v !== value),
                    })
                  } else {
                    onFiltersChange({
                      ...filters,
                      data_types: [...currentValues, value],
                    })
                  }
                }}
              />

              <div className="flex items-center justify-between">
                <Label htmlFor="reveal-info" className="text-sm">Reveal Contact Info</Label>
                <Switch
                  id="reveal-info"
                  checked={filters.reveal_info || false}
                  onCheckedChange={(checked) =>
                    onFiltersChange({ ...filters, reveal_info: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="detailed-exp" className="text-sm">Detailed Experience</Label>
                <Switch
                  id="detailed-exp"
                  checked={filters.detailed_experience || false}
                  onCheckedChange={(checked) =>
                    onFiltersChange({ ...filters, detailed_experience: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="detailed-edu" className="text-sm">Detailed Education</Label>
                <Switch
                  id="detailed-edu"
                  checked={filters.detailed_education || false}
                  onCheckedChange={(checked) =>
                    onFiltersChange({ ...filters, detailed_education: checked })
                  }
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Button onClick={handleSearch} disabled={isLoading} className="w-full">
          <Search className="mr-2 h-4 w-4" />
          {isLoading ? 'Searching...' : 'Search'}
        </Button>
      </CardContent>
    </Card>
  )
}

interface TagInputProps {
  label: string
  value: string
  onChange: (v: string) => void
  onAdd: () => void
  tags: string[]
  onRemove: (tag: string) => void
  placeholder: string
}

function TagInput({
  label,
  value,
  onChange,
  onAdd,
  tags,
  onRemove,
  placeholder,
}: TagInputProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onAdd()
            }
          }}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button type="button" variant="secondary" size="sm" onClick={onAdd}>
          Add
        </Button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1">
              {tag}
              <button
                type="button"
                onClick={() => onRemove(tag)}
                className="ml-1 rounded-full hover:bg-muted-foreground/20"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

interface MultiSelectProps {
  label: string
  options: { value: string; label: string }[]
  selected: string[]
  onToggle: (value: string) => void
}

function MultiSelect({
  label,
  options,
  selected,
  onToggle,
}: MultiSelectProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Badge
            key={option.value}
            variant={selected.includes(option.value) ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => onToggle(option.value)}
          >
            {option.label}
          </Badge>
        ))}
      </div>
    </div>
  )
}

interface SearchableMultiSelectProps {
  label: string
  options: string[]
  selected: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

function SearchableMultiSelect({
  label,
  options,
  selected,
  onChange,
  placeholder,
}: SearchableMultiSelectProps) {
  const [query, setQuery] = useState('')

  const normalizedQuery = query.toLowerCase()
  const filtered = normalizedQuery
    ? options.filter((opt) => opt.toLowerCase().includes(normalizedQuery))
    : options

  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
      />
      <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-input bg-background p-2">
        {filtered.map((opt) => (
          <Badge
            key={opt}
            variant={selected.includes(opt) ? 'default' : 'outline'}
            className="mr-1 mb-1 cursor-pointer"
            onClick={() => toggle(opt)}
          >
            {opt}
          </Badge>
        ))}
        {filtered.length === 0 && (
          <p className="px-1 text-xs text-muted-foreground">No matches</p>
        )}
      </div>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selected.map((value) => (
            <Badge key={value} variant="secondary" className="gap-1">
              {value}
              <button
                type="button"
                onClick={() => onChange(selected.filter((v) => v !== value))}
                className="ml-1 rounded-full hover:bg-muted-foreground/20"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
