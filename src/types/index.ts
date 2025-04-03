export interface CompanySettings {
  id: string;
  company_name: string;
  max_overtime_hours: number;
  week_start_day: string;
  default_department: string;
  created_at: string;
  updated_at: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  created_at?: string;
  updated_at?: string;
}
