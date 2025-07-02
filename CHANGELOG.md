# ShiftSage Changelog

## January 27, 2025 - Complete Donut Chart Color Reference Fix 🎨

### 🐛 MAJOR FIX - Resolved All Donut Chart Legend-Visual Mismatches
- **CRITICAL ISSUE IDENTIFIED**: All donut charts had color reference mismatches where legend items appeared but had no corresponding visual slices
- **Root Cause**: Chart data used `var(--color-${item.name})` but chart configs defined different CSS variable patterns
- **Comprehensive Solution**: Fixed color references across ALL affected donut charts

#### 🎯 Fixed Charts:
1. **ApprovalStatusDonutChart** (Approved vs Rejected %)
   - **Before**: Data used `var(--color-Approved)`, config used `hsl(var(--chart-2))`
   - **After**: Both use predefined colorMap with consistent `hsl(var(--chart-N))` references
   - **Impact**: "Rejected" requests with value 1 now properly display with red color

2. **OvertimeReasonDonutChart** 
   - **Before**: Data used `var(--color-${reason})`, config used `hsl(var(--chart-${index}))`
   - **After**: Both use index-based `hsl(var(--chart-${index}))` pattern
   - **Impact**: All overtime reasons now have visible colors matching legend

3. **RejectionReasonDonutChart**
   - **Before**: Data used `var(--color-${reason})`, config used `hsl(var(--chart-${index}))`
   - **After**: Both use index-based `hsl(var(--chart-${index}))` pattern
   - **Impact**: All rejection reasons now properly visualized

4. **DepartmentComparisonChart** (Overtime by Department)
   - **Already Fixed**: Both data and config use `hsl(var(--chart-${index}))` pattern
   - **Impact**: "Cold_end" with value 2 now visible instead of hidden

#### 🔧 Technical Implementation:
- **Synchronized Color References**: All charts now use consistent CSS variable patterns between data and config
- **Enhanced Small Value Visibility**: Added `minAngle={2}` to ensure minimum slice visibility
- **Removed Arbitrary Thresholds**: Changed filters from artificial limits to only exclude zero values
- **Consistent Color Mapping**: ApprovalStatus uses semantic colors (Green=Approved, Red=Rejected, Orange=Pending)

#### ✅ User Impact:
- **Visual Accuracy**: Legend items now perfectly match chart segments in ALL donut charts
- **Complete Data Representation**: Small values like "Cold_end" (2 hours) and "Rejected" (1 request) are now visible
- **Consistent Tooltips**: Hover tooltips match visual chart segments exactly across all charts
- **Better Analytics**: Users can see all data contributions, not just larger values
- **Enhanced Small Slice Visibility**: Increased `minAngle` from 2° to 5° ensuring small slices are clearly visible without zooming

## January 27, 2025 - Employee Management UI Enhancement & Toast Notification Fixes 🎨

### 🎯 Employee Management Header Redesign & ID Display Fix
- **Professional Header Layout**: Redesigned Employee Management page header with proper title and description instead of oversized floating button
- **Enhanced Button Design**: Replaced large, rounded "New Employee" button with modern, compact design positioned in top-right corner
- **Better Visual Hierarchy**: Added page title "Employee Management" with descriptive subtitle for clear context
- **Improved Spacing**: Proper margin/padding structure with `justify-between` layout for professional appearance
- **Button Optimization**: Reduced button size from `lg` to `sm`, changed from rounded-full to rounded-lg, smaller icon and better transitions
- **Fixed Employee ID Display**: Changed from showing database UUID (`employee.id.slice(0, 8)...`) to using proper `employee_id` field for consistency with home page table
- **Resolved Data Mapping Issue**: Fixed EmployeesContext and useInfiniteEmployees hook to properly include and map `employee_id` field from database to frontend

### 🔧 Fixed Department Loading Timeout Issues
- **Increased Timeout Duration**: Extended timeout from 10 seconds to 20 seconds to accommodate slower network connections
- **Improved Error Handling**: Enhanced timeout error messages with helpful descriptions about network issues
- **Better Loading State Management**: Fixed department loading logic to prevent unnecessary duplicate requests
- **Robust Error Recovery**: Added proper error cleanup when dialog closes to prevent stale timeout notifications
- **Enhanced User Feedback**: More descriptive timeout messages with actionable guidance for users
- **Simplified Timeout Logic**: Removed complex requestIdleCallback logic in favor of reliable setTimeout implementation

### 🎨 Technical Improvements
- **AddEmployeeDialog.tsx**: Enhanced department loading with better timeout handling and error messages
- **EmployeeSectionHeader.tsx**: Complete redesign with professional header layout and compact action button
- **Loading State Cleanup**: Proper cleanup of loading states when dialog closes to prevent unnecessary notifications
- **Error Message Enhancement**: More user-friendly error messages with network troubleshooting suggestions
- **Form State Management**: Better initialization and cleanup of form states and loading indicators

### 💡 User Experience Enhancements
- **Visual Consistency**: Header design now matches modern UI standards across the application
- **Reduced Visual Noise**: Eliminated overly prominent floating button that disrupted page layout
- **Better Context**: Clear page title and description help users understand the current section
- **Improved Accessibility**: Better button sizing and positioning for easier interaction
- **Professional Appearance**: Clean, modern design that fits with overall application aesthetic

## January 27, 2025 - Complete UI/UX Standardization Across All Tables ✨

### 🎯 Major UI/UX Improvements
- **Comprehensive Table Modernization**: Upgraded all three main tables (User Management, Employee Management, Audit) to use consistent modern styling with enhanced visual hierarchy
- **Department Column Text Wrapping**: Added `break-words whitespace-normal` classes to department column in UserTable to prevent text overflow and ensure proper content wrapping
- **Top Navigation Title**: Added "User Management" title to top navigation bar when on `/users` route instead of showing "ShiftSage"
- **Simplified Page Layout**: Standardized all pages to use `container mx-auto p-6` structure for consistent spacing and removed unnecessary card wrappers
- **Enhanced Dark Mode Support**: All tables now work seamlessly in both light and dark modes

### 🔄 Audit Page Complete Overhaul
- **Converted to DataTable Component**: Replaced tanstack/react-table implementation with our modern DataTable component for consistency
- **Enhanced Column Rendering**: Added modern badges for departments with proper color coding
- **Improved Search & Filtering**: Better search functionality with more intuitive placeholder text
- **Professional Loading States**: Added skeleton loading animations matching the overall design system
- **Better Error Handling**: Enhanced error display with proper styling and messaging
- **Streamlined Controls**: Cleaner filter controls with consistent button styling

### 💫 Employee Management Modernization
- **Enhanced Avatar Design**: Gradient-based avatars with proper initials handling and ring borders
- **Professional Status Badges**: Color-coded status badges (green for active, yellow for on leave, red for terminated)
- **Improved Department Display**: Static department badges matching User Management design
- **Enhanced Action Menus**: Colored icons in dropdown menus with better hover states and accessibility
- **Better Loading Animations**: Professional skeleton loading with proper dark mode support
- **Responsive Column Layout**: Improved column widths and spacing for better content display
- **Enhanced Row Spacing**: Increased row height from 56px to 64px for better readability

### 🚫 Disabled Non-Critical Actions
- **User Management**: Temporarily disabled "Edit User", "Change Status", and "Department Change" functionality as they are not crucial for current operations
- **Employee Management**: Made department column non-interactive (display only) to match User Management approach

### 🎨 Consistent Design System
- **Unified Color Scheme**: All tables now use consistent badge colors and styling
- **Standardized Spacing**: Consistent padding, margins, and container structures across all pages
- **Enhanced Typography**: Improved font weights, sizes, and hierarchy throughout all tables
- **Professional Shadows**: Subtle card shadows and borders for better visual depth
- **Better Accessibility**: Improved focus states, ARIA labels, and keyboard navigation

### 🔧 Technical Improvements
- **Code Consistency**: Standardized component structure and styling approaches across all table implementations
- **Performance Optimization**: Maintained virtualized list for Employee Management while adding modern styling
- **Type Safety**: Enhanced TypeScript typing for all table components
- **Clean Imports**: Removed unused dependencies and optimized import statements

### 📝 Updated Components
- **Audit.tsx**: Complete rewrite using DataTable component
- **EmployeeTable.tsx**: Enhanced styling while maintaining virtualized performance
- **EmployeesSection.tsx**: Removed card wrapper for consistent layout
- **EmployeeManagementPage.tsx**: Updated container structure
- **UserTable.tsx**: Disabled interactive elements as requested

### 🧹 Code Quality
- **Removed Dead Code**: Eliminated tanstack/react-table dependencies from Audit page
- **Consistent Formatting**: Applied uniform code style across all updated components
- **Enhanced Comments**: Better documentation for component purposes and styling decisions

All three tables now provide a cohesive, professional user experience with consistent styling, better accessibility, and improved usability while maintaining their core functionality and performance characteristics.

## January 26, 2025 - Password Reset System Complete Fix 🔧

## January 27, 2025 - User Management Interface Cleanup ✨

### 🎯 User Interface Improvements
- **Department Column Text Wrapping**: Added `break-words whitespace-normal` classes to department column in UserTable to prevent text overflow and ensure proper content wrapping
- **Top Navigation Title**: Added "User Management" title to top navigation bar when on `/users` route instead of showing "ShiftSage"
- **Simplified Page Layout**: Removed all header content, breadcrumbs, statistics cards, and card wrappers from User Management page to show only the data table as requested
- **Preserved Functionality**: Core user management operations (view profile, reset password) remain fully functional
- **Disabled Non-Critical Actions**: Temporarily disabled "Edit User", "Change Status", and "Department Change" functionality as they are not working properly and not crucial for current operations

### 🔧 Technical Changes
- **UserTable.tsx**: Enhanced department column rendering with text wrapping support and removed interactive DepartmentSelector
- **AppLayout.tsx**: Added `/users` route mapping to display "User Management" in top navbar
- **UserManagement.tsx**: Streamlined page structure to minimal layout with container and direct table rendering
- **UserTabs.tsx**: Removed department change handling and related props
- **Code Cleanup**: Removed unused imports (DepartmentSelector) and components while maintaining functional dialog operations
- **Menu Items**: Disabled "Edit User" and "Change Status" dropdown items with proper visual indicators (opacity, cursor, and muted styling)
- **Department Display**: Changed from interactive DepartmentSelector to static badge showing assigned department name

## July 2, 2025 - User Management UI/UX Enhancements 🎨

### 🎨 Complete User Management Interface Redesign
- **Enhanced Page Layout**: Added professional page header with breadcrumbs, title, and description for better navigation context
- **Statistics Dashboard**: Added real-time user statistics cards showing Active Users and Total Users counts in the header
- **Improved Visual Hierarchy**: Restructured layout with proper spacing, containers, and visual flow
- **Unified Card Design**: Consolidated fragmented cards into a single, cohesive main content card with clear sections
- **Better Page Structure**: Full-height layout with proper container spacing and responsive design

### 🔧 Component Architecture Improvements
- **Simplified Component Structure**: Removed unnecessary intermediate components (UsersSection, UsersSectionHeader, UsersList)
- **Direct Data Flow**: UserTabs now directly uses UserTable and AddUserDialog for cleaner data flow
- **Enhanced Loading States**: Added professional skeleton loading with proper spacing and visual feedback
- **Improved Empty States**: Better empty state design with clear call-to-action and user guidance
- **Cleaner Code Structure**: Reduced component complexity while maintaining all functionality

### ✨ Enhanced User Table Design
- **Premium Avatar Design**: Gradient avatars with better initials handling and ring borders for professional appearance
- **Enhanced Role Badges**: Role badges now include colored icons (Crown, Shield, Settings) with proper color coding for visual hierarchy
- **Improved Status Indicators**: Color-coded status badges with enhanced styling (green for active, gray for inactive, red for suspended)
- **Better Action Menus**: Enhanced dropdown menus with colored icons, better spacing, and improved hover states
- **Visual Consistency**: Consistent spacing, typography, and color schemes throughout the table

### 🎯 UX Improvements
- **Better Department Display**: Non-department heads show "All Departments" as a badge instead of plain text
- **Enhanced User Count Display**: Shows user count with proper grammar handling (1 user vs 2 users)
- **Improved Search Experience**: Better search placeholder and enhanced search functionality
- **Professional Icons**: Added contextual icons for different user roles and actions
- **Responsive Design**: Better mobile and tablet experience with proper spacing and touch targets

### 📋 Data Management Enhancements
- **Smart Role Handling**: Intelligent role-based department assignment logic
- **Better Data Validation**: Improved validation for user operations
- **Enhanced Error Handling**: Better error states and user feedback
- **Consistent Data Display**: Standardized data formatting across all table columns

### 🎨 Design System Improvements
- **Color Consistency**: Proper color coding for different user roles and statuses
- **Typography Hierarchy**: Better font weights, sizes, and spacing for improved readability
- **Interactive Elements**: Enhanced hover states, focus indicators, and button styles
- **Spacing System**: Consistent padding, margins, and gap sizes throughout the interface

## July 2, 2025 - Critical Password Reset Bug Fixes 🔐

### 🔧 Fixed Password Reset Edge Function Failures
- **CRITICAL FIX - Schema Targeting**: Updated Edge Function to query "ShiftSage".profiles instead of public.profiles - this was the root cause of "42703 undefined column" errors
- **Fixed schema configuration**: Added `db: { schema: 'ShiftSage' }` to both regular and admin Supabase clients to match main application configuration
- **FIXED Schema Permission Issue**: Resolved "42501 permission denied for schema ShiftSage" by using anon key for database queries (since RLS disabled) and service role only for password updates
- **Optimized client usage**: Regular client (anon key) handles profile queries, admin client (service role) handles password operations only
- **Resolved database access issue**: Edge Function now successfully queries the correct schema where company_id column actually exists
- **Fixed password length validation mismatch** - Edge Function now requires 8 characters to match UI validation
- **Enhanced security with company-scoped checks** - Users can only reset passwords for users in their own company (except super admins)
- **Resolved RLS (Row Level Security) access issues** - Using admin client for all database operations to bypass RLS restrictions
- **Fixed "42703 undefined column" and "Edge Function returned non-2xx status" errors** - Schema fix + admin client provides full database access
- **Added comprehensive error logging** - Detailed step-by-step logging for easier debugging of password reset failures
- **Improved environment variable validation** - Checks for required Supabase environment variables before processing
- **Enhanced error handling** - Better error messages and client-side debugging information
- **Added target user validation** - Verifies target user exists and belongs to the correct company before reset
- **Separated concerns**: Regular client for JWT validation, admin client for database operations

#### Technical Improvements:
- `supabase/functions/admin-password-reset/index.ts`: **Final fix** - Admin client for all DB operations, regular client only for token validation
- `src/services/adminPasswordResetService.ts`: Enhanced client-side error handling and validation
- **Database Access Solution**: Admin client bypasses RLS policies that were blocking profile queries
- **JWT Validation**: User authentication still validated through regular client for security
- **Database Security**: Added company-scoped user validation to prevent cross-company password resets
- **Logging**: Comprehensive audit trail with detailed error context and step-by-step operation logging
- **Validation**: Input validation on both client and server side with consistent password requirements

#### User Experience Enhancements:
- **Clear error messages**: Specific feedback for different failure scenarios
- **Better security**: Company isolation prevents unauthorized password resets
- **Consistent validation**: 8-character minimum password requirement across all interfaces
- **Audit trail**: Complete logging of all password reset attempts for security monitoring
- **Improved debugging**: Detailed console logs for troubleshooting any remaining issues

## July 1, 2025 - Complete Table Component Standardization & Code Normalization 🔧

### 🚀 Implemented Role-Based Department Assignment System
- **Replaced Position column with Role** in User Management table for better clarity
- **Added role-based department logic** - Only department heads can have specific departments assigned
- **Enhanced department display** - Non-department_head roles show "All Departments" instead of selectable dropdown
- **Updated UserTable.tsx** - Position column replaced with formatted Role badges (Department Head, Plant Manager, HR, Super Admin)
- **Enhanced EditUserForm.tsx** - Department field only shows for department heads, others see "All Departments" message
- **Updated AddUserDialog.tsx** - Department input conditionally shown based on selected role
- **Fixed database queries** - Updated DepartmentSelector to use correct `company_id` column name
- **Improved data consistency** - All user operations now respect role-based department assignment rules
- **Added role formatting** - User roles display as human-readable labels instead of snake_case values
- **Enhanced validation** - Only department heads can have their departments changed via saveDepartmentChange function
- **Updated data transformation** - useUserManagement now correctly handles department assignment based on user role

#### Technical Changes:
- `UserTable.tsx`: Position → Role column with Badge styling and conditional department display
- `useUserManagement.ts`: Role-based department assignment in data fetching, saving, and user creation
- `EditUserForm.tsx`: Conditional department field based on role selection with auto-clear functionality
- `AddUserDialog.tsx`: Role-based department field visibility with validation
- `DepartmentSelector.tsx`: Fixed database column reference from `companyId` to `company_id`

#### User Experience Improvements:
- **Visual clarity**: Roles displayed as formatted badges instead of raw text
- **Intuitive interface**: Department assignment only shown where applicable
- **Consistent behavior**: All forms and tables follow same role-based logic
- **Improved accessibility**: Clear indication of department access for different roles

### 🔧 Fixed Supabase Edge Function TypeScript Errors
- **Resolved TypeScript module resolution errors** in `admin-password-reset` Edge Function
- **Added proper Deno type declarations** for Edge Function runtime environment
- **Used @ts-ignore comments** for JSR imports (Deno-specific) to satisfy TypeScript
- **Maintained full functionality** of admin password reset while eliminating IDE errors
- **Fixed problematic reference types** that were causing build configuration conflicts
- **Verified build process** - All systems compile successfully
### Single DataTable Component Implementation
- **Table Component Unification**: Successfully standardized all table implementations to use a single, enhanced `DataTable` component
- **TypeScript Compatibility Fix**: Updated SystemUser interface to extend `Record<string, unknown>` for proper DataTable compatibility
- **Feature-Rich Enhancement**: Enhanced the core `DataTable` component with advanced features:
  - **Column Visibility Controls**: Toggle which columns to show/hide with dropdown menu
  - **Advanced Search**: Flexible search across all searchable columns with multi-term support
  - **Smart Pagination**: Numbered pagination with ellipsis for large datasets
  - **Sorting & Filtering**: Built-in sorting for all columns with visual indicators
  - **CSV Export**: Secure data export with sanitization and customizable headers
  - **Refresh Functionality**: Optional data refresh capability with loading states
  - **Responsive Design**: Mobile-first approach with proper overflow handling
  - **Custom Rendering**: Support for complex cell content including components and actions
  - **Loading States**: Built-in loading animations and empty state handling

### Code Complexity Reduction
- **UserTable Simplified**: Replaced complex TanStack React Table implementation in User Management with normalized DataTable
- **Consistent API**: All tables now use the same `DataTableColumn` interface and configuration pattern
- **Reduced Dependencies**: Eliminated need for multiple table libraries and patterns
- **Maintainability**: Single source of truth for all table functionality across the application
- **Line Count Reduction**: Significantly reduced code complexity by removing duplicate table implementations

### Enhanced User Experience
- **Visual Consistency**: All tables now have identical styling, behavior, and interaction patterns
- **Feature Parity**: Every table now has access to search, sort, filter, export, and column visibility features
- **Better Performance**: Optimized rendering and memoization for large datasets
- **Accessibility**: Improved keyboard navigation and screen reader support

### Architecture Benefits
- **Reusability**: Single DataTable component can handle any data type with proper column configuration
- **Extensibility**: Easy to add new features to all tables by enhancing the core DataTable component
- **Type Safety**: Full TypeScript support with proper generic types for data and columns
- **Testing**: Easier to test and maintain with centralized table logic

## July 1, 2025 - Advanced Table Component Standardization 🔧

### User Management Interface Upgrade
- **Table Component Replacement**: Replaced custom UserTable component with TanStack React Table implementation to match the Audit page pattern
- **Enhanced Functionality**: Added advanced search, sorting, pagination, and column visibility controls
- **CSV Export**: Integrated secure CSV export functionality for user data with proper data sanitization
- **Improved UX**: Added numbered pagination with smart ellipsis, search filtering across all fields, and responsive design
- **Feature Parity**: Preserved all existing functionality including department changes, status updates, and action menus
- **Visual Consistency**: Standardized table styling and behavior across all pages using the same table infrastructure
- **Performance Optimization**: Implemented efficient filtering and sorting using TanStack React Table's built-in mechanisms
- **Accessibility**: Enhanced keyboard navigation and screen reader support through proper table semantics

## July 1, 2025 - Critical User Management Bug Fixes 🐛

### Function Signature Compatibility Fixes
- **Fixed password reset functionality**: Resolved function signature mismatch between components and hooks
- **Enhanced error handling**: Added detailed logging and error reporting for password reset Edge Function failures
- **Status change debugging**: Added comprehensive logging to identify and resolve status change issues

### Password Reset System Improvements
- **Edge Function debugging**: Enhanced adminPasswordResetService with detailed error context and debugging
- **Toast message deduplication**: Removed duplicate success toasts to prevent message conflicts
- **Authentication flow**: Improved error handling for non-2xx status codes from Edge Functions

### Dialog System Fixes
- **Parameter alignment**: Fixed onResetPassword vs onResetPasswordInternal parameter mismatches
- **Type safety**: Ensured all function signatures match across component interfaces
- **EditUserForm rendering**: Addressed potential white page issues in edit user dialog

### Status Change System Enhancement
- **Database query improvements**: Added .select('*') to status change queries for better debugging
- **Error tracking**: Enhanced logging with userId and newStatus context for better troubleshooting
- **Success validation**: Added affected rows logging to confirm database operations

## July 1, 2025 - User Management Data Fetching Fix 🔧

### 🔧 Fixed "Failed to fetch users" Error in User Management
- **Fixed database column mismatch** - Updated query to use correct `company_id` column instead of `companyId`
- **Fixed auth context property inconsistency** - Added both `company_id` and `companyId` to user object for backward compatibility
- **Added missing addUser functionality** - Implemented complete user creation with Supabase Auth integration
- **Fixed TypeScript type mismatches** - Resolved property name conflicts between auth context and TypeScript interfaces
- **Enhanced user creation flow** - Creates user account in Supabase Auth then updates profile with additional details
- **Default password system** - New users get temporary password 'DefaultPassword123!' that admin should reset
- **Complete data flow working** - User Management page now fetches, displays, and manages users correctly
- **Error handling improved** - Better error logging and user feedback for all user operations

## July 1, 2025 - Complete User Management System Recreation 🔄

### MAJOR: Complete Rebuild of User Management System
- **RECREATED USER MANAGEMENT**: Completely deleted and recreated User Management page with full Employee Management structure and components
- **Identical Structure**: New User Management system replicates Employee Management page exactly - same table structure, buttons, padding, sizing, and UI layout
- **Key Difference**: Fetches data from `profiles` table (authenticated users) instead of `employees` table, with proper company_id constraints
- **Reset Password Integration**: Includes reset password functionality that was correctly removed from Employee Management

### New User Management Architecture
- **Main Components Created**:
  - `src/pages/UserManagement.tsx` - Main page replicating EmployeeManagementPage
  - `src/pages/user/hooks/useUserManagement.ts` - Hook for profiles table operations
  - `src/pages/user/components/UserTabs.tsx` - Tab navigation component
  - `src/pages/user/components/UserDialogs.tsx` - Dialog management system
  - `src/components/user/UsersSection.tsx` - Main users section container
  - `src/components/user/sections/UsersList.tsx` - Users list component
  - `src/components/user/sections/UsersSectionHeader.tsx` - Header with add user functionality
  - `src/components/user/UserTable.tsx` - Table with actions (reset password, edit, etc.)
  - `src/components/user/table/DepartmentSelector.tsx` - Department selection
  - `src/components/user/UserProfile.tsx` - User profile viewing (simplified, no overtime)
  - `src/components/user/EditUserForm.tsx` - User editing with roles and permissions
  - `src/components/user/ChangeDepartment.tsx` - Department change functionality
  - `src/components/user/ChangeStatus.tsx` - Status change (active/inactive/suspended)
  - `src/components/user/AddUserDialog.tsx` - Add new user with role selection
  - `src/components/user/AdminPasswordResetDialog.tsx` - Password reset with validation

### Technical Implementation Details
- **Database Integration**: Queries `profiles` table with company_id filtering for security
- **User Roles**: Supports department_head, plant_manager, hr, super_admin role management
- **Component Structure**: Mirrors Employee Management component hierarchy exactly
- **Same UI/UX**: Identical styling, padding, button placement, and user experience
- **Security**: Company-scoped data access, role-based permissions
- **Password Management**: Secure password reset with validation and confirmation

### Architectural Clarity
- **Employee Management** (`/employees`): For managing employee data (workers, OT tracking)
- **User Management** (`/users`): For managing portal user accounts (login credentials, roles)
- **Route Access**: Both restricted to HR and Super Admin roles
- **Clear Separation**: Eliminates confusion between employee data and user account management

## July 1, 2025 - Critical Architecture Fix & Bug Fixes 🛠️

### MAJOR: Reset Password Functionality Architectural Correction
- **FUNDAMENTAL FIX**: Removed reset password functionality from Employee Management page - employees are data entries, not system users
- **User Management Page**: Reset password functionality is now properly located in User Management page (`/users`) for actual authenticated users from `profiles` table
- **Employee vs User Distinction**: Clarified critical difference - employees (in `employees` table) are data for OT tracking, users (in `profiles` table) are portal login accounts
- **Access Control**: User Management is restricted to super admins and HR only, with proper company_id filtering for security
- **Sidebar Navigation**: Added User Management links to super admin and HR navigation menus for easy access
- **Component Cleanup**: Removed all reset password props, handlers, and dialog references from Employee Management component chain
- **Edge Function Fix**: Corrected admin-password-reset Edge Function to query correct `profiles` table instead of non-existent `user_profiles` table

### Employee Management Initial Load Fix
- **Fixed Race Condition**: Resolved issue where Employee Management page showed "No employees found" on initial login
- **Auth Loading State**: Fixed EmployeesContext to wait for authentication to complete before deciding whether to fetch data
- **Data Loading Logic**: Updated `shouldFetch` condition to check `!authLoading && !!user && role check` instead of just `!!user && role check`
- **Loading State Combination**: Combined auth loading and employee data loading states for proper UI feedback
- **Context Import Fix**: Fixed import path from standalone useAuth to context-based useAuth for consistent behavior
- **User Experience**: Eliminated need to reload page to see employee data after login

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

## June 27, 2025 - Database Schema Synchronization Fix 🗄️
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

## June 27, 2025 - Performance & Console Violation Fixes 🚀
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

## 2024-12-28 18:40:00 UTC+5:30
- Added User Management navigation link to sidebar for HR and Super Admin roles with UserCog icon

## 2024-12-28 18:45:00 UTC+5:30
- Integrated admin password reset functionality into Employee Management page
- Added "Reset Password" option to employee actions dropdown menu with role-based access control
- Removed outdated User Management navigation link as functionality is now in Employee Management
- Updated EmployeeTable, EmployeesSection, EmployeesList, and EmployeeTabs components to support password reset

## 2025-01-27 17:00 UTC+5:30
- **MAJOR TABLE STANDARDIZATION**: Applied UserTable styling as the gold standard across ALL application tables
  - **DataTable Component Enhancement**: Updated core DataTable component with standardized header styling, row padding, and visual consistency
  - **RequestTable (Home Dashboard)**: Completely converted from custom Table to DataTable component with:
    - Avatar with gradient background and employee initials
    - Consistent badge styling for departments, statuses, and hours
    - Icons for all data types (Calendar, Clock, Building2, UserIcon, etc.)
    - Proper color coding: Green=Approved, Red=Rejected, Yellow=Pending, Purple=VP Approval
    - Enhanced action buttons with tooltips and proper event handling
  - **Audit Page Table**: Updated column styling to match UserTable standards with:
    - Employee column with avatar and employee ID display
    - Department badges with Building2 icons
    - Hours badges with Clock icons and blue styling
    - Date columns with Calendar icons
    - Created By/Approver columns with UserCheck/ShieldCheck icons
  - **EmployeeOvertimeTable (Home Page)**: Standardized column styling with:
    - Employee name column with avatar and ID display
    - Hours worked badges with Clock icons and blue styling
    - Department badges with Building2 icons
    - Month column with Calendar icons
    - Hidden redundant Employee ID column
  - **EmployeeTable (Employee Management)**: Previously fixed column positioning and alignment
  - **UserTable**: Maintained as the styling reference standard
  - **Universal Standards Applied**:
    - Avatar: `h-10 w-10` with gradient blue background and ring borders
    - Badges: Consistent `px-3 py-1.5` padding with proper color coding
    - Icons: 3x3 size with consistent positioning and muted colors
    - Headers: `font-semibold` with center alignment (except name columns = text-left)
    - Rows: `h-16` height with `font-medium` content and `py-4` padding
    - Colors: Gray=Departments, Blue=Hours/Data, Green/Red/Yellow=Status, Purple=Special
    - Typography: Consistent font weights, sizes, and spacing throughout

## 2025-01-27 16:30 UTC+5:30
- **FIXED**: Standardized table styling between Employee Overtime Data table (DataTable component) and Employee Management table (EmployeeTable component)
  - Updated DataTable header styling to match EmployeeTable: same font weights, alignment, background colors, and layout structure
  - Updated DataTable body rows to have consistent height (h-16), padding, and font styling
  - Fixed Action column positioning issue in EmployeeTable that caused column separation when zoomed out
  - Removed problematic flex layout with `ml-auto` and replaced with stable fixed-width layout
  - Increased Action column width from 80px to 120px for better visibility
  - Both tables now have identical header styling, column alignment, and responsive behavior

