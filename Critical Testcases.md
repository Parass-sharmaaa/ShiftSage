# Critical Test Cases for ShiftSage

## FT-001: Login with Valid Credentials (All Roles)
**Description**: Verify successful login with valid credentials for all user roles

**Pre-conditions**:
- Test users exist for each role: Department Head, Plant Manager, HR, Super Admin, App Owner
- Browser is open to login page
- Clear browser cache/cookies

**Test Execution**:
1. Navigate to login page
2. Enter valid email and password
3. Click "Login" button
4. Verify successful authentication
5. Check dashboard loads correctly
6. Verify role-appropriate menu items appear
7. Logout and repeat for next role

**Expected Results**:
- Login succeeds for all valid credentials
- User redirected to appropriate dashboard
- Navigation menu shows role-specific options
- User session established correctly

## FT-002: Login with Invalid Credentials
**Description**: Verify login failure with invalid credentials shows proper error message

**Test Cases**:
1. **Invalid Email**: Enter non-existent email + any password
2. **Invalid Password**: Enter valid email + wrong password
3. **Empty Fields**: Leave both fields empty
4. **Malformed Email**: Enter "invalid-email-format"

**Expected Results**:
- Clear, user-friendly error messages
- No sensitive information exposed
- Form remains accessible for retry
- No system crashes or errors

## FT-007: Supabase Session Persistence
**Description**: Verify Supabase session persistence across browser sessions

**Test Steps**:
1. Open browser and navigate to login page  
2. Enter valid credentials and login  
3. Verify successful authentication and dashboard load  
4. Close browser completely (all windows/tabs)  
5. Wait 30 seconds  
6. Reopen browser and navigate to the app URL  
7. Expected: User should still be logged in automatically  
8. Verify dashboard loads without login prompt

## FT-019: Overtime Request Creation
**Description**: Verify overtime request creation with valid data

**Test Cases**:
1. **Standard Overtime Request**: Select employee, date, times, reason, submit
2. **Different Time Ranges**: Test 2 hours, 8 hours, partial hour calculations
3. **Different User Roles**: Test as Department Head, HR, Super Admin

**Expected Results**:
- Request created successfully with valid data
- Proper overtime hours calculation
- Request appears in system with "Pending" status
- Appropriate approvers notified
- All field validations work correctly

## FT-020: Overtime Request Form Validation
**Description**: Verify overtime request form validation for required fields

**Test Cases**:
1. **Empty Required Fields**: Test each required field (employee, date, start time, end time, reason)
2. **Invalid Data Types**: Test text in time fields, past dates, end time before start time
3. **Field Character Limits**: Test description field with excessive text
4. **Time Format Validation**: Test invalid time formats, times outside business hours

**Expected Results**:
- All required fields properly validated
- Clear, helpful validation messages
- Form prevents submission with invalid data
- Field-level validation provides immediate feedback

## FT-021: Overtime Calculation Accuracy
**Description**: Verify overtime calculation accuracy for different time ranges

**Test Cases**:
1. **Whole Hour Calculations**: 09:00-17:00 = 8 hours, 10:00-12:00 = 2 hours
2. **Half Hour Calculations**: 09:00-09:30 = 0.5 hours, 10:30-12:30 = 2 hours
3. **Quarter Hour Calculations**: 09:15-11:45 = 2.5 hours, 10:30-12:15 = 1.75 hours
4. **Edge Cases**: 00:00-01:00 = 1 hour, 23:00-23:59 = 0.98 hours

**Expected Results**:
- All time calculations mathematically correct
- Proper handling of decimal hours
- Consistent calculation across different scenarios
- Real-time calculation updates as user types

## FT-029: Approval Workflow (Below Threshold)
**Description**: Verify approval for requests below threshold

**Test Execution**:
1. **Phase 1**: Department head creates request → Status: "Pending"
2. **Phase 2**: Plant Manager or HR approves → Status: "Approved"
3. **Phase 3**: Verify workflow completion and audit trail

**Expected Results**:
- Approval step completes the workflow
- Proper status transitions throughout process
- Appropriate users can see request at each stage

## FT-030: Approval Workflow (Above Threshold)
**Description**: Verify approval for requests above threshold

**Test Execution**:
1. **Phase 1**: Department Head creates above-threshold request → Status: "Pending VP Approval"
2. **Phase 2**: Plant Manager cannot take any action on above-threshold requests
3. **Phase 3**: Super Admin approves → Status: "Approved"
4. **Phase 4**: Verify complete workflow and audit trail

**Expected Results**:
- Full audit trail of approval process
- Exceeding threshold not shown to Plant Manager
- Plant Manager cannot take actions on above-threshold requests

## FT-056: Threshold Configuration
**Description**: Verify overtime threshold configuration

**Test Execution**:
1. **Phase 1**: Access threshold settings as Super Admin
2. **Phase 2**: Change threshold from 8 to 104 hours
3. **Phase 3**: Test threshold impact on approval workflow

**Expected Results**:
- Threshold configuration updates successfully
- Changes immediately affect approval workflow
- System maintains data integrity during changes

## FT-076: SQL Injection Prevention
**Description**: Verify SQL injection prevention in all input fields

**SQL Injection Payloads to Test**:
- ' OR '1'='1
- '; DROP TABLE users; --
- ' UNION SELECT * FROM users --
- 1' OR 1=1 --
- admin'--

**Test Areas**:
1. **Login Form**: Email and password fields
2. **Employee Creation Form**: All input fields
3. **Overtime Request Form**: Reason/description field
4. **Search Fields**: Employee search, report filtering
5. **Settings/Configuration**: Company name fields, admin forms

**Expected Results**:
- All SQL injection attempts fail safely
- No database errors exposed to user
- Input properly sanitized or parameterized
- Application continues functioning normally

## Overtime Break Deduction (Updated Logic)
**Logic**:
- If an employee's total overtime for a day (sum of all approved and pending requests) reaches 8 hours or more, the latest request is reduced by the configured break deduction for that shift
- There is no maximum daily limit - requests can exceed 8 hours with break deduction applied
- The deduction always applies to the last request that brings the total to 8 hours or more
- Both pending and approved requests are counted toward the daily total and deduction logic
- Break deductions are now configurable per shift through the database

**Critical Test Scenarios**:
- Two 4-hour requests: second is stored with break deduction applied
- Three requests (3, 2, 3): last is stored with break deduction applied
- Request that brings total to more than 8 hours: break deduction still applies
- Request that brings total to exactly 8 hours: break deduction applies
- Pending and approved requests are summed for all logic
- Different shifts can have different break deduction amounts