
// Define Database schema types for Supabase
export type Database = {
  public: {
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
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          company_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          company_id?: string;
          created_at?: string;
        };
      };
      shifts: {
        Row: {
          id: string;
          name: string;
          start_time: string;
          end_time: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          start_time: string;
          end_time: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          start_time?: string;
          end_time?: string;
          created_at?: string;
          updated_at?: string;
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
        };
      };
      employee_shifts: {
        Row: {
          id: string;
          employee_id: string;
          shift_id: string;
          start_date: string;
          end_date: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          shift_id: string;
          start_date: string;
          end_date?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          shift_id?: string;
          start_date?: string;
          end_date?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      employee_overtime_hours: {
        Row: {
          id: string;
          employee_id: string;
          date: string;
          hours: number;
          reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          date: string;
          hours: number;
          reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          date?: string;
          hours?: number;
          reason?: string | null;
          created_at?: string;
          updated_at?: string;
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
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          message?: string;
          read?: boolean;
          created_at?: string;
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
