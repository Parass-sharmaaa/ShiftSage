# CHANGELOG

## [2025-09-11]
- Extended overtime request date selection to allow up to 3 days in the past (previously limited to yesterday only)
- Updated HTML5 date input min attributes across all overtime forms to use getLast3DaysDate()
- Modified JavaScript validation logic to accept dates from 3 days ago to today
- Updated getFormattedDateISO function to enforce 3-day minimum date constraint
- Users can now create overtime requests for dates up to 3 days in the past
- Fixed date picker icon visibility issue in light theme on Mac by replacing native icon with custom SVG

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
