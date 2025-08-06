# ShiftSage Changelog

## 2025-08-06
- **UX IMPROVEMENT**: Added total break time display helper text in shift dialog form to provide immediate feedback about combined hours and minutes selection
- **UX IMPROVEMENT**: Moved break time condition text to eye icon tooltip next to break hours heading for cleaner UI
- **PERFORMANCE IMPROVEMENT**: Added caching mechanism to isPublicHoliday function to reduce redundant database queries when multiple overtime requests are processed for the same date
- **ACCESSIBILITY IMPROVEMENT**: Added aria-label attributes to ToggleDays component buttons to improve screen reader support

## 2025-08-06
- **BUILD FIXES**: Recreated missing ToggleDays component and dateTimeHelpers utility to resolve build failures
- **TEST FIXES**: Fixed ToggleDays component test failures by updating bg-background to bg-white for unselected days
- **LINT CLEANUP**: Fixed React Hook dependency warning in useOvertimeRequestForm by adding companyId to dependency array
- **CODE CLEANUP**: Removed unused imports and variables across multiple files
- **VALIDATION UPDATE**: Simplified useShiftValidation to remove unused parameters and improve maintainability
- **CODEBASE CLEANUP**: Removed all references to old predefined shifts (day1, day2, day3) and updated system to use flexible shift configuration from database

## 2025-08-05
- **DOCUMENTATION RESTRUCTURING**: Streamlined all markdown files for better maintainability and reduced total documentation from ~1500 lines to ~600 lines while preserving all essential information
- **DARK MODE FIXES**: Fixed visibility issues in shift dialog form and improved border styling
- **UI IMPROVEMENT**: Optimized time input field widths in shift dialog form
- **UI IMPROVEMENT**: Fixed edit shift modal width issue and added applicable days column to shift management table
- **UI/UX IMPROVEMENT**: Complete redesign of shift modal for better user experience
- **UX IMPROVEMENT**: Enhanced shift name field with category-based dropdown
- **CRITICAL FIX**: Fixed cross-midnight shift creation issue with improved constraint logic
- **MAJOR UX IMPROVEMENT**: Replaced break hours number input with intuitive hours and minutes selector
- **MAJOR DATABASE UPDATE**: Implemented is_del column for shifts table with comprehensive functionality updates
- **CRITICAL FIXES**: Fixed shift management functionality issues
- **MAJOR FEATURE**: Enhanced Shift Management UI with new structure and logic
- **MAJOR FEATURE**: Added applicable_days functionality to shifts
- **MAJOR FEATURE**: Implemented immutable shift versioning system

## 2025-08-04
- **CRITICAL FIX**: Fixed department and shifts loading across multiple components
- **MAJOR FEATURE**: Enhanced existing shift management system and removed duplicate implementations
- **DATABASE SCHEMA UPDATE**: Updated shifts and employee_shifts tables to match new database structure

## 2025-07-30
- **CRITICAL FIX**: Implemented robust time comparison logic for cross-midnight overtime scenarios
- **MAJOR FEATURE**: Implemented working hours validation and enhanced shift-based overtime logic
- **MAJOR FEATURE**: Implemented shift-based overtime logic with database integration
- **MAJOR CHANGE**: Updated daily overtime limits logic

## 2025-07-07
- Updated report export to match latest UI and format. Increased PDF export timeout for reliability.

## 2025-07-04
- Removed all sidebar collapse/close/toggle features. Sidebar is now always visible.

## July 3, 2025
- Fixed: Pending Requests page now displays the correct employee_id from the employees table
- **MAJOR CHANGE**: Employee Management table now uses server-side pagination
- **CRITICAL PERFORMANCE FIX**: Optimized heavy data computations on home page
- Fixed test failures in FT007-SessionPersistence
- Removed all self-service password reset functionality; only admin reset remains
- Removed all add user functionality from User Management

## July 2, 2025
- Fixed donut chart color mismatches and improved analytics chart consistency
- Major UI/UX standardization for all tables; improved Employee Management UI
- Fixed password reset edge function bugs and improved security

## July 1, 2025
- Standardized all table components and rebuilt User Management system
- Fixed critical bugs in user management and password reset flows