# Functionality Implementation Breakdowns

This file tracks the breakdown of core components and implementation steps for each functionality being added to the system.

## Format for Each Entry

```markdown
### [Functionality Name] - [Date]
- **Status**: [Not Started | In Progress | Completed]
- **Description**: Brief description of the functionality
- **Core Components**:
  - Component 1
  - Component 2
  - ...
- **Implementation Steps**:
  1. Step 1
  2. Step 2
  ...
- **Progress Tracking**:
  - [x] Step 1 completed
  - [ ] Step 2 pending
  ...
- **Notes**:
  - Any important considerations
  - Dependencies
  - Potential challenges
```

## Current Functionalities

### Overtime Breach Notification Configuration - 2024-03-21
- **Status**: In Progress
- **Description**: 
  - System to configure email notifications for overtime requests exceeding 104 hours
  - Super Admin can configure recipients (department head, plant manager, super admin)
  - Configurable notification settings for breach thresholds
- **Core Components**:
  - Notification Configuration UI
    - Settings panel for Super Admin
    - Recipient selection interface
    - Threshold configuration
  - Email Service Integration
    - Email template management
    - Recipient list management
    - Trigger conditions
  - Database Schema Updates
    - Notification configuration table
    - Recipient mapping table
  - API Endpoints
    - Configuration CRUD operations
    - Notification trigger endpoints
- **Implementation Steps**:
  1. Database Schema Updates
     - [x] Create notification_configuration table
     - [x] Create notification_recipients table
     - [x] Add necessary indexes and constraints
  2. Backend API Development
     - Create configuration endpoints
     - Implement notification service
     - Add email service integration
  3. Frontend Development
     - Create Super Admin settings panel
     - Implement recipient selection UI
     - Add threshold configuration interface
  4. Integration & Testing
     - Connect frontend to backend
     - Test email notifications
     - Verify Super Admin access control
  5. Documentation
     - Update API documentation
     - Add user guide for configuration
- **Progress Tracking**:
  - [x] Database Schema Updates
  - [ ] Backend API Development
  - [ ] Frontend Development
  - [ ] Integration & Testing
  - [ ] Documentation
- **Notes**:
  - Dependencies:
    - Existing email service
    - Super Admin role implementation
    - Overtime request system
  - Potential Challenges:
    - Email template customization
    - Real-time notification triggers
    - Access control verification
  - Security Considerations:
    - Super Admin access validation
    - Email recipient validation
    - Configuration audit logging
  - Current Progress:
    - Database schema defined with proper relationships
    - Tables include audit fields (created_at, updated_at, created_by, updated_by)
    - Support for company-specific configurations
    - Flexible recipient mapping system

### Plant Manager Overtime Request Employee Dropdown Bug - 2024-06-09
- **Status**: In Progress
- **Description**: Fixes the issue where Plant Managers cannot see any employees in the dropdown when submitting a new overtime request. The dropdown should show all employees, regardless of department. Also ensures correct approval flow: Plant Manager cannot approve their own requests, and only approves department head requests that do not exceed threshold. Super Admin approves all requests created by Plant Manager and all threshold-exceeding requests. Adds a scroll bar to the employee dropdown for usability.
- **Core Components**:
  - OvertimeForm
  - FormContent
  - EmployeeSelect
  - Overtime context/provider (employees array)
  - Approval logic (table/actions)
- **Implementation Steps**:
  1. Ensure the overtime context loads all employees for Plant Manager role. (Done)
  2. Add a scroll bar to the employee dropdown for smooth scrolling. (Done, needs visual QA)
  3. Fix employee dropdown logic to guarantee all employees from all departments are shown for Plant Manager (including missing departments).
  4. Ensure the dropdown scroll bar is visually and functionally correct (improve UI if needed).
  5. Update approval logic:
     - Plant Manager cannot approve their own requests.
     - Plant Manager can only approve department head requests that do not exceed threshold.
     - Plant Manager cannot approve requests created by other Plant Managers.
     - Super Admin approves all requests created by Plant Manager and all threshold-exceeding requests.
  6. Test as Plant Manager: all employees should appear in the dropdown, scroll bar works, and approval actions should follow the correct flow.
  7. Link to test cases in shiftsage_test_cases.md.
  8. Update progress and document any errors/fixes.
- **Progress Tracking**:
  - [x] Step 1: Context loads all employees for Plant Manager
  - [x] Step 2: Scroll bar added to employee dropdown
  - [ ] Step 3: Employee dropdown logic fixed for all departments
  - [ ] Step 4: Scroll bar visually/functionally improved
  - [ ] Step 5: Approval logic updated for correct flow
  - [ ] Step 6: Manual test as Plant Manager
  - [ ] Step 7: Test cases linked
  - [ ] Step 8: Progress and errors documented
- **Notes**:
  - Linked test cases: Plant Manager "Submit new OT request" (Best Case), "Submits and approves same OT request" (Edge Case), System-wide "OT request full chain: Dept Head → Plant → Super Admin"
  - Super Admin overtime page must not be reintroduced unless explicitly requested.
  - This is a regression/UX bug affecting Plant Manager role only.

### Lint & Type Cleanup: src/components/user/hooks/useUsersData.ts
- **Status:** In Progress
- **Core Components:** useUsersData hook, createNewUser function
- **Implementation Steps:**
  1. Identify type mismatch between local User interface and global User type. **(Done)**
  2. Fix the type error by casting userData as any when calling createNewUser. **(Done)**
  3. Document the workaround and recommend future type alignment. **(Done)**
- **Progress:**
  - Type mismatch identified and resolved with a casting workaround.
  - No logic was changed; only type safety was temporarily relaxed.
  - Future improvement: Align local and global User types to avoid casting.

### Lint & Type Cleanup: src/components/submission/useSubmissionHandlers.ts
- **Status:** In Progress
- **Core Components:** useSubmissionHandlers hook
- **Implementation Steps:**
  1. Remove unnecessary try/catch wrapper at line 171 in useSubmissionHandlers.ts to resolve 'no-useless-catch' lint error. **(Complete: Error resolved)**
- **Progress:**
  - No-useless-catch error resolved by removing unnecessary try/catch wrapper.
  - No logic was changed; only lint error was resolved.
  - Future improvement: Ensure all code paths are covered in useSubmissionHandlers.ts.

### Feature: Lint Cleanup - performanceUtils
- **Status:** Complete
- **Core Components:** src/utils/performanceUtils.ts
- **Implementation Steps:**
  - [x] Remove all console statements
  - [x] Remove all unused variables
  - [x] Ensure no logic is changed
  - [x] Run linter and confirm zero warnings/errors
- **Progress:**
  - All console statements and unused variables removed. Linter shows zero warnings/errors. Logic verified unchanged.

### Feature: Lint Cleanup - LineChartCard
- **Status:** Complete
- **Core Components:** src/components/analytics/LineChartCard.tsx
- **Implementation Steps:**
  - [x] Remove all unused variables and imports
  - [x] Replace all 'any' types with 'unknown' or more specific types
  - [x] Ensure no logic is changed
  - [x] Run linter and confirm zero warnings/errors
- **Progress:**
  - All unused variables/imports and 'any' types removed. Linter shows zero warnings/errors. Logic verified unchanged.

### Feature: Navigate back after submit for Plant Manager/Department Head

- **Status:** In Progress
- **Core Components:**
  - src/components/overtime/hooks/useOvertimeFormHandlers.ts
- **Implementation Steps:**
  1. [Completed] Update useOvertimeFormHandlers to navigate(-1) after resetForm for plant manager/department head on successful submit.
  2. [Not Started] QA: Verify navigation and form reset for plant manager/department head after submit.
- **Progress:**
  - Step 1 complete: Code updated in useOvertimeFormHandlers.ts to call navigate(-1) after resetForm for relevant roles.
  - Step 2 pending: QA verification.

### Feature: Audit Page - Monthly Tab
- **Status:** Complete
- **Core Components/Logic:**
  - `EmployeeMonthRow` type
  - `monthlyRows` useMemo for flattened data
  - Updated table rendering for one row per employee per month
- **Implementation Steps:**
  1. Refactor data aggregation to flatten by employee+month
  2. Update table to show Employee, Department, Month, Hours
  3. Update CSV download logic
  4. Update search and pagination
- **Progress:**
  - [x] Data logic refactored
  - [x] Table rendering updated
  - [x] CSV and search/pagination updated
  - [x] Lint cleanup complete

## Reports Page
- [In Progress] Only show active departments (is_del = 'N') in Daily Overtime and Department Allocation tabs
  - [x] Update department fetch queries in both report components
  - [ ] Update/verify test cases for department filtering
- [Completed] Resolve ESLint warnings and cleanup console logs
  - [x] Ensured `exportMode` is in `useEffect` dependencies for `DailyOvertimeReport.tsx` and `DepartmentAllocationReport.tsx`.
  - [x] Removed unused `RefreshCw` import from `src/pages/Index.tsx`.
  - [x] Commented out diagnostic console logs in report components and generator.
  - [x] Commented out informational console logs in `get_daily_overtime_records` Edge Function.
- [Completed] Improved X-axis label display in Daily Overtime chart.
  - [x] Adjusted tick interval (set to `0` and using `minTickGap`), minimum gap, and label formatting. Corrected `interval` prop usage.
  - [x] Modified chart margins to prevent label clipping.

*(This section will be populated as we implement new features)* 