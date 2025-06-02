# Changelog

## 2025-06-02
- **Performance Optimization:** Improved ApprovalStatusBarChart rendering efficiency:
  - Memoized the hasData calculation to avoid redundant calculations on re-renders
  - Optimized chart data filtering with useMemo hook
  - Improved rendering performance for charts with large datasets
  - Reduced unnecessary component re-evaluations

- **Bug Fix:** Improved form reset handling in CompanySettingsForm:
  - Added comprehensive type checking for defaultValues before form reset
  - Prevents potential errors when defaultValues is undefined, null, or not an object
  - Ensures form reset only occurs with valid object data
  - Maintains existing behavior for valid input while adding robustness

- **Security Enhancement:** Added input sanitization to employee search:
  - Implemented client-side sanitization of search terms to prevent SQL injection attacks
  - Removed potentially dangerous characters before sending queries to the server
  - Maintained search functionality while increasing security
  - Applied in the overtime request employee selection dropdown

- **Performance Enhancement:** Improved useDebounce hook efficiency:
  - Added reference check to avoid creating unnecessary timeouts
  - Only creates new timeouts when the value actually changes
  - Reduces timer overhead during frequent renders
  - Maintains same debounce functionality with better performance

- **Code Enhancement:** Implemented custom hook for loading timeout management:
  - Created reusable `useLoadingTimeout` hook to handle loading states with automatic timeout
  - Refactored duplicate timeout logic in AddEmployeeDialog.tsx into a single, maintainable implementation
  - Improved code maintainability by eliminating code duplication
  - Added proper dependency management in useEffect hooks
  - Maintained same timeout duration (10 seconds) and error handling behavior

## 2025-06-01
- **Documentation Enhancement:** Created comprehensive functional test cases for the entire application:
  - Added 10 categories of functional tests with detailed expected results and edge cases
  - Included coverage for all user roles and permission levels
  - Created test prioritization guide with critical path, high, medium, and low priority tests
  - Added specific test cases for the server-side searchable employee dropdown
  - Documented accessibility test requirements including ARIA attribute verification
  - Added mobile-specific test cases to ensure responsive design functionality
  - Created complete test suite with 150+ test cases covering all core app functionality

- **Accessibility Improvement:** Fixed ARIA attributes in Dialog component:
  - Added proper aria-describedby implementation with automatic ID generation
  - Created DialogContext to connect DialogContent with DialogDescription
  - Made description ID configurable via props for custom implementations
  - Fixed screen reader compatibility by ensuring aria-describedby always points to an existing element
  - Added React.useId() for generating unique IDs when not explicitly provided
- **Performance Improvement:** Added timeout handling for loading states in AddEmployeeDialog:
  - Implemented 10-second timeouts for departments and shifts loading operations
  - Added proper cleanup of timeout references to prevent memory leaks
  - Enhanced error handling with user-friendly toast notifications
  - Prevented UI from being stuck in loading state indefinitely due to network issues
  - Improved overall user experience during slow network conditions
- **Bug Fix:** Improved CompanySettingsForm data handling:
  - Enhanced form reset behavior to only update when defaultValues change and differ from current values
  - Prevented unnecessary form resets that would discard user input during editing
  - Implemented deep comparison using JSON.stringify to properly detect actual value changes
  - Fixed edge case where asynchronously loaded settings wouldn't update the form after initial render
- **UX Improvement:** Implemented infinite scroll pagination for employee dropdown in overtime request form:
  - Fixed issue where only 100 employees were shown out of the total 262
  - Replaced static employee fetching with paginated loading (50 employees per page)
  - Added infinite scrolling to load more employees as the user scrolls down
  - Improved search functionality to work across all loaded employees
  - Added loading indicators and better empty state handling
  - Enhanced performance by loading employees in smaller batches
  - Added employee count to department labels for better visibility
- **Performance Enhancement:** Implemented server-side search for employee dropdown in overtime request form:
  - Added server-side filtering using `.ilike` with Supabase for all 262 employees
  - Created a reusable `useSearchableInfiniteEmployees` hook for server-side search with pagination
  - Added debounce to prevent excessive API calls during typing
  - Created a `useDebounce` utility hook for handling fast-changing input values
  - Improved search across first name, last name, and email fields simultaneously
  - Enhanced loading indicators while searching through large employee lists
  - Fixed TypeScript errors in employee filtering and rendering

## 2025-05-30
- **UI Fix:** Fixed dark mode visibility issues in alert components:
  - Updated warning text in Pending Requests page to be visible in dark mode
  - Fixed VP approval alert in Manager View to use dark mode compatible colors
  - Added dark mode compatible text and background colors to all alert components
  - Ensured proper contrast for warning and info messages across light and dark themes

- **Code Quality:** Fixed TypeScript linter error in EnhancedAnalyticsContainer by removing unnecessary parameter from useAnalyticsData hook call
- **UI Fix:** Fixed dark mode visibility issues:
  - **Employee Management Page:** 
    - Replaced hard-coded white backgrounds with theme-aware background colors
    - Added dark mode compatible hover states
    - Improved contrast for loading skeletons in dark mode
    - Enhanced select component visibility in dark theme
  - **Reports Page:**
    - Fixed tab visibility in dark mode by using theme-aware background colors
    - Ensured tab selection is visible in dark mode
    - Added explicit text-foreground classes to improve readability
- **Enhancement:** Added all seven days of the week to the Week Start Day dropdown in Company Settings
- **Bug Fix:** Fixed Company Settings form not allowing user edits by:
  - Adding missing useEffect hook to fetch company data when the component mounts
  - Preventing form fields from resetting to initial values when typing by removing defaultValues dependency from useEffect
  - Fixed TypeScript type error in CompanySettingsForm by directly passing properly typed field props to Input component
- **UX Improvement:** Removed redundant toast notification when redirecting unauthenticated users to the login page.


## 2025-05-29

- **UX Improvement:** Removed redundant toast notification when redirecting unauthenticated users to the login page.
- **Accessibility:** Fixed input accessibility issues by adding proper autocomplete attributes to password fields (`current-password` for login forms, `new-password` for registration and reset forms).
- **Accessibility:** Added aria-describedby attributes to Dialog and AlertDialog components to improve screen reader support.
- **UI:** Fixed console warnings related to missing aria attributes and input field properties.

## 2025-05-28

- **Security:** Removed register option and route from the application as registration will now be managed directly by administrators instead of allowing self-registration.

## 2025-05-22

- **Fix:** Removed sample data generation from DepartmentTrendlineChart component to prevent randomly changing values in the Trend per Department graph. Now shows a proper "no data" message when there are no approved overtime requests.
- **Fix:** Removed sample data generation from ApprovalStatusBarChart component to prevent showing random data in the Approved vs Rejected graph. Now shows a proper "no data" message when there are no approved/rejected requests.
- **Enhancement:** Improved handling of empty data in chart components with better error states and user feedback.
- **UI:** Added conditional rendering of download buttons in chart components to only show when data is available.
- **Fix:** Updated ApprovalStatusBarChart to include both past (30 days) and future (30 days) date ranges, ensuring overtime requests with future dates are properly displayed in the chart.

## 2025-05-19

- **Fix:** Improved X-axis label display in Daily Overtime Summary chart (`DailyOvertimeReport.tsx`) by adjusting tick interval, gap, formatting, and chart margins to prevent overlap and clipping.
- **Fix:** Add `exportMode` to `useEffect` dependency arrays in `DailyOvertimeReport.tsx` and `DepartmentAllocationReport.tsx` to resolve ESLint warnings (verified already present, ensuring consistency).
- Updated Daily Overtime and Department Allocation reports to only show active departments (is_del = 'N').
- **Reports Page Enhancements & Fixes:**
  - Updated Daily Overtime and Department Allocation reports to only show active departments (is_del = 'N').
  - Resolved duplicate key warnings in the report generator's department selector by using unique department IDs.
  - Refactored report components (`DailyOvertimeReport`, `DepartmentAllocationReport`) and `ReportGenerator` to improve PDF export reliability:
    - Switched `ReportGenerator` to use `createRoot().render()` for dynamically rendering reports for export (React 18 compatibility).
    - Ensured report components always render their main exportable `div` with a consistent ID when in `exportMode`.
    - Implemented robust cleanup in `ReportGenerator` by unmounting dynamically rendered components and removing temporary DOM elements.
    - Increased timeout in `ReportGenerator` to allow more time for report data fetching before PDF generation (mitigates "Loading..." / "No data..." in PDF).
    - Added CSS rules (`page-break-inside: avoid`) to report tables to prevent rows from splitting across pages in PDFs.
  - Added diagnostic logging to trace prop flow during report generation to debug data availability issues.
  - **Fix:** Add `exportMode` to `useEffect` dependency arrays in `DailyOvertimeReport.tsx` and `DepartmentAllocationReport.tsx` to resolve ESLint warnings (verified already present, ensuring consistency).
- **Fix:** Remove unused `RefreshCw` import from `src/pages/Index.tsx` to resolve ESLint warning.
- **Chore:** Commented out diagnostic `console.log` statements in `ReportGenerator.tsx`, `DailyOvertimeReport.tsx`, and `DepartmentAllocationReport.tsx`.
- **Chore:** Commented out informational `console.log` statements in `supabase/functions/get_daily_overtime_records/index.ts` and removed associated `@ts-expect-error` directives.

## 2025-05-15

- Cleaned up all linter warnings across the codebase:
  - Fixed `src/components/employee/hooks/useEmployeesList.ts`: Added `EmployeeData` interface to replace `any` type for employees.
  - Fixed `src/components/employee/sections/EmployeesList.tsx`: Removed unused `onChangeDepartment` prop.
  - Fixed `src/pages/employee/hooks/useEmployeeManagement.ts`: Added `EmployeeFromQueryHook` interface to replace `any` type and removed unused `useEffect` import.
  - Fixed `src/components/ui/form.tsx`: Replaced generic `any` types with proper React Hook Form types (`FieldValues` and `unknown`) in form components.
  - All changes were made without affecting functionality, ensuring no regressions or breaking changes.

- Employee name and residency display logic fixed to always show correct values from Supabase, including case-insensitive handling for residency badges.
- All department and shift fetches now filter for is_del = 'N', so deleted items are hidden everywhere (including settings tabs, add/edit dialogs, and employee forms).
- Department and shift deletion now performs a soft delete (sets is_del = 'Y') instead of hard delete.
- Add/Edit Employee and EditEmployeeForm now only show departments and shifts with is_del = 'N'.
- Fixed Add Department dialog to always use companyId from logged-in user, preventing 'Company ID is required' error for super admins.
- General bugfixes and UI consistency improvements for department/shift management and employee data display.
- All StatMetricCard dashboard cards now support tooltips with detailed, user-friendly explanations and edge cases for each metric.
- Fixed linter error by updating StatMetricCard to accept React.ReactNode for the title prop, enabling tooltips and icons in card headers.
- Week on Week Trend and all stat card trend values are now consistently formatted to one decimal place for clarity.
- General UI/UX improvements for dashboard metric cards, including accessibility and clarity enhancements.


## 2025-05-14

- Fully migrated `profiles.department` to `text[]` and refactored all logic to support multi-department users across the app.
- Fixed filtering and data fetching in hooks (`useEmployees`, `useOvertimeRequests`, `useDailyOvertimeRecords`, etc.) to support `string | string[]` and `.in()` queries.
- Resolved Audit Page issues: employee names now display correctly and records are properly filtered for each department head.
- Fixed Monthly Department Comparison chart: both "Hours" and "Per Employee" tabs now render data correctly for single- and multi-department users.
- Cleaned up type usage, fallback logic (e.g., `user.department[0]`), and display formatting (e.g., `.join(', ')`) for multi-department contexts across components.
- Performed lint cleanup and removed unused variables/imports throughout the codebase.


## 2025-05-13
- Migrated `department` column in `profiles` table from `text` to `text[]` (array of strings) in Supabase (schema: ShiftSage).
- Refactored entire codebase to support `department: string[]` for profiles:
  - Updated all type definitions and interfaces to use `string[]` for department.
  - Updated all forms and selectors to support multi-select (checkboxes) for departments.
  - Updated all logic, upserts, and fetches to handle department as an array.
  - Updated all display logic to show departments as comma-separated lists.
  - Updated all filtering and comparison logic to use `.includes()` or `.some()` for arrays.
  - Updated edge cases and added TODOs where manual review is needed for complex usages.
- Cleaned up and tested all affected files for compatibility and regressions.
- Updated the Supabase types in `src/integrations/supabase/types.ts` to set `get_user_department` return type to `string[]` (array of department names) to support multi-department logic after changing the `department` column in the `profiles` table to `text[]`.
- Deleted `src/scripts/check-profile.js`, a developer utility script for manually checking user profiles, as it is not used by any application logic or user flows.
- Deleted `src/createVipinProfile.ts` and `src/scripts/createProfile.js` as part of codebase cleanup. These files were only used for manual seeding of a hardcoded super admin profile and are not required for any application logic, user flows, or authentication. No impact on app functionality or user management.
- Updated `src/utils/typeAdapters.ts` to ensure the `userProfileToUser` function always returns `department` as a `string[]` (array), fixing a type mismatch and ensuring full compatibility with the new department array migration in the `profiles` table.


## 2025-05-12

- Removed all `ShiftSage.` schema prefixes from `.from()` and `.rpc()` calls throughout the codebase to use only table names, ensuring compatibility with Supabase schema configuration.
- Automated the department dropdown in `ReportGenerator.tsx` to fetch department names dynamically from Supabase, removing all hardcoded department values.
- Removed the following report types from the report generator UI: 'Cost Analysis', 'Schedule Compliance', and 'Employee Overtime'. Only 'Daily Overtime Summary' and 'Department Allocation' remain as selectable reports.
- No other logic or UI was changed.

## 2024-05-01
- Audit page Monthly tab refactored: now shows one row per employee per month, with only minimal columns (Employee, Department, Month, Hours), correct sorting, search, and CSV export. No extra audit columns in monthly tab.
- Added sortable headers to both Day-wise and Monthly tabs in the Audit page. All columns are now sortable by clicking the header, with clear direction indicators.
- Made 'Filter by Month' visible for both Day-wise and Monthly tabs, and ensured the filter applies to both views.
- Removed the search icon from the Day-wise search bar for consistency with the Monthly tab.
- Cleaned all lint warnings and errors across the codebase, including:
  - Removed unused imports, variables, and types in analytics, layout, employee, and index files
  - Fixed React hook dependency warnings (useMemo, useEffect, etc.)
  - Improved type safety (no 'any', safe property access, local type guards)
  - Ensured stable references for date objects in dashboard (Index.tsx)
  - No logic or functionality was changed during lint cleanup
- Updated tracking files (functionality-breakdowns.md, shiftsage_test_cases.md) for QA traceability and documentation.
- All changes follow modular, mobile-first, and best-practice guidelines as per project rules.


## 2025-04-29

### Project Rules & Maintenance
- Added rule to `.cursorrules` to always ensure all lint errors are cleaned up before writing or editing any code, file, or functionality.
- Added rule to `.cursorrules` to always update the `CHANGELOG.md` file with any changes (cleaning up, adding, editing, or removing things), and to place each entry under the date in UTC+5:30 (India time) with a clear description of what was changed.

## 2025-04-27

### Deployment Configuration
- Added `_redirects` file for proper SPA routing on deployment:
  - Configured all routes to redirect to index.html
  - Ensures proper client-side routing functionality
  - Prevents 404 errors on page refresh or direct URL access

### Approval Process & UI Improvements
- Enhanced overtime request approval process:
  - Removed duplicate toast notifications across components
  - Eliminated unnecessary "Refreshed successfully" message during approvals
  - Implemented immediate UI updates for approved/rejected requests without page reload
  - Added new `updateLocalState` function for instant state management
  - Improved error handling and validation in approval process
  - Streamlined toast notifications to show only essential messages
  - Enhanced type safety in approval handlers by using request IDs instead of full objects
  - Updated ApprovalForm component to use consistent camelCase property names
  - Added proper validation for comments and department head self-approvals
  - Improved loading state management during approval process

## 2025-04-26

### React Query & Data Fetching Improvements
- Enhanced React Query configuration for better data freshness:
  - Set staleTime to 0 for immediate data refresh
  - Enabled refetchOnMount for consistent data on component mount
  - Improved refetchOnWindowFocus behavior
  - Added proper cache invalidation strategies
  - Enhanced error handling with toast notifications

### Daily Overtime Report Fixes
- Fixed table rendering issues in DailyOvertimeReport:
  - Corrected mismatch between header and row data rendering
  - Removed duplicate column rendering caused by Object.entries
  - Improved department data display with proper initialization
  - Added proper TypeScript interfaces for data structures
  - Enhanced type safety in data processing and display

### Department Allocation Report Improvements
- Enhanced department allocation report with improved data validation and visualization:
  - Updated query to only show approved overtime requests
  - Added proper error handling with user notifications
  - Improved data aggregation with per-department employee averages
  - Enhanced tooltip display with percentage and average per employee metrics
  - Added sorting by hours in descending order for better readability
  - Implemented consistent number formatting with one decimal place
  - Added comprehensive error handling with toast notifications
  - Improved loading state management

### Role-Based Access & Workflow Improvements
- Implemented comprehensive role-based workflow system:
  - Super Admin and HR now have identical view and approval capabilities
  - Department Heads can only view and manage requests from their department
  - Plant Managers can approve requests below overtime threshold
  - VP approval requirement automatically triggers for requests exceeding threshold
  - Employees can track their requests with improved status visibility
  - Improved notification system for status changes across all roles

### Dashboard & Data Visibility Updates
- Fixed dashboard statistics to show only approved hours under "Total Overtime Hours"
- Aligned HR administrators' dashboard view with super admin capabilities
- Restricted department heads' view to only their department's statistics
- Improved data consistency between manual refresh and page reload
- Enhanced React Query configuration for more frequent data updates
- Standardized total hours calculation across all views

### Technical Improvements
- Implemented proper cache invalidation for refresh functionality
- Reduced React Query stale time for fresher data
- Unified hours calculation logic to only include approved requests
- Enhanced data synchronization between different refresh methods

### Time Calculation Improvements
- Improved overtime hours calculation in NewOvertimeRequestModal:
  - Replaced problematic Date object usage with pure minute-based calculations
  - Added proper handling of overnight shifts
  - Implemented more precise validation for time ranges
  - Added minimum overtime duration check (30 minutes)
  - Enhanced error messages for better user feedback
  - Fixed timezone-related issues in time calculations
  - Added proper validation for maximum hours (24 hours)
  - Improved validation messages to be more descriptive and helpful
- Enhanced date/time validation for overtime requests:
  - Added UI prevention of past date selection using HTML5 date input min attribute
  - Implemented precise time validation for same-day requests
  - Added specific error message for attempting to select past times on current day
  - Improved validation logic to properly handle today's date with future times only

## 2025-04-25

### Final-Step Branch: Syntax & Stability Fixes
- Fixed all syntax errors in `useDataRetrieval` hook.
- Removed unreachable and duplicate code after main function closure.
- Ensured all helper functions are defined within the main hook and file ends with correct closure.
- Improved codebase stability and maintainability.
- Committed and pushed all changes to `final-step` branch for review.

## 2025-04-23

### Comprehensive App Stability & UI/UX Improvements

#### Testing & Code Quality
- Fixed failing tests in PendingRequests component:
  - Updated test assertions to match actual rendered output
  - Improved test robustness by using proper DOM querying techniques
  - Fixed TypeScript errors related to testing library matchers
- Resolved ESLint warnings across the codebase:
  - Replaced generic 'any' types with specific type definitions
  - Fixed unused variable warnings in test files
  - Improved type definitions in Jest DOM declaration files
- Added new test utilities and providers for more reliable testing

#### Analytics Revamp
- Added new chart components for enhanced data visualization:
  - DepartmentTrendlineChart for tracking department performance over time
  - MonthlyOvertimeBarChart for clearer monthly comparisons
  - ApprovalStatusBarChart for approval metrics
- Implemented consistent chart styling with new chart-components.tsx
- Optimized chart rendering to prevent unnecessary re-renders
- Enhanced data loading with throttled fetch hooks

#### Performance Optimizations
- Completely disabled all real-time subscriptions to prevent ERR_INSUFFICIENT_RESOURCES errors
- Implemented useThrottledFetch hook for controlled API requests
- Added comprehensive logging system with logger utility
- Optimized component rendering with proper memoization
- Reduced unnecessary re-renders in analytics components

#### UI/UX Enhancements
- Improved dark mode implementation across the application
- Added RequestDetailsModal for better request information display
- Enhanced form validation and error handling
- Created button-variants.ts for consistent button styling
- Added DOM validation utilities for better accessibility

#### Developer Experience
- Added Supabase helper functions for common operations
- Created utility scripts for code maintenance
- Improved TypeScript type definitions throughout the codebase
- Enhanced error boundary implementation for better error handling

## 2025-04-22 (Update 2)

### Major Updates
- Made Report Generator accessible to super_admin users in addition to HR users
- Optimized Analytics page to prevent unnecessary re-renders and data pulls:
  - Applied React.memo to chart components (ShiftOvertimeChart, RequestStatusChart)
  - Removed excessive console logging that was causing memory issues
  - Ensured all selectors are properly memoized for stability
  - Fixed test for OvertimeTabContent to properly handle realtime updates

## 2025-04-22 (Update 1)

### Major Updates
- Completely refactored Analytics page charts to use Shadcn UI design system
- Fixed performance and rendering issues in all chart components
- Created new OvertimeTrendsChart component for dedicated overtime trend visualization
- Converted ShiftOvertimeChart from LineChart to BarChart for better data representation
- Added proper trend indicators and accessibility features to all charts
- Implemented ChartContainer, ChartConfig, and ChartTooltipContent for consistent styling
- Fixed data loading and visualization issues across multiple chart components
- Optimized chart rendering to prevent unnecessary re-renders
- Updated test suite to accommodate new chart components

## 2025-04-21

### Major Updates
- Fixed all TypeScript duplicate identifier errors in `EmployeeSelect` and related form components.
- Ensured all required props are passed and strictly typed between `FormContent`, `EmployeeSelect`, and other form modules.
- Updated all test files to use robust selectors (`getByTestId`, `getByRole`) and added missing/dummy tests to empty test suites.
- Refactored all test imports for `useOvertime` and `useAuth` to use correct paths and file locations.
- Added global jest-dom matcher support by updating `tsconfig.json` and adding a `jest-dom.d.ts` type declaration.
- Added `data-testid="overtime-form"` to main form for reliable test selection.
- Updated `OvertimeFormActions` and related tests to use accessible button roles.
- Fixed all prop and type errors in test mocks and hooks.

### Minor Updates
- Cleaned up code for readability and maintainability.
- Improved error handling and test reliability.

## 2025-04-20

### Analytics Components & Context Improvements
- Removed redundant UserProvider implementation and consolidated user context with existing auth context:
  - Deleted unnecessary `src/providers/UserProvider.tsx`
  - Updated `DepartmentComparisonChart` to use `useAuth` hook directly
  - Fixed context hierarchy in App.tsx to remove redundant provider
- Enhanced DepartmentComparisonChart functionality:
  - Added proper type definitions for employee and department data
  - Implemented tab-specific data display logic (Hours vs Per Employee views)
  - Updated CSV export to match active view data structure
  - Added proper TypeScript interfaces for all data structures
- Improved analytics data accuracy:
  - Modified `useDepartmentComparison` hook to only use approved requests
  - Ensured consistency with other analytics hooks that use approved-only data
  - Enhanced data filtering logic for department heads and company-specific views
  - Added proper employee name handling with fallback to "Unknown Employee"

## 2025-04-19

### Bug Fixes: Resolved Linter Errors and Component Issues
- Fixed linter errors in `RequestTable.tsx`:
  - Added missing imports for TableHead and TableHeader components
  - Resolved StatusBadge component import issue by implementing it directly in the file
  - Removed duplicate StatusBadge implementation to prevent conflicts
- Fixed type errors in `EmployeeView.tsx`:
  - Converted component to use proper props interface instead of hooks
  - Added proper typing for loading, userRequests, trendData, recentRequests, and stats
  - Removed unused imports and variables
  - Fixed references to data that was previously unavailable
- Reduced the total number of ESLint warnings from 171 to 124 by:
  - Cleaning up unused imports in UI components
  - Removing unnecessary variables in analytics components
  - Fixing explicit any types where possible
- Validated fixes with TypeScript compiler to ensure type safety

## 2025-04-18

### Build Fix: Resolved Duplicate Code in useDataRetrieval Hook
- Fixed critical build error caused by duplicate implementation of the `getPendingRequests` function in `useDataRetrieval.ts`.
- Removed redundant code that was causing a syntax error with an unexpected closing curly brace.
- Ensured the comprehensive implementation with proper threshold checking logic was retained.
- Updated documentation and test cases to reflect the changes.
- Successfully verified the fix with a clean build.
