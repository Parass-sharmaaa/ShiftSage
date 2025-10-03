import { DayTimeDeduction } from './index';

// Define Employee interface if not imported from elsewhere
export interface Employee {
  id: string;
  name: string;
  department?: string;
  company_id?: string;
  employee_id?: string;
  position?: string;
  status?: string;
  is_duty_roster?: boolean; // ✅ NEW: Add duty roster field
}

export interface Shift {
  id: string;
  name: string;
  code: string | null;
  day_time_deduction: DayTimeDeduction[];
  is_active: boolean;
  is_del: boolean;
  valid_from?: string | null; // Added for ShiftAssignModal compatibility
  company_id?: string | null; // Added for company-specific operations
  in_working_hours: boolean; // Indicates whether this shift is part of regular working hours
}

export interface ShiftDetails {
  start_time: string;
  end_time: string;
  break_hrs: number;
  day: number | number[];
}

export interface ShiftValidationResult {
  isValid: boolean;
  error?: string;
  shiftDetails?: ShiftDetails;
}

export interface ShiftInfoTableData {
  name: string;
  day_time_deduction: DayTimeDeduction[];
}

export interface ShiftSelectionState {
  category: string;
  shiftId: string;
  shiftData: Shift | null;
}

export interface ShiftCategory {
  name: string;
  shifts: Shift[];
}

export interface DepartmentGroup {
  department: string;
  employees: Employee[];
}

export interface UpdateShiftParams {
  employee_id: string;
  shift_id: string;
  from_date: string;
  to_date: string;
  company_id: string;
}

export interface ShiftAssignmentResult {
  success: boolean;
  employee_id: string;
  employee_name?: string;
  error?: string;
}

export interface ShiftUpdateState {
  isModalOpen: boolean;
  isUpdating: boolean;
  isLoadingEmployees: boolean;
}

export interface DepartmentSelectionState {
  isFullySelected: boolean;
  isPartiallySelected: boolean;
  isSelected: boolean;
  employeeCount: number;
  selectedCount: number;
}

export interface ShiftFormState {
  selectedCategory: string;
  selectedShiftId: string;
  isLoading: boolean;
}

export interface ShiftDetailsDisplay {
  startTime: string;
  endTime: string;
  breakHours: string;
  validFrom: string;
  category: string;
  code: string | null;
}

export interface ShiftAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (shiftId: string) => Promise<void>;
  selectedEmployeeCount: number;
  isUpdating: boolean;
  selectedShift: Shift | null;
  onShiftSelect: (shift: Shift | null) => void;
}

export interface EmployeeSelectionListProps {
  departmentGroups: DepartmentGroup[];
  selectedEmployees: Set<string>;
  selectedDepartments: Set<string>;
  isLoading: boolean;
  onToggleEmployee: (employeeId: string) => void;
  onToggleDepartment: (department: string) => void;
  isDepartmentFullySelected: (department: string) => boolean;
  isDepartmentPartiallySelected: (department: string) => boolean;
  expandedMap?: Record<string, boolean>;
  onToggleExpand?: (department: string) => void;
}

// Utility types
export type EmployeeId = string;
export type DepartmentName = string;
export type ShiftId = string;
export type CompanyId = string;

// State types
export type SelectionState = 'none' | 'partial' | 'full';
export type UpdateStatus = 'idle' | 'loading' | 'updating' | 'success' | 'error';

// Response types
export interface ShiftUpdateResponse {
  success: boolean;
  results: ShiftAssignmentResult[];
  totalCount: number;
  successCount: number;
  failureCount: number;
}

// Validation types
export interface ShiftFormValidation {
  isValid: boolean;
  errors: string[];
}

// Event handler types
export type EmployeeToggleHandler = (employeeId: string) => void;
export type DepartmentToggleHandler = (department: string) => void;
export type ShiftSelectHandler = (shift: Shift | null) => void;
export type ShiftUpdateHandler = (shiftId: string) => Promise<void>; 