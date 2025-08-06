# Unit Test Inventory

## Overview
Comprehensive unit test inventory for ShiftSage Overtime Management System components.

## Test Utilities

- `src/test/test-utils.tsx` - Custom render function with necessary providers
- `src/test/setup.ts` - Test setup with jest-dom matchers and common mocks

## Hook Tests

### useOvertimeFormState
- `should initialize with default values` - Verifies hook initializes state variables correctly
- `should update state values correctly` - Tests all state setter functions update their values

### useOvertimeFormEffects
- `should load department employees when user is department head` - Verifies correct employee loading
- `should load all employees when user is not department head` - Tests all employees loaded for non-department head users
- `should update hours when shift changes` - Checks hours calculated correctly based on selected shift

### useOvertimeFormHandlers
- `handleEmployeeSelect should update employee id and name` - Tests employee selection handler
- `handleSubmit should submit request for department head` - Verifies submit handler for department head users
- `handleCancel should navigate back when no onRequestSubmitted is provided` - Tests cancel handler navigation
- `handleCancel should call onRequestSubmitted when provided` - Verifies callback used instead of navigation

### useOvertimeForm
- `should return combined state and handlers` - Tests hook correctly combines state and handlers

## Component Tests

### OvertimeForm
- `renders form with title when not in dialog` - Verifies form renders correctly in standard mode
- `renders form without card wrapper when in dialog mode` - Tests form renders correctly in dialog mode
- `passes the correct props to FormContent` - Ensures props passed correctly to child component
- `shows approval dialog when showVpApprovalDialog is true` - Verifies dialog appears when needed

### EmployeeSelect
- `renders employee dropdown with correct label for managers` - Tests component renders with manager-specific text
- `renders employee dropdown with correct label for regular employees` - Tests component shows employee text
- `calls onEmployeeSelect with correct values when option selected` - Verifies selection handler called correctly

### OvertimeFormActions
- `renders cancel and submit buttons` - Tests both buttons are rendered
- `shows loading state when isLoading is true` - Verifies submit button shows loading state
- `calls onCancel when cancel button is clicked` - Tests cancel button calls provided handler

## Test Coverage Goals

- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

## Test Commands

- Run all tests: `npm test`
- Run tests with coverage: `npm test -- --coverage`
- Run tests in watch mode: `npm test -- --watch`

## Best Practices Enforced

1. **Isolated Testing** - Each test focuses on one specific behavior
2. **Mocking Dependencies** - External dependencies properly mocked
3. **Testing User Interactions** - User events like clicks and selections tested
4. **Testing Component States** - Different component states (loading, success, etc.) tested
5. **Testing Edge Cases** - Boundary conditions and special cases covered
6. **Complete Component Testing** - All component features tested, including accessibility
7. **Clean Test Setup/Teardown** - Each test cleans up after itself
8. **Descriptive Test Names** - Test names clearly describe behavior being tested

## Overtime Break Deduction and 8-Hour Cap – Unit Test Inventory

### Unit Tests
- Test: Last request that brings total to 8 hours is reduced by 0.75 hours
- Test: Requests that would exceed 8 hours are blocked
- Test: Both pending and approved requests are summed for all logic
- Test: Confirmation modal and database reflect the deduction
