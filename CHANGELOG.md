# Changelog

## 2025-06-02
- **Bug Fix:** Fixed race condition in useLoadingTimeout hook:
  - Added ref to track current loading state for async callbacks
  - Prevented stale closures in timeout callbacks
  - Ensured timeout handler always has access to latest state
  - Improved reliability of loading timeout error handling

- **Performance Optimization:** Enhanced ApprovalStatusBarChart data processing efficiency:
  - Combined chartData and hasData calculations into a single useMemo hook
  - Eliminated redundant array iterations by calculating both values in a single pass
  - Reduced computational overhead during re-renders
  - Improved performance for charts with large datasets

- **Security Improvement:** Enhanced employee search input sanitization:
  - Modified sanitization regex to allow hyphens and underscores in search terms
  - Improved user experience while maintaining protection against SQL injection
  - Balanced security with usability for common name formats (e.g., "Smith-Jones")
  - Preserved search functionality for complex or hyphenated names

- **Bug Fix:** Enhanced useDebounce hook cleanup:
  - Added persistent timeout reference to ensure proper cleanup
  - Improved memory management by clearing timeouts on unmount in all scenarios
  - Added robust cleanup regardless of value changes
  - Fixed potential memory leak in edge cases with rapid mount/unmount cycles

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
- Updated `src/utils/typeAdapters.ts` to ensure the `userProfileToUser` function always returns `department` as a `string[]`