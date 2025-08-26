export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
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
        Relationships: []
      }
      departments: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          id: string
          name: string
        }
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_shifts: {
        Row: {
          id: string
          employee_id: string
          shift_id: string | null
          assigned_from: string
          assigned_to: string | null
          is_active: boolean | null
          created_by: string | null
          created_at: string | null
          updated_by: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          employee_id: string
          shift_id?: string | null
          assigned_from: string
          assigned_to?: string | null
          is_active?: boolean | null
          created_by?: string | null
          created_at?: string | null
          updated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          employee_id?: string
          shift_id?: string | null
          assigned_from?: string
          assigned_to?: string | null
          is_active?: boolean | null
          created_by?: string | null
          created_at?: string | null
          updated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_shifts_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_shifts_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          id: string
          first_name: string
          last_name: string
          email: string
          role: string
          department: string | null
          position: string | null
          shift: string | null
          status: string | null
          residency: string | null
          worker_type: string | null
          created_at: string
          updated_at: string
          company_id: string | null
          employee_id: string | null
        }
        Insert: {
          id?: string
          first_name: string
          last_name: string
          email: string
          role: string
          department?: string | null
          position?: string | null
          shift?: string | null
          status?: string | null
          residency?: string | null
          worker_type?: string | null
          created_at?: string
          updated_at?: string
          company_id?: string | null
          employee_id?: string | null
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          email?: string
          role?: string
          department?: string | null
          position?: string | null
          shift?: string | null
          status?: string | null
          residency?: string | null
          worker_type?: string | null
          created_at?: string
          updated_at?: string
          company_id?: string | null
          employee_id?: string | null
        }
        Relationships: []
      }
      holidays: {
        Row: {
          company_id: string
          created_at: string | null
          created_by: string | null
          date: string
          id: string
          is_public: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          created_by?: string | null
          date: string
          id?: string
          is_public?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          created_by?: string | null
          date?: string
          id?: string
          is_public?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "holidays_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "holidays_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          read: boolean | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          read?: boolean | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          read?: boolean | null
          created_at?: string
        }
        Relationships: []
      }
      overtime_requests: {
        Row: {
          id: string
          employee_id: string
          employee_name: string
          department: string
          date: string
          hours: number
          start_time: string | null
          end_time: string | null
          justification: string
          status: string
          submitted_at: string
          updated_at: string | null
          approver_id: string | null
          approver_name: string | null
          approver_comment: string | null
          vp_approval_required: boolean | null
        }
        Insert: {
          id?: string
          employee_id: string
          employee_name: string
          department: string
          date: string
          hours: number
          start_time?: string | null
          end_time?: string | null
          justification: string
          status: string
          submitted_at?: string
          updated_at?: string | null
          approver_id?: string | null
          approver_name?: string | null
          approver_comment?: string | null
          vp_approval_required?: boolean | null
        }
        Update: {
          id?: string
          employee_id?: string
          employee_name?: string
          department?: string
          date?: string
          hours?: number
          start_time?: string | null
          end_time?: string | null
          justification?: string
          status?: string
          submitted_at?: string
          updated_at?: string | null
          approver_id?: string | null
          approver_name?: string | null
          approver_comment?: string | null
          vp_approval_required?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "overtime_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          }
        ]
      }
      notification_configurations: {
        Row: {
          id: string
          company_id: string
          threshold_hours: number
          is_active: boolean
          created_at: string
          updated_at: string
          created_by: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          company_id: string
          threshold_hours: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
          created_by: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          threshold_hours?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
          created_by?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_configurations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_configurations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_configurations_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      notification_recipients: {
        Row: {
          id: string
          configuration_id: string
          recipient_type: string
          recipient_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          configuration_id: string
          recipient_type: string
          recipient_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          configuration_id?: string
          recipient_type?: string
          recipient_id?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_recipients_configuration_id_fkey"
            columns: ["configuration_id"]
            isOneToOne: false
            referencedRelation: "notification_configurations"
            referencedColumns: ["id"]
          }
        ]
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
        Relationships: [
          {
            foreignKeyName: "fk_profiles_company"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      shifts: {
        Row: {
          id: string
          company_id: string | null
          name: string
          code: string | null
          valid_from: string | null
          valid_to: string | null
          start_time: string | null
          end_time: string | null
          break_hrs: number | null
          applicable_days: number[] | null
          is_active: boolean | null
          created_by: string | null
          created_at: string | null
          updated_by: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          company_id?: string | null
          name: string
          code?: string | null
          valid_from?: string | null
          valid_to?: string | null
          start_time?: string | null
          end_time?: string | null
          break_hrs?: number | null
          applicable_days?: number[] | null
          is_active?: boolean | null
          created_by?: string | null
          created_at?: string | null
          updated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          company_id?: string | null
          name?: string
          code?: string | null
          valid_from?: string | null
          valid_to?: string | null
          start_time?: string | null
          end_time?: string | null
          break_hrs?: number | null
          applicable_days?: number[] | null
          is_active?: boolean | null
          created_by?: string | null
          created_at?: string | null
          updated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shifts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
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
      get_company_holidays: {
        Args: {
          company_id_param: string
          start_date?: string
          end_date?: string
        }
        Returns: {
          id: string
          date: string
          name: string
          is_public: boolean
          created_by: string
          created_at: string
        }[]
      }
      get_employee_cumulative_overtime: {
        Args: {
          company_id_param: string
          employee_id_param?: string
          start_date?: string
          end_date?: string
        }
        Returns: {
          employee_id: string
          employee_name: string
          department: string
          total_hours: number
          request_count: number
        }[]
      }
      get_holiday_overtime_statistics: {
        Args: {
          company_id_param: string
          start_date?: string
          end_date?: string
        }
        Returns: {
          holiday_date: string
          holiday_name: string
          total_hours: number
          employee_count: number
          avg_hours_per_employee: number
        }[]
      }
      get_monthly_department_totals: {
        Args: {
          company_id_param: string
          year_param?: number
          month_param?: number
        }
        Returns: {
          department: string
          total_hours: number
          employee_count: number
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
      get_profile_by_id: {
        Args: { user_id: string }
        Returns: {
          id: string
          email: string
          role: string
        }[]
      }
      get_shift_distribution: {
        Args: {
          company_id_param: string
          start_date?: string
          end_date?: string
        }
        Returns: {
          shift: string
          total_hours: number
          request_count: number
        }[]
      }
      get_user_company_id: {
        Args: { user_id: string } | Record<PropertyKey, never>
        Returns: string
      }
      get_user_department: {
        Args: { user_id: string } | Record<PropertyKey, never>
        Returns: string[]
      }
      get_user_role: {
        Args: { user_id: string } | Record<PropertyKey, never>
        Returns: string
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

type DefaultSchema = Database[Extract<keyof Database, "ShiftSage">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

export interface NotificationConfiguration {
  id: string
  company_id: string
  threshold_hours: number
  is_active: boolean
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string | null
}

export interface NotificationRecipient {
  id: string
  configuration_id: string
  recipient_type: 'role' | 'user'
  recipient_id: string
  created_at: string
  updated_at: string
}
