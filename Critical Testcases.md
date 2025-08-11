# Critical Test Cases for ShiftSage

## FT-001: Login with Valid Credentials (All Roles)
**Description**: Verify successful login with valid credentials for all user roles

**Pre-conditions**: Test users exist for each role: Department Head, Plant Manager, HR, Super Admin, App Owner; Browser is open to login page; Clear browser cache/cookies

**Test Execution**: [x] Navigate to login page [x] Enter valid email and password [x] Click "Login" button [x] Verify successful authentication [x] Check dashboard loads correctly [x] Verify role-appropriate menu items appear [x] Logout and repeat for next role

**Expected Results**: Login succeeds for all valid credentials; User redirected to appropriate dashboard; Navigation menu shows role-specific options; User session established correctly

## FT-002: Login with Invalid Credentials
**Description**: Verify login failure with invalid credentials shows proper error message

**Test Cases**: [x] **Invalid Email**: Enter non-existent email + any password [x] **Invalid Password**: Enter valid email + wrong password [x] **Empty Fields**: Leave both fields empty [x] **Malformed Email**: Enter "invalid-email-format"

**Expected Results**: Clear, user-friendly error messages; No sensitive information exposed; Form remains accessible for retry; No system crashes or errors

## FT-007: Supabase Session Persistence
**Description**: Verify Supabase session persistence across browser sessions

**Test Steps**: [x] Open browser and navigate to login page [x] Enter valid credentials and login [x] Verify successful authentication and dashboard load [x] Close browser completely (all windows/tabs) [x] Wait 30 seconds [x] Reopen browser and navigate to the app URL [x] Expected: User should still be logged in automatically [x] Verify dashboard loads without login prompt

## FT-019: Overtime Request Creation
**Description**: Verify overtime request creation with valid data

**Test Cases**: [x] **Standard Overtime Request**: Select employee, date, times, reason, submit [x] **Different Time Ranges**: Test 2 hours, 8 hours, partial hour calculations [x] **Different User Roles**: Test as Department Head, HR, Super Admin

**Expected Results**: Request created successfully with valid data; Proper overtime hours calculation; Request appears in system with "Pending" status; Appropriate approvers notified; All field validations work correctly

## FT-020: Overtime Request Form Validation
**Description**: Verify overtime request form validation for required fields

**Test Cases**: [x] **Empty Required Fields**: Test each required field (employee, date, start time, end time, reason) [x] **Invalid Data Types**: Test text in time fields, past dates, end time before start time [x] **Field Character Limits**: Test description field with excessive text [x] **Time Format Validation**: Test invalid time formats, times outside business hours

**Expected Results**: All required fields properly validated; Clear, helpful validation messages; Form prevents submission with invalid data; Field-level validation provides immediate feedback

## FT-021: Overtime Calculation Accuracy
**Description**: Verify overtime calculation accuracy for different time ranges

**Test Cases**: [x] **Whole Hour Calculations**: 09:00-17:00 = 8 hours, 10:00-12:00 = 2 hours [x] **Half Hour Calculations**: 09:00-09:30 = 0.5 hours, 10:30-12:30 = 2 hours [x] **Quarter Hour Calculations**: 09:15-11:45 = 2.5 hours, 10:30-12:15 = 1.75 hours [x] **Edge Cases**: 00:00-01:00 = 1 hour, 23:00-23:59 = 0.98 hours

**Expected Results**: All time calculations mathematically correct; Proper handling of decimal hours; Consistent calculation across different scenarios; Real-time calculation updates as user types

## FT-029: Approval Workflow (Below Threshold)
**Description**: Verify approval for requests below threshold

**Test Cases**: [x] **Department Head Approval**: Request below monthly threshold [x] **HR Approval**: Request below company threshold [x] **Auto-Approval**: Request within user's approval limit

**Expected Results**: Requests approved automatically when below threshold; Proper status updates; Notifications sent to relevant parties; Audit trail maintained

## FT-030: Approval Workflow (Above Threshold)
**Description**: Verify approval workflow for requests above threshold

**Test Cases**: [x] **VP Approval Required**: Request exceeds monthly limit [x] **Multi-Level Approval**: Department Head → HR → VP [x] **Approval Chain**: Verify each level in sequence

**Expected Results**: VP approval required when threshold exceeded; Proper approval chain followed; Status updates at each level; Final approval triggers request activation

## FT-031: Shift Management
**Description**: Verify shift creation, editing, and assignment functionality

**Test Cases**: [x] **Create Shift**: Add new shift with times and break hours [x] **Edit Shift**: Modify existing shift details [x] **Assign Shift**: Assign shift to employee [x] **Update Assignment**: Change employee's shift

**Expected Results**: Shifts created/edited successfully; Employee assignments updated correctly; Historical records maintained; All validations working

## FT-032: Employee Management
**Description**: Verify employee CRUD operations and role management

**Test Cases**: [x] **Add Employee**: Create new employee with required fields [x] **Edit Employee**: Update employee information [x] **Delete Employee**: Remove employee (soft delete) [x] **Role Assignment**: Assign appropriate roles and permissions

**Expected Results**: Employee operations successful; Data integrity maintained; Role permissions enforced; Audit trail recorded

## FT-033: Dashboard and Analytics
**Description**: Verify dashboard functionality and data accuracy

**Test Cases**: [x] **Data Loading**: Dashboard loads with correct data [x] **Filtering**: Apply various filters (date, department, status) [x] **Charts**: Verify chart data accuracy [x] **Real-time Updates**: Data updates reflect changes

**Expected Results**: Dashboard loads efficiently; Filters work correctly; Chart data accurate; Real-time updates functional

## FT-034: Export and Reporting
**Description**: Verify export functionality and report generation

**Test Cases**: [x] **CSV Export**: Export data in CSV format [x] **Data Accuracy**: Verify exported data matches displayed data [x] **Large Datasets**: Handle large amounts of data [x] **Format Consistency**: Maintain consistent export format

**Expected Results**: Exports complete successfully; Data accuracy maintained; Large datasets handled; Format consistency preserved

## Test Execution Priority
**Critical (P0)**: FT-001, FT-002, FT-007, FT-019, FT-020, FT-021
**High (P1)**: FT-029, FT-030, FT-031, FT-032
**Medium (P2)**: FT-033, FT-034

## Test Environment Requirements
- **Browser**: Chrome, Firefox, Safari, Edge (latest versions)
- **Devices**: Desktop, Tablet, Mobile
- **Network**: Stable internet connection for Supabase integration
- **Data**: Test users with various roles and permissions