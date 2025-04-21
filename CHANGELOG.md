# Changelog

## 2025-04-21

### Major Updates
- Fixed all TypeScript duplicate identifier errors in `EmployeeSelect` and related form components.
- Ensured all required props are passed and strictly typed between `FormContent`, `EmployeeSelect`, and other form modules.
- Updated all test files to use robust selectors (`getByTestId`, `getByRole`) and added missing/dummy tests to empty test suites.
- Refactored all test imports for `useOvertime` and `useAuth` to use correct paths and file locations.
- Added global jest-dom matcher support by updating `tsconfig.json` and adding a `jest-dom.d.ts` type declaration.
- Added `data-testid="overtime-form"` to main form for reliable test selection.
- Updated `OvertimeFormActions` and related tests to use accessible button roles.
- Fixed all prop and type errors in test mocks and hooks.

### Minor Updates
- Cleaned up code for readability and maintainability.
- Improved error handling and test reliability.
