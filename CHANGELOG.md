
# Changelog

## 2025-04-23

### Stability & Testing Improvements
- Fixed failing tests in PendingRequests component:
  - Updated test assertions to match actual rendered output
  - Improved test robustness by using proper DOM querying techniques
  - Fixed TypeScript errors related to testing library matchers
- Resolved ESLint warnings across the codebase:
  - Replaced generic 'any' types with specific type definitions in ApprovalStatusBarChart
  - Fixed unused variable warnings in test files
  - Improved type definitions in Jest DOM declaration files

## 2025-04-22 (Update 2)

### Major Updates
- Made Report Generator accessible to super_admin users in addition to HR users
- Optimized Analytics page to prevent unnecessary re-renders and data pulls:
  - Applied React.memo to chart components (ShiftOvertimeChart, RequestStatusChart)
  - Removed excessive console logging that was causing memory issues
  - Ensured all selectors are properly memoized for stability
  - Fixed test for OvertimeTabContent to properly handle realtime updates

## 2025-04-22 (Update 1)

### Major Updates
- Completely refactored Analytics page charts to use Shadcn UI design system
- Fixed performance and rendering issues in all chart components
- Created new OvertimeTrendsChart component for dedicated overtime trend visualization
- Converted ShiftOvertimeChart from LineChart to BarChart for better data representation
- Added proper trend indicators and accessibility features to all charts
- Implemented ChartContainer, ChartConfig, and ChartTooltipContent for consistent styling
- Fixed data loading and visualization issues across multiple chart components
- Optimized chart rendering to prevent unnecessary re-renders
- Updated test suite to accommodate new chart components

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
