// Generated types from Supabase
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  ShiftSage: {
    Tables: {
      companies: {
        Row: {
          address: string | null
          contact_email: string
          contact_person: string | null
          contact_phone: string | null
          contact_role: string | null
          created_at: string
          domains: string[] | null
          id: string
          is_deleted: boolean
          max_overtime_hours: number | null
          name: string
          week_start_day: string | null
        }
        Insert: {
          address?: string | null
          contact_email: string
          contact_person?: string | null
          contact_phone?: string | null
          contact_role?: string | null
          created_at?: string
          domains?: string[] | null
          id?: string
          is_deleted?: boolean
          max_overtime_hours?: number | null
          name: string
          week_start_day?: string | null
        }
        Update: {
          address?: string | null
          contact_email?: string
          contact_person?: string | null
          contact_phone?: string | null
          contact_role?: string | null
          created_at?: string
          domains?: string[] | null
          id?: string
          is_deleted?: boolean
          max_overtime_hours?: number | null
          name?: string
          week_start_day?: string | null
        }
      }
      departments: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          id: string
          is_del: string
          name: string
        }
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_del?: string
          name: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_del?: string
          name?: string
        }
      }
      employees: {
        Row: {
          company_id: string | null
          created_at: string
          department: string | null
          email: string
          employee_id: string | null
          first_name: string
          id: string
          last_name: string
          position: string | null
          residency: string | null
          role: string
          shift: string | null
          status: string | null
          updated_at: string
          worker_type: string | null
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          department?: string | null
          email: string
          employee_id?: string | null
          first_name: string
          id?: string
          last_name: string
          position?: string | null
          residency?: string | null
          role: string
          shift?: string | null
          status?: string | null
          updated_at?: string
          worker_type?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string
          department?: string | null
          email?: string
          employee_id?: string | null
          first_name?: string
          id?: string
          last_name?: string
          position?: string | null
          residency?: string | null
          role?: string
          shift?: string | null
          status?: string | null
          updated_at?: string
          worker_type?: string | null
        }
      }
      overtime_requests: {
        Row: {
          approver_comment: string | null
          approver_id: string | null
          approver_name: string | null
          created_by_id: string | null
          created_by_name: string | null
          created_by_role: string | null
          date: string
          department: string
          employee_id: string | null
          employee_name: string
          end_time: string | null
          hours: number
          id: string
          justification: string
          start_time: string | null
          status: string
          submitted_at: string
          updated_at: string | null
          vp_approval_required: boolean | null
        }
        Insert: {
          approver_comment?: string | null
          approver_id?: string | null
          approver_name?: string | null
          created_by_id?: string | null
          created_by_name?: string | null
          created_by_role?: string | null
          date: string
          department: string
          employee_id?: string | null
          employee_name: string
          end_time?: string | null
          hours: number
          id?: string
          justification: string
          start_time?: string | null
          status: string
          submitted_at?: string
          updated_at?: string | null
          vp_approval_required?: boolean | null
        }
        Update: {
          approver_comment?: string | null
          approver_id?: string | null
          approver_name?: string | null
          created_by_id?: string | null
          created_by_name?: string | null
          created_by_role?: string | null
          date?: string
          department?: string
          employee_id?: string | null
          employee_name?: string
          end_time?: string | null
          hours?: number
          id?: string
          justification?: string
          start_time?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string | null
          vp_approval_required?: boolean | null
        }
      }
      profiles: {
        Row: {
          avatar: string | null
          company_id: string | null
          created_at: string
          department: string[]
          email: string
          first_name: string | null
          id: string
          is_active: boolean
          last_name: string | null
          name: string
          position: string | null
          role: string
          shift: string | null
          updated_at: string
          worker_type: string | null
        }
        Insert: {
          avatar?: string | null
          company_id?: string | null
          created_at?: string
          department?: string[]
          email: string
          first_name?: string | null
          id: string
          is_active?: boolean
          last_name?: string | null
          name: string
          position?: string | null
          role?: string
          shift?: string | null
          updated_at?: string
          worker_type?: string | null
        }
        Update: {
          avatar?: string | null
          company_id?: string | null
          created_at?: string
          department?: string[]
          email?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          last_name?: string | null
          name?: string
          position?: string | null
          role?: string
          shift?: string | null
          updated_at?: string
          worker_type?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_analytics_summary: {
        Args: {
          company_id_param: string
          start_date?: string
          end_date?: string
          prev_start_date?: string
          prev_end_date?: string
        }
        Returns: {
          total_hours: number
          average_hours: number
          change_percent: number
          avg_overtime_hours_per_employee: number
          avg_overtime_hours_trend: number
          productivity_index: number
          productivity_index_trend: number
          overtime_approval_rate: number
          overtime_approval_rate_trend: number
        }[]
      }
      get_overtime_by_day: {
        Args: {
          company_id_param: string
          start_date?: string
          end_date?: string
        }
        Returns: {
          employee_id: string
          employee_name: string
          date: string
          hours: number
          department: string
          is_holiday: boolean
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for common tables
export type Tables = Database['ShiftSage']['Tables']
export type Functions = Database['ShiftSage']['Functions']

export type Company = Tables['companies']['Row']
export type CompanyInsert = Tables['companies']['Insert']
export type CompanyUpdate = Tables['companies']['Update']

export type OvertimeRequest = Tables['overtime_requests']['Row']
export type OvertimeRequestInsert = Tables['overtime_requests']['Insert']
export type OvertimeRequestUpdate = Tables['overtime_requests']['Update']

export type Profile = Tables['profiles']['Row']
export type ProfileInsert = Tables['profiles']['Insert']
export type ProfileUpdate = Tables['profiles']['Update']

export type Department = Tables['departments']['Row']
export type DepartmentInsert = Tables['departments']['Insert']
export type DepartmentUpdate = Tables['departments']['Update']

export type Employee = Tables['employees']['Row']
export type EmployeeInsert = Tables['employees']['Insert']
export type EmployeeUpdate = Tables['employees']['Update']

// Add more specific types as needed 