# CHANGELOG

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