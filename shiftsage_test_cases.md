# ShiftSage Test Cases Documentation

## Working Hours Validation and Enhanced Shift-Based Overtime Logic

### Overview
Comprehensive working hours validation system that prevents overtime requests during regular working hours, with flexible shift-specific rules and public holiday overrides.

### Current Shift System
The system now uses a flexible shift configuration where:
- Shifts are defined through the UI with custom names, codes, start/end times, and applicable days
- Working hours are stored in the database and retrieved dynamically
- Break deductions are configured per shift through the `break_hrs` field
- Applicable days are configured through the `applicable_days` field

### Test Scenarios

#### 1. Working Hours Validation Tests

**Test Case: WH001 - Flexible Shift Weekday Overtime**
- **Scenario**: Employee requests overtime during working hours
- **Input**: Start 09:00, End 11:00, Date Monday, Shift with working hours 08:00-16:00
- **Expected**: ❌ Rejected with message "overlaps with shift working hours"

**Test Case: WH002 - Flexible Shift Weekday Valid Overtime**
- **Scenario**: Employee requests overtime outside working hours
- **Input**: Start 17:00, End 19:00, Date Monday, Shift with working hours 08:00-16:00
- **Expected**: ✅ Allowed, 2 hours overtime

**Test Case: WH003 - Flexible Shift Weekend Overtime**
- **Scenario**: Employee requests overtime on weekend
- **Input**: Start 13:00, End 15:00, Date Saturday, Shift with no weekend working hours
- **Expected**: ✅ Allowed (outside working hours)

#### 2. Break Deduction Tests

**Test Case: WH004 - Flexible Shift Break Deduction**
- **Scenario**: Employee reaches 8+ hours total overtime
- **Input**: Existing 6 hours + 4 hours new request, Shift with 1-hour break deduction
- **Expected**: 1 hour break deduction applied

**Test Case: WH005 - Flexible Shift No Deduction**
- **Scenario**: Employee on public holiday
- **Input**: Existing 6 hours + 4 hours new request, Date on public holiday
- **Expected**: No break deduction (public holiday override)

#### 3. Helper Function Tests

**Test Case: WH006 - Working Hours Mapping**
- **Scenario**: Verify working hours retrieval from database
- **Input**: Different shift configurations and dates
- **Expected**: Correct working hours windows returned from database

**Test Case: WH007 - Outside Working Hours Validation**
- **Scenario**: Validate overtime requests against working hours
- **Input**: Various time ranges and working hours windows
- **Expected**: Correct validation results

### Implementation Files

#### Core Logic Files
- `src/utils/dateTimeHelpers.ts` - Working hours helpers (updated for flexible system)
- `src/utils/overtimeUtils.ts` - Enhanced overtime calculation with working hours validation
- `src/contexts/overtime/hooks/useEligibilityCheck.ts` - Working hours validation in eligibility checks
- `src/components/overtime/hooks/useOvertimeRequestForm.ts` - Real-time form validation

#### Test Files
- `src/tests/critical/FT101-ApplicableDaysIntegration.test.tsx` - Integration tests for flexible shifts
- `src/components/overtime/hooks/__tests__/useEmployeeHandlers.test.tsx` - Shift selection tests

### Key Features

1. **Flexible Shift Configuration**: Custom shift names, codes, start/end times, and applicable days
2. **Database-Driven Working Hours**: Working hours retrieved from shift configuration
3. **Configurable Break Deductions**: Break hours configured per shift
4. **Applicable Days Support**: Shifts can be configured for specific days of the week
5. **Public Holiday Integration**: Continued holidays table integration
6. **Real-time Validation**: Immediate feedback in overtime request form
7. **Comprehensive Testing**: Updated test coverage for flexible system

### Business Rules Summary

- **Overtime is only valid if completely outside working hours** (from database configuration)
- **Public holidays override all restrictions**
- **Break deductions are configurable per shift**
- **Working hours are retrieved from database shift configuration**
- **Applicable days determine when shifts are active**
- **No break deduction on public holidays**

## Update Shift Assignment Feature Test Cases

### UT001 - Update Shift Assignment Page Access
- **Test ID**: UT001
- **Feature**: Update Shift Assignment
- **Test Type**: Access Control
- **Priority**: High
- **Description**: Verify that only HR and Plant Manager roles can access the Update Shift Assignment page
- **Preconditions**: User is logged in with different roles (HR, Plant Manager, Employee, Department Head, Super Admin)
- **Test Steps**: [x] Navigate to Update Shift Assignment page [x] Verify access based on role
- **Expected Results**: Only HR and Plant Manager can access, others get access denied

### UT002 - Employee List Loading and Grouping
- **Test ID**: UT002
- **Feature**: Employee List Display
- **Test Type**: Functional
- **Priority**: High
- **Description**: Verify that employees are loaded and grouped by department correctly
- **Preconditions**: User has access to Update Shift Assignment page
- **Test Steps**: [x] Load page [x] Verify employee list displays [x] Verify department grouping
- **Expected Results**: Employees grouped by department with expand/collapse functionality

### UT003 - Employee Selection and Bulk Operations
- **Test ID**: UT003
- **Feature**: Employee Selection
- **Test Type**: Functional
- **Priority**: High
- **Description**: Verify employee selection and bulk operations work correctly
- **Preconditions**: Employee list is loaded
- **Test Steps**: [x] Select individual employees [x] Select entire departments [x] Verify selection state
- **Expected Results**: Individual and bulk selection works, selection state maintained

### UT004 - Shift Assignment Modal
- **Test ID**: UT004
- **Feature**: Shift Assignment Modal
- **Test Type**: Functional
- **Priority**: High
- **Description**: Verify shift assignment modal opens and displays correctly
- **Preconditions**: Employees are selected
- **Test Steps**: [x] Click Update Shift button [x] Verify modal opens [x] Verify shift options display
- **Expected Results**: Modal opens with shift category and shift name options

### UT005 - Shift Assignment Process
- **Test ID**: UT005
- **Feature**: Shift Assignment
- **Test Type**: Functional
- **Priority**: High
- **Description**: Verify shift assignment process completes successfully
- **Preconditions**: Shift assignment modal is open
- **Test Steps**: [x] Select shift category and name [x] Confirm assignment [x] Verify success message
- **Expected Results**: Shift assignment successful, success message displayed

### UT006 - Error Handling
- **Test ID**: UT006
- **Feature**: Error Handling
- **Test Type**: Non-functional
- **Priority**: Medium
- **Description**: Verify error handling for failed shift assignments
- **Preconditions**: Shift assignment process initiated
- **Test Steps**: [x] Simulate network error [x] Verify error message [x] Verify user can retry
- **Expected Results**: Clear error message displayed, user can retry operation

### UT007 - Performance and Responsiveness
- **Test ID**: UT007
- **Feature**: Performance
- **Test Type**: Non-functional
- **Priority**: Medium
- **Description**: Verify page performance with large employee lists
- **Preconditions**: Large number of employees in system
- **Test Steps**: [x] Load page with 100+ employees [x] Verify loading time [x] Verify responsiveness
- **Expected Results**: Page loads within acceptable time, remains responsive during operations

## Break Deduction and Overtime Cap Test Cases

### FT100 - Overtime Break Deduction and Cap
- **Test ID**: FT100
- **Feature**: Break Deduction
- **Test Type**: Functional
- **Priority**: Critical
- **Description**: Verify break deduction logic works correctly for overtime requests
- **Preconditions**: Employee has active shift with break hours configured
- **Test Steps**: [x] Submit overtime request [x] Verify break deduction applied [x] Verify final hours calculation
- **Expected Results**: Break deduction applied correctly, final hours calculated accurately

## Test Execution Instructions

### Running Tests
```bash
npm test                    # Run all tests
npm test -- --watch        # Run tests in watch mode
npm test -- --coverage     # Run tests with coverage report
```

### Test Categories
- **Unit Tests**: Individual component and function testing
- **Integration Tests**: Component interaction testing
- **Critical Tests**: Essential functionality testing
- **Performance Tests**: Load and responsiveness testing

### Test Data
- Mock data available in `src/test/testHelpers.ts`
- Test database configurations in test environment
- Sample shift and employee data for testing scenarios

## Sentry Error Monitoring - QA Test Cases

- **SEN001 - Client Unhandled Error Captured**: Trigger a render error inside a component wrapped by `src/components/common/ErrorBoundary.tsx`. Expect: toast visible, error boundary fallback shown, event appears in Sentry with component stack.
- **SEN002 - Client Manual Capture**: Call `captureMessage('test-message', { scope: 'qa' })` from the console with `VITE_SENTRY_DSN` configured. Expect: message appears in Sentry with extras.
- **SEN003 - Edge Function Exception Capture**: Send malformed payload to `admin-password-reset` and to `get_daily_overtime_records` to trigger a server error. Expect: HTTP 4xx/5xx returned, event captured in Sentry with stack, route, and environment.