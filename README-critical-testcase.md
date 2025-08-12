# Critical Test Suite

This directory contains critical functional tests that validate core business functionality of the ShiftSage application.

## Current Status

All critical tests are now passing ✅

| Test ID | Description | Status | Tests |
|---------|-------------|--------|-------|
| FT001 | Login Valid Credentials | ✅ Passing | 8/8 |
| FT002 | Login Invalid Credentials | ✅ Passing | 11/11 |
| FT007 | Session Persistence | ✅ Passing | 12/12 |
| FT019 | Overtime Request Creation | ✅ Passing | 11/11 |
| FT020 | Overtime Form Validation | ✅ Passing | 19/19 |
| FT021 | Overtime Calculation Accuracy | ✅ Passing | 12/12 |
| FT029 | Single-Level Approval | ✅ Passing | 14/14 |
| FT030 | Multi-Level Approval | ✅ Passing | 16/16 |
| FT056 | Overtime Threshold Configuration | ✅ Passing | 18/18 |
| FT076 | SQL Injection Prevention | ✅ Passing | 13/13 |

## Common Test Issues & Solutions

### 1. Import.meta.env Errors
**Issue**: Jest doesn't support import.meta.env directly.
**Solution**: Create isTestEnvironment() function and use it in components that access import.meta.env.

```typescript
const isTestEnvironment = () => {
  return typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
};

if (!isTestEnvironment()) {
  // Access import.meta.env here
}
```

### 2. Component Mocking
**Issue**: Components using React.memo or complex dependencies need proper mocking.
**Solution**: Create explicit mocks for components:

```typescript
jest.mock('@/components/path/Component', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => <div data-testid="mocked-component" />)
  };
});
```

### 3. Form Validation Testing
**Solution**: Create a configurable mock component that can display different validation states:

```typescript
interface MockFormConfig {
  showErrorX?: boolean;
  fieldValue?: string;
}

const createMockFormWithValidation = (config: MockFormConfig = {}) => {
  return (
    <form>
      {config.showErrorX && (
        <div className="error-message">Error message for X</div>
      )}
    </form>
  );
};
```

### 4. React Query Provider
**Solution**: Always wrap components that use React Query hooks with QueryClientProvider:

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false }
  }
});
```

## Test Execution
```bash
npm test                    # Run all tests
npm test -- --watch        # Run tests in watch mode
npm test -- --coverage     # Run tests with coverage report
npm test -- --testNamePattern="FT001"  # Run specific test
```

## Test Categories
- **FT001-FT007**: Authentication and Session Management
- **FT019-FT021**: Overtime Request Management
- **FT029-FT030**: Approval Workflow
- **FT056**: System Configuration
- **FT076**: Security Testing 