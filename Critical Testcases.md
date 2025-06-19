**Critical Test cases for ShiftSage**

FT-001

**Description:**  
Verify successful login with valid credentials for all user roles

**Pre-conditions:**

* Ensure test users exist for each role: Department Head, Plant Manager, HR, Super Admin, App Owner  
* Browser is open to login page  
* Clear browser cache/cookies

**Test Execution:**

For each user role:

Step 1: Navigate to login page

Step 2: Enter valid email and password

Step 3: Click "Login" button

Step 4: Verify successful authentication

Step 5: Check dashboard loads correctly

Step 6: Verify role-appropriate menu items appear

Step 7: Logout and repeat for next role

**Expected results:**

* Login succeeds for all valid credentials  
* User redirected to appropriate dashboard  
* Navigation menu shows role-specific options  
* User session established correctly

FT-002

**Description:**  
Verify login failure with invalid credentials shows proper error message

**Pre-conditions:**

* Browser open to login page  
* Valid user accounts available for reference

**Test Execution:**

**Test Case 1:** Invalid Email Step 1: Enter non-existent email \+ any password Step 2: Click "Login" Step 3: Verify error message appears

**Test Case 2:** Invalid Password Step 1: Enter valid email \+ wrong password Step 2: Click "Login" Step 3: Verify error message appears

**Test Case 3**: Empty Fields Step 1: Leave both fields empty Step 2: Click "Login" Step 3: Verify validation messages

**Test Case 4:** Malformed Email Step 1: Enter "invalid-email-format" Step 2: Enter any password Step 3: Verify email format validation

**Expected Results:**

* Clear, user-friendly error messages  
* No sensitive information exposed  
* Form remains accessible for retry  
* No system crashes or errors

FT-007

**Description:**  
Verify Supabase session persistence across browser sessions

**Pre-conditions:**

* Browser with cleared cookies/storage  
* Valid test user credentials  
* Fresh browser session

**Test Steps:**

1. Open browser and navigate to login page  
2. Enter valid credentials and login  
3. Verify successful authentication and dashboard load  
4. Close browser completely (all windows/tabs)  
5. Wait 30 seconds  
6. Reopen browser and navigate to the app URL  
7. Expected: User should still be logged in automatically  
8. Verify dashboard loads without login prompt

FT-019

**Description:**  
Verify overtime request creation with valid data

**Pre-conditions:**

* User logged in with appropriate permissions  
* Employee database populated  
* System date/time configured correctly

**Test Execution:**

**Test Case 1:** Standard Overtime Request Step 1: Navigate to "Create Overtime Request" Step 2: Select employee from dropdown Step 3: Select overtime date (today or future) Step 4: Enter start time (e.g., 09:00) Step 5: Enter end time (e.g., 17:00) Step 6: Choose reason from dropdown Step 7: Submit request Step 8: Verify success message (Notifications are not enabled) Step 9: Check request appears in pending list

**Test Case 2:** Different Time Ranges Step 1: Create request for 2 hours (10:00-12:00) Step 2: Create request for 8 hours (09:00-17:00) Step 3: Create request for partial hour (10:00-10:30) Step 4: Verify all calculate correctly

**Test Case 3:** Different User Roles Step 1: Test as Department Head Step 2: Test as HR user Step 3: Test as Super Admin Step 4: Verify role-specific behavior

**Expected Results:**

* Request created successfully with valid data  
* Proper overtime hours calculation  
* Request appears in system with "Pending" status  
* Appropriate approvers notified  
* All field validations work correctly

FT-020

**Description:**  
Verify overtime request form validation for required fields

**Pre-conditions:**

* Access to overtime request form  
* Understanding of required vs optional fields

**Test Execution:**

**Test Case 1**: Empty Required Fields Step 1: Open overtime request form Step 2: Leave employee field empty Step 3: Try to submit Step 4: Verify validation error Step 5: Repeat for each required field:

* Employee selection  
* Overtime date  
* Start time  
* End time  
* Reason/description

**Test Case 2:** Invalid Data Types Step 1: Enter text in time fields Step 2: Enter past dates where not allowed Step 3: Enter end time before start time Step 4: Verify validation catches errors

**Test Case 3:** Field Character Limits Step 1: Test description field with excessive text Step 2: Test other text fields at boundaries Step 3: Verify proper limit enforcement

**Test Case 4:** Time Format Validation Step 1: Enter invalid time formats Step 2: Enter times outside business hours Step 3: Verify appropriate validation

**Expected Results:**

* All required fields properly validated  
* Clear, helpful validation messages  
* Form prevents submission with invalid data  
* Field-level validation provides immediate feedback  
* No form submission with missing required data

FT-021

**Description:**  
Verify overtime calculation accuracy for different time ranges

**Pre-conditions:**

* Access to overtime request form  
* Calculator for manual verification  
* Understanding of overtime calculation rules

**Test Execution:**

**Test Case 1:** Whole Hour Calculations Start: 09:00, End: 17:00 \= 8 hours Start: 10:00, End: 12:00 \= 2 hours Start: 14:00, End: 18:00 \= 4 hours

**Test Case 2:** Half Hour Calculations Start: 09:00, End: 09:30 \= 0.5 hours Start: 10:30, End: 12:30 \= 2 hours Start: 15:15, End: 17:45 \= 2.5 hours

**Test Case 3:** Quarter Hour Calculations Start: 09:15, End: 11:45 \= 2.5 hours Start: 10:30, End: 12:15 \= 1.75 hours Start: 14:45, End: 16:30 \= 1.75 hours

**Test Case 4:** Edge Cases Start: 00:00, End: 01:00 \= 1 hour Start: 23:00, End: 23:59 \= 0.98 hours Start: 08:01, End: 16:59 \= 8.97 hours

**For each test:** Step 1: Enter start/end times Step 2: Verify calculated hours display Step 3: Compare with manual calculation Step 4: Submit and verify stored value

**Expected Results:**

* All time calculations mathematically correct  
* Proper handling of decimal hours  
* Consistent calculation across different scenarios  
* Real-time calculation updates as user types  
* Stored values match displayed calculations

FT-029

**Description:**  
Verify approval for requests below threshold

**Pre-conditions:**

* Overtime threshold configured (e.g., 104 hours)  
* Department Head & Plant Manager user available  
* Employee request below threshold

**Test Execution:**

**Phase 1: Department head request creation** Step 1: Login as Department head Step 2: Navigate to create overtime modal Step 3: Fill attributes of the modal Step 4: Click "Submit" Step 5: Verify status = "Pending"

**Phase 2: Plant Manager or HR Approval** Step 1: Login as Plant manager or HR Step 2: Navigate to pending approval page Step 3: Review request details Step 4: Click "Approve" Step 5: Verify status = "Approved"

**Phase 2: Verify Workflow Completion** Step 1: Check request appears in pending list Step 2: Verify user can see approved status Step 3: Verify notifications sent appropriately Step 4: Check audit trail records

**Expected Results:**

* Approval step completes the workflow  
* Proper status transitions throughout process  
* Appropriate users can see request at each stage

FT-030

**Description:**  
Verify approval for requests above threshold

**Pre-conditions:**

* Overtime threshold configured (e.g., 8 hours)  
* Department Head and Plant Manager and super admin users available  
* Employee request above threshold

**Test Execution:**

**Phase 1:** Create Above-Threshold Request Step 1: Login as Department Head Step 2: Create overtime request for exceeding threshold Step 3: Submit request Step 4: Verify status = "Pending VP Approval"

**Phase 2:** Unable to take action on exceeding overtime request (Plant manager) Step 1: Login as Plant manager Step 2: Navigate to pending approvals Step 3: Plant manager should not be able to take any action on above threshold requests

**Phase 3**: Super admin approval  Step 1: Login as super admin Step 2: Navigate to pending approvals Step 3: Review request and approve request Step 4: Verify status \= "Approved" Step 5: Verify workflow completion

**Phase 4**: Verify Complete Workflow Step 1: Check both approval levels recorded Step 2: Verify audit trail shows full process Step 3: Test rejection at different levels

**Expected Results:**

* Full audit trail of approval process  
* Exceeding threshold not shown to Plant manager and they can not take any actions.


FT-056

**Description:**  
Verify overtime threshold configuration

**Pre-conditions:**

* Super Admin access  
* Existing overtime requests for testing  
* Access to settings/configuration page

**Test Execution:**

Phase 1: Access Threshold Settings Step 1: Login as Super Admin Step 2: Navigate to Settings/Configuration Step 3: Locate overtime threshold setting Step 4: Verify current threshold value

Phase 2: Modify Threshold Value Step 1: Change threshold from 8 to 104 hours Step 2: Save configuration Step 3: Verify success message Step 4: Verify new value is displayed

Phase 3: Test Threshold Impact Step 1: Create exceeding threshold overtime request Step 2: Verify it now requires super admin approval

**Expected Results:**

* Threshold configuration updates successfully  
* Changes immediately affect approval workflow  
* System maintains data integrity during changes  
* Existing requests unaffected by threshold changes

FT-076

**Description:**  
Verify SQL injection prevention in all input fields

**Pre-conditions:**

* Access to all forms in the application  
* List of common SQL injection payloads  
* Database monitoring capability (if available)

**Test Execution:**

SQL Injection Payloads to Test:

* ' OR '1'='1  
* '; DROP TABLE users; \--  
* ' UNION SELECT \* FROM users \--  
* 1' OR 1=1 \--  
* admin'--  
* ' OR 1=1\#

Test Areas:

1. **Login Form** Step 1: Enter SQL payload in email field Step 2: Enter SQL payload in password field Step 3: Verify login fails safely Step 4: Check no database errors exposed  
2. **Employee Creation Form** Step 1: Test each input field with SQL payloads Step 2: Verify form validation rejects input Step 3: Check database remains intact  
3. **Overtime Request Form** Step 1: Test reason/description field Step 2: Test any free-text input fields Step 3: Verify proper sanitization  
4. **Search Fields** Step 1: Test employee search with SQL payloads Step 2: Test report filtering fields Step 3: Verify safe query execution  
5. **Settings/Configuration** Step 1: Test company name fields Step 2: Test any configuration text inputs Step 3: Verify admin forms are protected

**Expected Results:**

* All SQL injection attempts fail safely  
* No database errors exposed to user  
* Input properly sanitized or parameterized  
* Application continues functioning normally  
* No unauthorized data access occurs

**Descriptions:**


**FT-001: Login with Valid Credentials (All Roles)**

Purpose: Ensure the authentication system works correctly for all major user roles.

Why It Matters: Login is a critical entry point. Ensuring role-based access guarantees secure routing and proper permissions.

Covers: Role-based dashboard rendering, menu visibility, and session creation.

**FT-002: Login with Invalid Credentials**

Purpose: Validate that incorrect login attempts are properly handled.

Why It Matters: Prevents unauthorized access and enhances UX with helpful error messages.

Covers: Email/password validation, form errors, no leaks of system behavior.

**FT-007: Supabase Session Persistence**

Purpose: Validate that user sessions persist across browser sessions using Supabase authentication.

Why It Matters: Enhances user convenience while maintaining secure access.

Covers: Session token storage, automatic re-authentication, and consistent state maintenance.

**FT-019: Overtime Request Creation**

Purpose: Ensure overtime request submission flow works across roles and time combinations.

Why It Matters: This is a core function. Accuracy and UX are critical for adoption.

Covers: Form validations, time calculations, UI submission behavior, role-specific submission paths.

**FT-020: Overtime Request Form Validation**

Purpose: Verify all mandatory fields and validations (types, formats, lengths) are enforced.

Why It Matters: Prevents faulty or incomplete data from corrupting workflows.

Covers: Required/optional inputs, format enforcement, front-end & back-end validation sync.

**FT-021: Overtime Calculation Accuracy**

Purpose: Ensure overtime hour calculations are mathematically correct across edge cases.

Why It Matters: Any miscalculation leads to employee mistrust or payroll issues.

Covers: Whole, half, quarter-hour splits; overnights; boundary values.

**FT-029: Approval Workflow (Below Threshold)**

Purpose: Validate that requests under configured thresholds follow correct approval paths.

Why It Matters: Supports streamlined workflows while respecting policy limits.

Covers: Sequential approvals, visibility control, status transitions, role restrictions.

**FT-030: Approval Workflow (Above Threshold)**

Purpose: Confirm stricter workflow for high-hour overtime requests requiring super-admin escalation.

Why It Matters: Ensures sensitive approvals go through correct oversight.

Covers: Multi-level approvals, conditional logic for roles, access blocking for intermediate roles.

**FT-056: Threshold Configuration Behavior**

Purpose: Test the ability to modify and apply overtime threshold values in real-time.

Why It Matters: Thresholds vary by org. The system must adapt without disrupting existing data.

Covers: Settings persistence, instant workflow application, historical data isolation.

**FT-076: SQL Injection Protection**

Purpose: Prevent malicious input in forms and filters across the application.

Why It Matters: SQL injection is a major security threat. Blocking it protects sensitive employee and payroll data.

Covers: Inputs in login, form fields, text areas, search boxes, and admin config; validates sanitization & parameterization.

# Overtime Break Deduction and 8-Hour Cap – Critical Test Cases

## Logic
- If an employee's total overtime for a day (sum of all approved and pending requests) reaches exactly 8 hours, the latest request is reduced by 0.75 hours (break deduction).
- No more than 8 hours can be requested in a day (approved + pending).
- The deduction always applies to the last request that brings the total to 8 hours, regardless of how many requests there are.
- Both pending and approved requests are counted toward the daily cap and deduction logic.

## Critical Test Scenarios
- Two 4-hour requests: second is stored as 3.25 hours.
- Three requests (3, 2, 3): last is stored as 2.25 hours.
- Attempt to submit a request that would push the total over 8 hours: blocked.
- Pending and approved requests are summed for all logic.