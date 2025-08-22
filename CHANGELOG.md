# CHANGELOG

## [2025-08-22] - COMPREHENSIVE UPDATES ✅
- **Audit Enhancement**: Added employee ID column with search functionality, reused existing DataTable component
- **Critical Bug Fixes**: Fixed ShiftAssignModal imports, resolved employee management shifts tab issues, restored schedule display
- **Button Styling Unification**: Updated all Settings, Management, Auth, Reports, Admin, and Dashboard buttons to secondary style, preserving "New overtime" as primary
- **System Consistency**: Established unified button hierarchy across entire application
- **Dead Code Cleanup**: Removed unused ShiftSelectionForOvertime component, updated documentation to reflect actual implementation
- **AI Tool Fixes**: Fixed hardcoded values in SearchEmployeeInput, corrected suspended status border color, added clarification comments for removed reason field
- **Production Code Cleanup**: Removed debug console.log from StatsCards, fixed date calculation bugs in DepartmentTrendlineChart for accurate analytics

## [2025-08-21] - CODEBASE CLEANUP ✅
- **Duplicate Function Removal**: Eliminated duplicate `addEmployee` function, centralized employee operations using `ShiftSage.add_employee_with_shift`

## [2025-08-20] - UI & ENHANCEMENTS ✅
- **Employee Management Layout**: Moved "New Employee" button to same row as tabs, added "Access Control" tab, renamed to "Management" with Employees and Shifts tabs
- **Settings Page Layout**: Merged Company and Shifts tabs into single "Organization" tab, optimized button sizes and spacing
- **Add Employee Modal**: Complete UI overhaul with optional email, employee ID field, integrated shift assignment, overtime hours policy field
- **UX Improvements**: Removed redundant validation alerts, mandatory fields, instant modal close

## [2025-08-19] - CRITICAL FIXES ✅
- **Time Validation**: Fixed overtime validation for `in_working_hours=false` shifts, added missing dependencies
- **Break Deduction**: Fixed break deduction logic for dropdown shifts, enhanced validation triggers
- **Holiday Overtime**: Implemented holiday detection with special overtime handling

## [2025-08-18] - CODE CLEANUP ✅
- **Duplicate Function Removal**: Eliminated duplicate `calculateOvertimeHours` function, removed broken functions
- **Dead Code Cleanup**: Removed unused functions: `checkAndUpdateVpApprovalStatus`, `determineApprover`, `getMockDashboardStats`
- **Critical Bug Fixes**: Fixed infinite re-render, shift selection reset, incorrect message display

## [2025-08-17] - SHIFT SELECTION FEATURE ✅
- **Enhanced Overtime Workflow**: Added shift selection interface for employees without assigned shifts, smart validation, automatic timing population

## [2025-08-14] - SECURITY & MONITORING ✅
- **Dev Server Binding**: Fixed Vite dev server binding to `127.0.0.1` to mitigate esbuild advisory exposure
- **Error Monitoring**: Added Sentry for client and Supabase Edge Functions for production error tracking

## [2025-08-12] - CRITICAL DATABASE FIXES ✅
- **Break Deduction**: Enhanced RPC response processing for break deduction
- **Shift Assignment**: Fixed PGRST202 error, restored shift_assignment_id_param
- **Overlap Bug**: Fixed false positive shift overlap detection

## [2025-08-10] - DATABASE SCHEMA UPDATE ✅
- **Schema Changes**: Added shift_assignment_id to overtime_requests table, implemented frontend break deduction logic, enhanced add_employee_overtime backend function