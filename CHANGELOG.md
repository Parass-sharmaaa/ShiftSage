# CHANGELOG

## [2025-08-12] - Holiday Overtime Feature & UI Improvements
## [2025-08-13] - Overtime Modal Break Deduction Notice
- UX: Added inline notice when daily overtime reaches 8h indicating break time will be deducted; submit remains enabled (unless overlap or invalid final hours)
- Logic: Replaced hidden confirmation flow with non-blocking check; backend RPC continues to apply deduction
- Files: `src/components/overtime/hooks/useOvertimeRequestForm.ts`, `src/components/overtime/NewOvertimeRequestModal.tsx`
- **HOLIDAY_OVERTIME**: Implemented automatic holiday detection for overtime requests
- **SHIFT_COLLISION_SKIP**: Skip shift overlap validation on public holidays
- **HOLIDAY_UI**: Added holiday indicators and messages in overtime form
- **HOLIDAY_UTILS**: Created utility functions for holiday checking and validation
- **COMPANY_ISOLATION**: Holiday data is company-specific for security
- **SHIFT_SETTINGS**: Removed existing shift names from add shift dialog for better UX
- **SHIFT_FILTER_UI**: Fixed shift filter dropdown text wrapping and layout issues
- **DROPDOWN_WIDTH**: Increased shift filter dropdown width from w-64 to w-80 for better readability
- **TEXT_LAYOUT**: Improved text layout with proper spacing and prevented premature line breaks
- **FORM_SIMPLIFICATION**: Simplified shift creation form by removing confusing existing name options

## [2025-08-12] - CRITICAL: RPC Response Handling & Break Deduction
- **BREAK_DEDUCTION**: Enhanced RPC response processing for break deduction
- **SHIFT_ASSIGNMENT**: Fixed PGRST202 error, restored shift_assignment_id_param
- **SHIFTS_REMOVAL**: Removed shifts section from Add Employee modal
- **UI_OPTIMIZATION**: Consolidated overtime creation modal into single card with visual dividers

## [2025-08-11] - CRITICAL: Shift Overlap Validation Fix
- **OVERLAP_BUG**: Fixed false positive shift overlap detection
- **UX_IMPROVEMENT**: Separated shift overlap error from Total Hours display

## [2025-08-10] - CRITICAL: Database Schema & Break Deduction
- **SCHEMA_UPDATE**: Added shift_assignment_id to overtime_requests table
- **BREAK_LOGIC**: Implemented frontend break deduction logic with confirmation modal
- **RPC_ENHANCEMENT**: Enhanced add_employee_overtime backend function

## [2025-08-09] - CRITICAL: Total Hours & Shift Overlap
- **TOTAL_HOURS**: Implemented bulletproof real-time total hours calculation
- **SHIFT_OVERLAP**: Added shift overlap validation for overtime requests
- **BREAK_DEDUCTION**: Removed client-side break deduction logic

## [2025-08-08] - CRITICAL: Shift Management Updates
- **SHIFT_DETAILS**: Updated ShiftAssignModal to use day_time_deduction structure
- **EMPLOYEE_SHIFT**: Updated EmployeeShiftInfo to show OT date-based shift details
- **SEARCH_FIX**: Fixed SearchEmployeeInput dropdown visibility issues