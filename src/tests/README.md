# ShiftSage Test Suite Organization

This document outlines the organization and cleanup strategy for the ShiftSage test suite.

## Directory Structure

- `src/tests/critical/`: Contains critical functional tests as defined in `Critical Testcases.md`
- `src/tests/unit/`: Contains unit tests for specific components and utilities
- `src/tests/helpers/`: Contains test utilities and helpers

## Test Cleanup Strategy

The test suite has been cleaned up to focus on critical test cases defined in `Critical Testcases.md`. Each critical test case has a corresponding test file in the `src/tests/critical/` directory with the naming convention `FT<ID>-<Description>.test.tsx`.

### Critical Test Files

| Test File | Description | FT-ID |
|-----------|-------------|-------|
| `FT001-LoginValidCredentials.test.tsx` | Tests login with valid credentials for all user roles | FT-001 |
| `FT002-LoginInvalidCredentials.test.tsx` | Tests login failure with invalid credentials | FT-002 |
| `FT007-SessionPersistence.test.tsx` | Tests Supabase session persistence across browser sessions | FT-007 |
| `FT019-OvertimeRequestCreation.test.tsx` | Tests overtime request creation with valid data | FT-019 |
| `FT020-OvertimeFormValidation.test.tsx` | Tests overtime request form validation | FT-020 |
| `FT021-OvertimeCalculationAccuracy.test.tsx` | Tests overtime calculation accuracy | FT-021 |
| `FT029-SingleLevelApproval.test.tsx` | Tests approval workflow for requests below threshold | FT-029 |
| `FT030-MultiLevelApproval.test.tsx` | Tests approval workflow for requests above threshold | FT-030 |
| `FT056-OvertimeThresholdConfiguration.test.tsx` | Tests overtime threshold configuration | FT-056 |
| `FT076-SQLInjectionPrevention.test.tsx` | Tests SQL injection prevention | FT-076 |

### Non-Critical Tests

Some non-critical tests have been kept for functionality that is not covered by the critical test cases. These tests are marked with a comment at the top of the file indicating that they are non-critical but should be kept.

| Test File | Description | Reason for Keeping |
|-----------|-------------|-------------------|
| `src/tests/unit/rbac/RoleAccess.test.tsx` | Tests role-based access control | Core security feature not covered by critical tests |
| `src/tests/EmployeeOvertimeAnalytics.test.tsx` | Tests analytics functionality | Analytics features not covered by critical tests |
| `src/tests/supabase-helpers.test.ts` | Tests Supabase utility functions | Core utilities used throughout the app |

### Deprecated Tests

Tests that duplicate functionality already covered by critical test cases have been deprecated. These files are kept for reference but are marked with a comment at the top of the file indicating that they are deprecated and should not be used.

| Deprecated Test File | Replaced By |
|---------------------|-------------|
| `src/tests/unit/auth/Login.test.tsx` | `FT001-LoginValidCredentials.test.tsx` and `FT002-LoginInvalidCredentials.test.tsx` |
| `src/tests/unit/auth/SessionManagement.test.tsx` | `FT007-SessionPersistence.test.tsx` |
| `src/tests/PendingRequests.test.tsx` | `FT029-SingleLevelApproval.test.tsx` and `FT030-MultiLevelApproval.test.tsx` |

## Test Utilities

Common test utilities and mocks are available in the `src/tests/helpers/` directory. These utilities can be used across test files to reduce duplication and improve maintainability.

| Utility File | Description |
|-------------|-------------|
| `src/tests/helpers/testUtils.ts` | Common mock factories for user profiles, auth context, and overtime context |
| `src/tests/helpers/renderWithProviders.tsx` | Utility for rendering components with all required providers |

## Running Tests

To run all tests:

```bash
npm test
```

To run only critical tests:

```bash
npm test -- --testPathPattern=src/tests/critical
```

To run a specific test file:

```bash
npm test -- <test-file-path>
```

## Adding New Tests

When adding new tests, follow these guidelines:

1. Check if the functionality is already covered by an existing critical test case.
2. If it is, add your test to the corresponding critical test file.
3. If it's not, consider whether it should be a critical test case. If so, add it to `Critical Testcases.md` and create a new critical test file.
4. If it's not a critical test case, add it to the appropriate unit test directory and mark it as non-critical.
5. Use the test utilities in `src/tests/helpers/` to reduce duplication.
6. Follow the consistent patterns established in the existing tests.

## Best Practices

1. Keep tests focused and concise.
2. Use descriptive test names that clearly indicate what's being tested.
3. Group related tests using `describe` blocks.
4. Use the test utilities to reduce duplication.
5. Ensure tests are isolated and don't depend on the state of other tests.
6. Mock external dependencies to ensure tests are reliable and fast.
7. Test both success and failure cases.
8. Test edge cases and boundary conditions.
9. Keep test files organized and maintainable.
10. Document any non-obvious test setup or assertions. 