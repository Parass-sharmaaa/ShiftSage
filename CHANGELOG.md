# ShiftSage Changelog

## June 30, 2025 - Admin Password Reset System Implementation 🔐
- **NEW FEATURE**: Admin Password Reset - Admins can now reset passwords for company users directly from User Management
- **Admin Interface**: Added "Reset Password" button to user table actions for authorized admin roles
- **Security Dialog**: Secure password reset dialog with validation, confirmation, and clear warnings
- **Role-Based Access**: Only Super Admins, HR, Plant Managers, and App Owners can reset user passwords
- **Enhanced UX**: Password visibility toggle, real-time validation, and clear feedback messages
- **Error Handling**: Comprehensive error handling with specific messages for different failure scenarios
- **Audit Trail**: Complete logging of all password reset attempts for security monitoring
- **Service Layer**: Dedicated adminPasswordResetService using Supabase Edge Functions for secure operations
- **Edge Function**: Created admin-password-reset Edge Function with proper authentication and authorization
- **Permission Control**: Reset Password button only appears for users with appropriate admin privileges
- **Component Architecture**: Modular design with reusable components and proper state management
- **Security**: Server-side validation, role checking, and audit logging for all password reset operations

## June 30, 2025 - Password Recovery System Complete Implementation 🔐
- **Critical Fix**: Added missing `/forgot-password` and `/reset-password` routes to App.tsx routing configuration
- **Complete Password Reset Flow**: Fixed token extraction to use URL fragments (hash) instead of query parameters
- **Session Management**: Proper session handling with access_token and refresh_token from email links
- **Security Enhancement**: Users are automatically signed out after password reset and redirected to login
- **Better Error Handling**: Comprehensive error states with user-friendly messages and retry options
- **Improved UX**: Loading states, validation, and clear feedback throughout the reset process
- **Debug Information**: Enhanced logging and error tracking for production troubleshooting
- **URL Handling**: Fixed redirect URL generation to work correctly in both development and production
- **Type Safety**: Removed unused confirmPasswordReset method and cleaned up AuthContext
- **UX Improvement**: Added "Forgot your password?" link to Login component for better discoverability
- **Security**: Password recovery system uses Supabase's secure `resetPasswordForEmail` with token-based verification
- **Complete Flow**: Users can now request password reset via email, update password, and login with new credentials
- **Admin Access Preserved**: Existing impersonation functionality for App Owners and Super Admins remains unchanged

## January 27, 2025 - Database Schema Synchronization Fix 🗄️
- **Fixed table schema mismatches**: Updated `tableSchemas.ts` to match actual database definition for `overtime_requests` table
- **Added missing fields**: Added `created_by_id` field with correct UUID type and foreign key constraint to profiles table
- **Corrected field types**: Fixed `justification` field to be nullable (removed NOT NULL constraint) to match actual database schema
- **Updated SQL function**: Fixed parameter types in `supabase/migrations/20250126_001_add_employee_overtime_function.sql` to match actual database schema:
  - `start_time_param` and `end_time_param` changed from `time` to `text` types
  - `approver_id_param` kept as `text` type (matches database)
  - Removed `approved_at` field from INSERT statement (field doesn't exist in actual table)
  - All UUID parameters (`employee_id_param`, `created_by_id_param`) now correctly match database UUID types
- **Fixed function name conflict**: Added comprehensive function dropping logic to handle multiple function overloads before creating new version
- **Fixed hours parameter type**: Changed `hours_param` from `double precision` to `numeric` to match table schema exactly
- **Fixed ambiguous column reference**: Renamed `vp_approval_required` variable to `vp_approval_required_val` to avoid conflict with table column name
- **Fixed React.memo import error**: Added missing `memo` import to fix "Cannot read properties of undefined (reading 'memo')" error in EmployeeSearchSelect component tests
- **Performance optimization**: Improved IntersectionObserver efficiency in EmployeeSearchSelect by creating observer once and reusing it instead of recreating on each render

## January 27, 2025 - Performance & Console Violation Fixes 🚀
- **Console Violation Fix**: Disabled performance monitoring console warnings in `performance.ts` to prevent console flooding
- **Toast Performance**: Optimized toast system by reducing `TOAST_REMOVE_DELAY` from 16+ minutes to 5 seconds for better UX
- **Timeout Management**: Replaced regular `setTimeout` with `requestIdleCallback` when available to reduce performance violations
- **Debounce Optimization**: Enhanced `useDebounce` hook to prevent unnecessary timeout creation and improve cleanup
- **Batching Efficiency**: Reduced toast batch checking interval from 1 second to 2 seconds for better performance
- **Memory Management**: Added proper cleanup handlers and silent monitoring to prevent console spam
- **Performance Monitoring**: Maintained performance tracking functionality while eliminating console warning flood
- **Overtime Context Optimization**: Replaced `setTimeout` in `useOvertimeBase` with `requestIdleCallback` for better initial data loading
- **Auth Actions Performance**: Optimized user impersonation with `requestIdleCallback` instead of `setTimeout`
- **Employee Dialog Enhancement**: Improved loading timeout mechanism with `requestIdleCallback` for better UX
- **Throttled Fetch Optimization**: Enhanced `useThrottledFetch` hook to use `requestIdleCallback` for API call timing

## June 26, 2025 - Accessibility & Dialog Improvements 🎯
- **Accessibility Enhancement**: Fixed missing DialogDescription components in HolidaySettings and ShiftSettings dialogs for improved screen reader support
- **Dialog Structure**: Added proper DialogHeader and DialogDescription to ShiftSettings dialog to meet accessibility standards
- **User Experience**: Enhanced dialog accessibility with descriptive content for assistive technologies
- **IntersectionObserver Optimization**: Fixed forced reflows in EmployeeSearchSelect by reusing observer instances instead of recreating them
- **Debounce Hook Performance**: Optimized useDebounce to reduce setTimeout overhead with memoized callbacks and improved cleanup
- **DataTable Pagination**: Memoized pagination calculations to prevent excessive DOM recalculations and forced reflows
- **Toast Timeout Batching**: Replaced individual setTimeout calls with a single batched timeout manager to reduce setTimeout handler violations
- **DOM Measurement Reduction**: Added rootMargin and threshold optimizations to IntersectionObserver to reduce layout thrashing
- **Memory Leak Prevention**: Added proper cleanup for all observers and timeouts to prevent performance degradation over time

## June 26, 2025 - Code Refactoring & Safety Improvements 🛠️
- **Created Date Utility**: Added `getYesterdayDate()` utility function to centralize date calculation logic
- **Null Safety**: Added `hasStatusOf()` helper function to safely check request status regardless of null/undefined values
- **Consistent Property Access**: Updated status checking across components with improved null safety
- **Reduced Code Duplication**: Eliminated duplicated code patterns for date calculations and status checks
- **Improved Maintainability**: Consolidated common patterns into reusable utility functions
- **Optimized Date Calculations**: Refactored to calculate yesterday's date once and reuse throughout functions
- **Extended Implementation**: Applied consistent status checking pattern to all overtime filtering logic
- **Major Component Refactoring**: Reduced NewOvertimeRequestModal.tsx file size by 75% through:
  - Extracted form logic to a custom hook `useOvertimeRequestForm`
  - Created reusable EmployeeSearchSelect component
  - Created generic ConfirmationDialog component
- **Fixed linter error in NewOvertimeRequestModal.tsx by replacing Next.js-style JSX global styles with standard DOM style injection
- **Refactored NewOvertimeRequestModal.tsx to use extracted components and custom hooks for better maintainability
- **Updated FT020-OvertimeFormValidation.test.tsx to reflect the new rule allowing overtime requests for one day in the past
- **Fixed issue where Super Admin auto-approved overtime requests were not storing approver details (approver_id, approver_name, approver_comment)
- **Fixed duplicate "Overtime request submitted successfully" toast notifications
- **Performance Improvement**: Memoized ConfirmationDialog component with custom comparison to prevent unnecessary re-renders
- **Security Enhancement**: Strengthened date validation in useOvertimeRequestForm to prevent potential security vulnerabilities
- **Performance Optimization**: Memoized employee list items in EmployeeSearchSelect to improve rendering performance for large lists
- **Security Enhancement**: Added XSS protection in ConfirmationDialog by sanitizing user-provided content before rendering
- **Bug Fix**: Improved timezone handling in getYesterdayDate() to ensure consistent date calculations across timezones

## June 25, 2025 - Super Admin Dashboard & Overtime Request Fixes 🛠️
- **Super Admin Filtering**: Updated pending approval filtering logic for Super Admin to show:
  - Requests with status 'pending' or 'pending_vp_approval' from Plant Managers
  - Requests with status 'pending' or 'pending_vp_approval' from Department Heads with vp_approval_required=true
- **Dashboard Consistency**: Aligned dashboard pending request counts with the same filtering logic
- **Code Clarity**: Added detailed comments to explain the filtering conditions

## June 25, 2025 - Overtime Previous Day Request & UI Fixes 🛠️
- **Date Validation**: Fixed validation logic to properly accept overtime requests for the previous day
- **Form UI**: Updated date inputs to allow selecting yesterday's date consistently across all forms
- **Consistency**: Fixed conflict between UI allowing previous day selection but validation blocking submission
- **Testing**: Updated validation error messages in test cases to match new validation logic
- **UI Enhancement**: Fixed duplicate toast notifications when submitting overtime requests

## June 25, 2025 - Table Alignment & UI Consistency Improvements 🧹
- **Table Alignment**: Standardized center alignment for all table headers and cell content across the application
- **UI Consistency**: Applied consistent styling to all data tables (home page, audit page, profile page)
- **Pagination Enhancement**: Fixed pagination layout with proper left-right alignment of content and controls
- **Visual Harmony**: Ensured consistent badge and status indicator placement with centered content
- **Component Reusability**: Updated DataTable component to maintain consistent styling across all instances
- **Mobile Experience**: Improved readability on small screens with centered content
- **Navigation Fix**: Corrected alignment of "Showing entries" text and pagination controls to be on same line

## June 25, 2025 - Responsive Data Table Implementation 📊
- **Table Component Upgrade**: Replaced custom table with Shadcn/TanStack data table in Audit page
- **Overflow Fix**: Resolved critical horizontal overflow issue that was breaking the page layout
- **Enhanced Features**: Added column visibility toggle, improved sorting, and better pagination
- **Improved Search**: Enhanced search functionality with case-insensitive matching across employee names and departments
- **Visual Consistency**: Applied center alignment to all table headers and cell content for better readability
- **Advanced Pagination**: Added numbered page navigation with smart ellipsis for large datasets
- **Package Addition**: Added @tanstack/react-table dependency for robust table functionality
- **Mobile Optimization**: Ensured proper display and usability across all device sizes
- **UI Consistency**: Aligned with Shadcn design system for better visual coherence
- **Improved UX**: Connected search input directly to table column filtering for better performance

## June 24, 2025 - Responsive Table Implementation & Accessibility Improvements 📱
- **Responsive Layout**: Fixed table overflow issues on Audit page with horizontal scrolling container
- **Mobile Optimization**: Implemented column hiding for less important data on small screens
- **Text Handling**: Added text truncation with tooltips for long content to maintain readability
- **Adaptive UI**: Created responsive layout for filters and buttons that stack on mobile
- **Media Queries**: Added new `useMediaQuery` hook for responsive design across the application
- **Accessibility**: Ensured table remains accessible on all device sizes with proper ARIA attributes
- **Performance**: Optimized table rendering to prevent layout shifts during responsive adjustments

## June 23, 2025 - Advanced Performance, Security & Type Safety Improvements 🚀
- **Performance Enhancement**: Fixed sanitized search regex escaping in NewOvertimeRequestModal for proper memoization
- **Security Hardening**: Added 100-character size limits to logged values in NotFound component to prevent log flooding attacks
- **Data Validation**: Enhanced date validation to prevent future dates and handle edge cases more robustly
- **Type Safety**: Created centralized analytics type definitions in `/types/analytics.ts` to eliminate code duplication
- **Code Organization**: Replaced inline type definitions with shared interfaces for better maintainability
- **DoS Prevention**: Protected against potential denial-of-service attacks via malicious URL manipulation and log flooding

## June 23, 2025 - Code Quality & Security Improvements 🛡️
- **Floating Point Helper**: Created `isFloatEqual` function for consistent precision in overtime calculations
- **Security Enhancement**: Added data sanitization in NotFound component to prevent log injection attacks
- **Performance Optimization**: Enhanced `filteredEmployees` with proper dependencies and null checks
- **Date Validation**: Enhanced date validation to prevent invalid dates like "2023-02-31"
- **ID Generation**: Improved `generateEmployeeId` with randomization to prevent duplicates
- **Code Refactoring**: Extracted duplicate employee ID formatting logic into helper functions
- **Documentation**: Enhanced JSDoc comments for overtime calculation constants
- **Error Handling**: Added try-catch around logger calls to prevent component crashes

## June 19, 2025 - Backend Optimizations & Code Quality 🧹
- **ApprovalStatusBarChart**: Enhanced negative value debug logging for easier troubleshooting
- **DataTable**: Optimized search filtering to use AND logic for better performance
- **Security Fix**: Added type checking and sanitization for overtime validation queries
- **Precision Fix**: Improved floating point handling in break deduction logic
- **Code Flow**: Fixed string conversion order in CSV field escaping
- **Efficiency**: Refactored break deduction logic to reuse calculated values

## June 16, 2025 - Form Fixes & Test Suite Cleanup 🚀
- **New Employee Modal**: Fixed text inputs clearing immediately after typing
- **Company Settings**: Fixed form state management preventing re-initialization loops
- **Dropdown Loading**: Fixed infinite loading states in form dropdowns
- **Navigation**: Improved sidebar logo alignment with page headings
- **Test Suite**: Comprehensive cleanup and optimization with reusable helpers
- **Code Quality**: Fixed linter errors related to missing OvertimeRequest properties

## June 15, 2025 - Dashboard Visual Redesign 🎨
- **UI Overhaul**: Complete visual redesign to match top-tier SaaS products
- **Sidebar Enhancement**: Improved logo placement and smooth transitions
- **Interactive Elements**: Added framer-motion animations for premium feel
- **Metric Cards**: Redesigned with animations and improved visualization
- **Chart Interactivity**: Enhanced with tooltips and animated transitions
- **Responsive Design**: Improved mobile responsiveness across components

## June 14, 2025 - Analytics & Chart Improvements 📊
- **Chart Standardization**: Enhanced all analytics charts for visual consistency
- **Interactive Features**: Added hover effects, tooltips, and smooth transitions
- **Export Functionality**: Standardized CSV export across all charts
- **Loading States**: Improved with skeleton placeholders and better UX
- **Type Safety**: Added proper TypeScript interfaces for chart components
- **Performance**: Optimized chart rendering and reduced unnecessary re-renders

## June 26, 2025 - Database Function Migration & API Fix 🗄️
- **Database Function**: Created migration for `add_employee_overtime` function to fix 404 RPC call errors
- **Function Parameters**: Added comprehensive parameter support including auto-approval, custom reasons, and tracking fields
- **RLS Policies**: Added proper permissions and policies for function execution
- **API Integration**: Fixed mismatch between frontend RPC calls and database function signature
- **Error Handling**: Enhanced function with proper exception handling and return values

## 2023-06-28 (UTC+5:30)

- Fixed linter error in NewOvertimeRequestModal.tsx by replacing Next.js-style JSX global styles with standard DOM style injection
- Refactored NewOvertimeRequestModal.tsx to use extracted components and custom hooks for better maintainability
- Updated FT020-OvertimeFormValidation.test.tsx to reflect the new rule allowing overtime requests for one day in the past
- Fixed issue where Super Admin auto-approved overtime requests were not storing approver details (approver_id, approver_name, approver_comment)
- Fixed duplicate "Overtime request submitted successfully" toast notifications
- Fixed performance improvements in ConfirmationDialog and EmployeeSearchSelect components
- Fixed security issue in ConfirmationDialog by adding proper content sanitization
- Fixed timezone handling in getYesterdayDate utility function
- Fixed React hooks rule violation in EmployeeSearchSelect.tsx by extracting component from loop
- Fixed DataTable pagination issue causing infinite console logs
- Fixed accessibility warning by adding DialogDescription to NewOvertimeRequestModal.tsx
- Fixed DOM nesting validation error in DataTable pagination (validateDOMNesting: <li> cannot be nested inside <li>)
- Fixed HTML validation error in ConfirmationDialog (validateDOMNesting: <div> cannot appear inside <p>)