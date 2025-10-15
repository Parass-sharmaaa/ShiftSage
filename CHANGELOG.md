# CHANGELOG

## [2025-10-15] - Year Filtering & Analytics Cleanup

### Added
- Year filtering on Audit page with "All Years", "Current Year", and year-specific options (defaults to Current Year)
- Created `src/constants/years.ts` utility for year filtering logic

### Fixed
- Multi-year data bug where month filter showed data across all years instead of current year only

### Removed
- Deleted redundant analytics files: `Analytics.tsx`, `EmployeeOvertimeAnalytics.tsx`, `EnhancedAnalyticsContainer.tsx`
- Removed analytics routes and navigation links from App.tsx and Sidebar.tsx

## [2025-10-15] - Audit Page Enhancement with Status Visibility

### Technical Details
- **Files Modified**: 
  - `src/hooks/useQueryHooks.ts`: Removed `.eq('status', OvertimeStatus.APPROVED)` filter from query
  - `src/pages/Audit.tsx`: Added status column, status filter dropdown, and updated type definitions
- **Impact**: ~36 lines changed across 2 files with zero new files created
- **Efficiency**: 100% component reuse with no new dependencies

## [2025-10-07] - Shift Selection Constraint for Non-Residence Employees

### Enhanced
- **Overtime Shift Selection**: Added residency type constraint to shift filtering for non-duty roster employees
  - Residence employees: Can only select shifts with `in_working_hours = FALSE` (existing behavior)
  - Non-Residence employees: Can select any shift regardless of `in_working_hours` flag (new behavior)
  - Updated `NewOvertimeRequestModal.tsx` to use normalized residency check from `residencyUtils.ts`
  - Added `selectedEmployee` to the `filteredShifts` useMemo dependency array for proper reactivity

- **Groups Tab Search Enhancement**: Added employee ID search capability to match Employees tab
  - Added hidden searchable `employee_id` column to DutyRosterEmployeesList
  - Updated search placeholder to "Search by name, employee ID, department, or position..."
  - Employees can now be searched by their display employee ID (not UUID)

## [2025-09-30] - Holiday Override Logic Fix & Major Duty Roster System Implementation

### Fixed
- **Holiday Override Check**: Updated overtime request validation to check `off_day_shifted_to` field instead of `org_off_day` in holiday_override table
  - Modified `validateOTDateForDutyRoster` function in dutyRosterService.ts
  - Modified `fetchGroupScheduleForOT` function in dutyRosterService.ts
  - Now correctly identifies extended holidays when the selected date matches the shifted off day

### Added
- **Complete Duty Roster System**: 24x7 employee management with group assignments and holiday collision detection
- **Core Services**: DutyRosterService and HolidayOverrideService for roster generation and holiday handling
- **UI Components**: DutyRosterGroups, RosterCalendar, HolidayOverrideModal with tabbed interface
- **Database Schema**: Added emp_groups, group_off_days, holiday_override tables with proper relationships
- **Groups Tab**: Employee assignment interface with multi-select and bulk operations
- **Comprehensive Test Suite**: 100+ test cases covering all duty roster functionality and edge cases

### Fixed
- **Holiday Collision Detection**: Fixed date range errors, cross-month transitions, and triple validation system
- **Residency Normalization**: Standardized residency values across all components and database operations
- **TypeScript Issues**: Fixed type inference in EmployeeModal, DutyRosterGroups, and RosterCalendar components
- **Schema Sync**: Updated tableSchemas.ts to match actual database structure with correct nullable fields
- **Performance Optimization**: Reduced OT modal load time from 3-4 seconds to 0.5-1 second (75-85% improvement)
- **Build Process**: Resolved all lint errors and ensured successful compilation

### Enhanced
- **OT Validation**: Enhanced overtime validation with duty roster constraints and holiday collision resolution
- **Employee Management**: Added duty roster group assignment with residency validation and bulk operations
- **Calendar Integration**: Interactive calendar with holiday display, shift assignment, and off-day management
- **Data Integrity**: Implemented comprehensive validation, error handling, and audit trail maintenance
- **UI Consistency**: Updated Groups tab to match Shifts tab design pattern with consistent multi-select functionality

## [2025-09-29]
- Implemented Duty Roster Management System foundation for 24x7 employees
- Added duty roster enums (DutyRosterResidencyType, DutyRosterShiftPattern, DutyRosterDateStatus) to types/enums.ts
- Created duty roster types (DutyRosterGroup, GroupOffDays, HolidayOverride, DutyRosterAssignment) in types/index.ts
- Added duty roster utility functions in utils/dutyRosterUtils.ts for roster calculations and validation
- Created DutyRosterService for group management, roster generation, and employee assignments
- Created HolidayOverrideService for holiday collision detection and resolution
- Added duty roster management hooks (useDutyRosterManagement, useEmployeeDutyRoster, useGroupSchedule, useHolidayOverrides)
- Updated EmployeeModal to include duty roster group assignment with toggle and group selection
- Enhanced tableSchemas.ts with new tables: emp_groups, group_off_days, holiday_override
- Added comprehensive input validation and edge case handling to utility functions
- Fixed type safety issues in service methods and hook integrations
- Tested connectivity and edge cases for Phase 2 foundation
- **Phase 3 Complete**: Created comprehensive UI components for duty roster management
- Created DutyRosterGroups component for group CRUD operations with residency type management
- Created RosterCalendar component for monthly roster visualization with working/off day display
- Created HolidayOverrideModal component for holiday collision detection and resolution
- Created main DutyRosterManagement component with tabbed interface integrating all features
- Added component index file for centralized exports following existing patterns
- All components follow existing UI patterns, use Shadcn components, and maintain consistent design
- **Fixed**: EmployeeModal.tsx TypeScript type inference issue in edit mode change detection
- **Fixed**: DutyRosterGroups.tsx updateGroup function call parameters to match hook interface
- **Fixed**: RosterCalendar.tsx missing AlertTriangle import from lucide-react
- **Verified**: All lint errors resolved, build process completes successfully, end-to-end connectivity confirmed
- **Updated**: tableSchemas.ts synchronized with actual database structure
  - Fixed employees table: shift column type (uuid), nullable fields (last_name, email, company_id), added duty roster fields (group_id, is_duty_roster)
  - Fixed employee_shifts table: added missing columns (assigned_span, company_id), corrected nullable status
  - Fixed notifications table: added missing metadata column
  - Fixed overtime_requests table: added missing current_group_id column
  - Added missing shift_group table with complete schema definition
  - Corrected nullable status for all duty roster tables (emp_groups, group_off_days, holiday_override)

## [2025-09-11]
- Moved user management to Settings > Access Control, fixed department multi-select, enabled Edit User button
- Removed unused mock data files, fixed TypeScript issues in department settings
- Consolidated StatusBadge components and status color utilities across entire codebase
- Fixed dashboard filter inconsistencies, improved donut chart spacing and legend display
- Extended overtime request date selection to 3 days in the past, fixed date picker icon visibility
- Fixed duplicate TimeRange.ONE_YEAR condition in NewTrendlineChart.tsx (2 instances)
- Improved type safety in NewOvertimeRequestModal.tsx by removing type assertions
- Enhanced fetchActiveShiftsForCompany service to return properly typed Shift[] data
- Fixed type safety issues in employeeShiftService.ts by properly typing Supabase operations
- Improved type safety in ReportGenerator.tsx by replacing any types with OvertimeRequest[]
- Enhanced type safety in ManagerView.tsx by using proper type assertion instead of any
- Resolved 6 merge conflicts across 6 files for better code quality and type safety

## [2025-09-09]
- Fixed OT request validation for employees with assigned shifts
- Created residency and leaderboard utility functions for code reusability
- Implemented centralized API client with proper TypeScript types
- Added password and invite services for consistent API calls
- Created centralized API client with singleton pattern
- Added profile service for user management operations
- Refactored all edge function calls to use centralized pattern

## [2025-09-08]
- Fixed TypeScript errors in 13 files related to property access
- Standardized enum usage across entire codebase (OvertimeStatus, UserRole, TimeRange)
- Replaced all magic strings with proper enum references

## [2025-09-05]
- Fixed trend calculations to respect department filtering for role-based users
- Fixed overtime reasons chart colors and data display
- Implemented comprehensive enum system to replace magic strings
- Fixed dashboard performance issues and data loading delays
- Added prefetching for essential dashboard data
- Fixed Supabase pagination to bypass 1000 row limit
- Redesigned OvertimeReasonsLeaderboard with professional styling
- Fixed HR approval workflow and role-specific dashboard counts
- Fixed calendar month filtering for all dashboard components
- Consolidated analytics utilities to reduce redundant calculations

## [2025-09-01]
- Restored proper User[] type safety in employee components
- Fixed type conversion errors and improved error handling
- Upgraded to Supabase SDK functions.invoke() method
- Fixed magic link redirect URLs for production

## [2025-08-31]
- Fixed all failing tests to achieve 100% pass rate
- Fixed critical lint errors and improved type safety
- Removed console.log statements for production security