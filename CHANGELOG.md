# ShiftSage Changelog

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