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