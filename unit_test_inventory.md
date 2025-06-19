# Unit Test Inventory

This document lists all unit tests created for the overtime management system components.

## Test Utilities

- `src/test/test-utils.tsx` - Custom render function that wraps components with necessary providers
- `src/test/setup.ts` - Test setup file with jest-dom matchers and common mocks

## Hook Tests

### useOvertimeFormState

- `should initialize with default values` - Verifies that the hook initializes state variables with correct default values
- `should update state values correctly` - Tests that all state setter functions update their respective values

### useOvertimeFormEffects

- `should load department employees when user is department head` - Verifies the hook loads employees from the correct department
- `should load all employees when user is not department head` - Tests that all employees are loaded for non-department head users
- `should update hours when shift changes` - Checks that hours are calculated correctly based on selected shift

### useOvertimeFormHandlers

- `handleEmployeeSelect should update employee id and name` - Tests the employee selection handler function
- `handleSubmit should submit request for department head` - Verifies the submit handler for department head users
- `handleCancel should navigate back when no onRequestSubmitted is provided` - Tests the cancel handler navigation
- `handleCancel should call onRequestSubmitted when provided` - Verifies the callback is used instead of navigation when provided

### useOvertimeForm

- `should return combined state and handlers` - Tests that the hook correctly combines state and handlers from dependency hooks

## Component Tests

### OvertimeForm

- `renders form with title when not in dialog` - Verifies the form renders correctly in standard mode
- `renders form without card wrapper when in dialog mode` - Tests that the form renders correctly in dialog mode
- `passes the correct props to FormContent` - Ensures props are passed correctly to child component
- `shows approval dialog when showVpApprovalDialog is true` - Verifies the dialog appears when needed

### EmployeeSelect

- `renders employee dropdown with correct label for managers` - Tests the component renders with manager-specific text
- `renders employee dropdown with correct label for regular employees` - Tests the component shows employee text
- `calls onEmployeeSelect with correct values when option selected` - Verifies the selection handler is called correctly

### OvertimeFormActions

- `renders cancel and submit buttons` - Tests that both buttons are rendered
- `shows loading state when isLoading is true` - Verifies the submit button shows loading state
- `calls onCancel when cancel button is clicked` - Tests that the cancel button calls the provided handler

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
2. **Mocking Dependencies** - External dependencies like context hooks are properly mocked
3. **Testing User Interactions** - User events like clicks and selections are tested
4. **Testing Component States** - Different component states (loading, success, etc.) are tested
5. **Testing Edge Cases** - Boundary conditions and special cases are covered
6. **Complete Component Testing** - All component features are tested, including accessibility attributes
7. **Clean Test Setup/Teardown** - Each test cleans up after itself
8. **Descriptive Test Names** - Test names clearly describe the behavior being tested

# Overtime Break Deduction and 8-Hour Cap – Unit Test Inventory

## Unit Tests
- Test: Last request that brings total to 8 hours is reduced by 0.75 hours.
- Test: Requests that would exceed 8 hours are blocked.
- Test: Both pending and approved requests are summed for all logic.
- Test: Confirmation modal and database reflect the deduction.
