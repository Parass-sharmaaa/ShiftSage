// Define Database schema types for Supabase
export type Database = {
  ShiftSage: {
    Tables: {
      companies: {
        Row: {
          id: string;
          name: string;
          address: string | null;
          contact_person: string | null;
          contact_email: string;
          contact_phone: string | null;
          contact_role: string;
          domains: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          address?: string | null;
          contact_person?: string | null;
          contact_email: string;
          contact_phone?: string | null;
          contact_role?: string;
          domains?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          address?: string | null;
          contact_person?: string | null;
          contact_email?: string;
          contact_phone?: string | null;
          contact_role?: string;
          domains?: string[];
          created_at?: string;
        };
      };
      departments: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          company_id: string;
          created_at: string;
          is_del: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          company_id: string;
          created_at?: string;
          is_del?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          company_id?: string;
          created_at?: string;
          is_del?: string;
        };
      };
      shifts: {
        Row: {
          id: string;
          company_id: string | null;
          name: string;
          code: string | null;
          valid_from: string | null;
          valid_to: string | null;
          day_time_deduction: import('@/types').DayTimeDeduction[];
          is_active: boolean | null;
          is_del: boolean | null;
          created_by: string | null;
          created_at: string | null;
          updated_by: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          company_id?: string | null;
          name: string;
          code?: string | null;
          valid_from?: string | null;
          valid_to?: string | null;
          day_time_deduction: import('@/types').DayTimeDeduction[];
          is_active?: boolean | null;
          is_del?: boolean | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_by?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          company_id?: string | null;
          name?: string;
          code?: string | null;
          valid_from?: string | null;
          valid_to?: string | null;
          day_time_deduction?: import('@/types').DayTimeDeduction[];
          is_active?: boolean | null;
          is_del?: boolean | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_by?: string | null;
          updated_at?: string | null;
        };
      };
      employees: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          email: string;
          role: string;
          department: string | null;
          position: string | null;
          shift: string | null;
          status: string;
          residency: string;
          worker_type: string;
          created_at: string;
          updated_at: string;
          company_id: string | null;
          employee_id: string | null;
        };
        Insert: {
          id?: string;
          first_name: string;
          last_name: string;
          email: string;
          role: string;
          department?: string | null;
          position?: string | null;
          shift?: string | null;
          status?: string;
          residency?: string;
          worker_type?: string;
          created_at?: string;
          updated_at?: string;
          company_id?: string | null;
          employee_id?: string | null;
        };
        Update: {
          id?: string;
          first_name?: string;
          last_name?: string;
          email?: string;
          role?: string;
          department?: string | null;
          position?: string | null;
          shift?: string | null;
          status?: string;
          residency?: string;
          worker_type?: string;
          created_at?: string;
          updated_at?: string;
          company_id?: string | null;
          employee_id?: string | null;
        };
      };
      employee_shifts: {
        Row: {
          id: string;
          employee_id: string;
          shift_id: string | null;
          assigned_from: string;
          assigned_to: string | null;
          is_active: boolean | null;
          created_by: string | null;
          created_at: string | null;
          updated_by: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          employee_id: string;
          shift_id?: string | null;
          assigned_from: string;
          assigned_to?: string | null;
          is_active?: boolean | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_by?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          employee_id?: string;
          shift_id?: string | null;
          assigned_from?: string;
          assigned_to?: string | null;
          is_active?: boolean | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_by?: string | null;
          updated_at?: string | null;
        };
      };
      overtime_requests: {
        Row: {
          id: string;
          employee_id: string;
          employee_name: string;
          department: string;
          date: string;
          hours: number;
          start_time: string | null;
          end_time: string | null;
          justification: string;
          status: string;
          submitted_at: string;
          updated_at: string | null;
          approver_id: string | null;
          approver_name: string | null;
          approver_comment: string | null;
          vp_approval_required: boolean | null;
        };
        Insert: {
          id?: string;
          employee_id: string;
          employee_name: string;
          department: string;
          date: string;
          hours: number;
          start_time?: string | null;
          end_time?: string | null;
          justification: string;
          status: string;
          submitted_at?: string;
          updated_at?: string | null;
          approver_id?: string | null;
          approver_name?: string | null;
          approver_comment?: string | null;
          vp_approval_required?: boolean | null;
        };
        Update: {
          id?: string;
          employee_id?: string;
          employee_name?: string;
          department?: string;
          date?: string;
          hours?: number;
          start_time?: string | null;
          end_time?: string | null;
          justification?: string;
          status?: string;
          submitted_at?: string;
          updated_at?: string | null;
          approver_id?: string | null;
          approver_name?: string | null;
          approver_comment?: string | null;
          vp_approval_required?: boolean | null;
        };
      };
      overtime_reasons: {
        Row: {
          id: string;
          code: string;
          main_title: string;
          reason: string | null;
          date_created: string;
          company_id: string | null;
          is_active: boolean | null;
        };
        Insert: {
          id?: string;
          code: string;
          main_title: string;
          reason?: string | null;
          date_created?: string;
          company_id?: string | null;
          is_active?: boolean | null;
        };
        Update: {
          id?: string;
          code?: string;
          main_title?: string;
          reason?: string | null;
          date_created?: string;
          company_id?: string | null;
          is_active?: boolean | null;
        };
      };
      company_settings: {
        Row: {
          id: string;
          company_name: string;
          max_overtime_hours: number;
          week_start_day: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company_name: string;
          max_overtime_hours?: number;
          week_start_day?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          company_name?: string;
          max_overtime_hours?: number;
          week_start_day?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          read: boolean;
          created_at: string;
          metadata: Record<string, unknown> | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          read?: boolean;
          created_at?: string;
          metadata?: Record<string, unknown> | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          message?: string;
          read?: boolean;
          created_at?: string;
          metadata?: Record<string, unknown> | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Extended types for UI components with joined data
export type OvertimeRequestWithReason = OvertimeRequest & {
  justification_text?: string;
  created_by_id?: string;
  created_by_name?: string;
  created_by_role?: string;
  // Add new shift fields that might not be in the generated types yet
  shift_assignment_id?: string | null;
  shift_id?: string | null;
};

// Extended OvertimeRequest type to include new shift fields and other needed fields
export type ExtendedOvertimeRequest = OvertimeRequest & {
  shift_assignment_id?: string | null;
  shift_id?: string | null;
  justification_text?: string;
  created_by_id?: string;
  created_by_name?: string;
  created_by_role?: string;
  submittedById?: string;
  // Add shift-related fields that might be joined
  shift_in_working_hours?: boolean;
};

// Re-export base types for compatibility
export type OvertimeRequest = Database['ShiftSage']['Tables']['overtime_requests']['Row'];
export type OvertimeRequestInsert = Database['ShiftSage']['Tables']['overtime_requests']['Insert'];
export type OvertimeRequestUpdate = Database['ShiftSage']['Tables']['overtime_requests']['Update'];

export type OvertimeReason = Database['ShiftSage']['Tables']['overtime_reasons']['Row'];
export type OvertimeReasonInsert = Database['ShiftSage']['Tables']['overtime_reasons']['Insert'];
export type OvertimeReasonUpdate = Database['ShiftSage']['Tables']['overtime_reasons']['Update'];
