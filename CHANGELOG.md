# ShiftSage Changelog

## 2025-07-07
- Updated report export to match latest UI and format. Increased PDF export timeout for reliability.
- Replaced Daily Overview graph in Reports page Daily Overtime tab with Department Overtime Distribution graph from home page. Reused existing component for consistency and maintainability. (See src/components/dashboard/sections/DashboardReports.tsx)

## 2025-07-04
- Removed all sidebar collapse/close/toggle features. Sidebar is now always visible and cannot be closed or collapsed. Affected files: src/components/layout/Sidebar.tsx, src/contexts/SidebarContext.tsx, src/components/ui/sidebar.tsx.

## July 3, 2025
- Fixed: Pending Requests page now displays the correct employee_id from the employees table for each request, by mapping employee_id for only those employees present in the pending requests. Updated RequestTable to use this mapped value for display. (QA: See test cases for employee ID display in approval flows.)
- **MAJOR CHANGE**: Employee Management table now uses server-side pagination instead of virtual scrolling for consistency with other tables
- **CRITICAL PERFORMANCE FIX**: Optimized heavy data computations on home page that were blocking sidebar animation
- Fixed test failures in FT007-SessionPersistence by adding UserTable mock and correcting prop usage.
- Removed all self-service password reset functionality; only admin reset remains.
- Removed all add user functionality from User Management.

## July 2, 2025
- Fixed donut chart color mismatches and improved analytics chart consistency.
- Major UI/UX standardization for all tables; improved Employee Management UI.
- Fixed password reset edge function bugs and improved security.

## July 1, 2025
- Standardized all table components and rebuilt User Management system.
- Fixed critical bugs in user management and password reset flows.

## June 30, 2025
- Implemented admin password reset system (User Management only).
- Completed secure password recovery flow (now removed).

## June 27, 2025
- Synced database schema and fixed migration issues.
- Improved performance and fixed console violations.

## June 26, 2025
- Improved accessibility and dialog structure.
- Refactored code for safety and maintainability.