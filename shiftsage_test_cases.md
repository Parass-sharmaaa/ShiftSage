# ✅ ShiftSage Test Case Suite – Role-Based QA Breakdown

This document defines **best-case, worst-case, and edge-case test scenarios** for all five authenticated roles in the ShiftSage Overtime Management App.

---

## 🟦 Role: App Owner

### ✅ Best Case Scenarios
1. **Login succeeds with valid credentials**
   - App Owner accesses dashboard directly.
2. **Company onboarding is completed with valid input**
   - All required fields: company name, contact email, industry, timezone.
   - Welcome email successfully sent via Resend API.
3. **User impersonation works as expected**
   - Impersonate a Department Head → UI switches to target role.
   - All actions executed are traceable to the impersonator.
4. **Analytics dashboard loads**
   - Shows total registered companies, usage stats, last activity.
   - All relevant charts are displayed and functional.
   - Dashboard/Home page cards display accurate and relevant data.
5. **No unauthorized access to internal company data (employee-level OT)**

### ❌ Worst Case Scenarios
1. **Onboarding fails with missing fields**
   - Missing contact email → Error "Email is required".
2. **Impersonation fails**
   - Invalid user ID or role mismatch → Error returned with log.
3. **Resend mail failure**
   - API timeout or invalid email format → Error log generated.
4. **Accessing company-specific settings (Plant threshold)**
   - Not allowed → should be greyed out or return 403 Forbidden.
5. **Attempting to access the Settings page is blocked or redirects appropriately.**

### 🧪 Edge Cases
1. **App Owner impersonates another App Owner**
   - Blocked or logged with elevated warning.
2. **Impersonation → takes action → logs out abruptly**
   - Trace chain must preserve session + log action origin.
3. **Partial company creation (abandoned onboarding)**
   - Clean rollback logic or draft-saving supported.

---

## 🟨 Role: Super Admin

### ✅ Best Case Scenarios
1. **Successful login and access to setup screen**
   - Can add new employees with department and contact info.
2. **Threshold update works correctly**
   - Default value: 104 → Changed to 120 → All new OT requests adapt.
3. **Approval of OT request > threshold**
   - Proper approval route detected and executed.
4. **Full analytics dashboard access**
   - All plants, departments, employees, trend reports.
5. **Export dump is accurate**
   - CSV/XLSX containing all relevant OT records.

### ❌ Worst Case Scenarios
1. **Approval attempt with invalid request ID**
   - Should return "Request Not Found" with error code.
2. **Threshold update with non-numeric value**
   - Should return validation error.
3. **Export requested while DB is empty**
   - Must return "No records available" not empty file.
4. **Tries to access App Owner features**
   - Should be forbidden by role guards.

### 🧪 Edge Cases
1. **Reject after previously approving a request**
   - Update history tracked and preserved.
2. **Threshold change during pending approvals**
   - All previously created requests should retain their original logic.
3. **Access blocked while being impersonated**
   - Admin cannot impersonate Super Admin → checked.

---

## 🟩 Role: HR

### ✅ Best Case Scenarios
1. **Login and view analytics by department**
   - Filter by time range, department, status.
2. **Export plant/department reports**
   - Monthly trends, top approvers, overtime violations.
3. **Download dump of all OT requests**

### ❌ Worst Case Scenarios
1. **Attempt to submit or approve OT**
   - Denied with appropriate UI and backend checks.
2. **Tries to update employee or config settings**
   - Action blocked and logged.
3. **Export while backend is unavailable**
   - Graceful fallback message, no crash.

### 🧪 Edge Cases
1. **Export extremely large filtered data**
   - Stress test on pagination & memory.
2. **Concurrent exports from different tabs**
   - Ensure no data corruption or locking issues.
3. **Access analytics for past inactive months**
   - Returns zero state appropriately.

---

## 🟫 Role: Plant Manager

### ✅ Best Case Scenarios
1. **Login and access employee overview**
   - View department-wise employees across plant.
2. **Submit new OT request**
   - All validations pass (employee, hours, date).
3. **Approve request ≤104 hours**
   - Approval reflected in request status and logs.
4. **Analytics + export access granted**

### ❌ Worst Case Scenarios
1. **Attempts to approve >104 hours**
   - System blocks and routes to Super Admin instead.
2. **Incomplete OT submission**
   - Error: "All fields required" returned.
3. **Approves already rejected request**
   - Action locked with status update.

### 🧪 Edge Cases
1. **Submits and approves same OT request**
   - Trace must log both actions or raise conflict.
2. **Requests multiple OT entries for same employee/day**
   - Handled with duplication prevention logic.
3. **Status race between Plant & Super Admin approvals**
   - Ensure priority enforcement and final status consistency.

---

## 🟥 Role: Department Head

### ✅ Best Case Scenarios
1. **Login and view department employees**
   - Restricted to own department.
2. **Raise OT request with accurate inputs**
   - If hours ≤104 → Plant Manager
   - If hours >104 → Super Admin
3. **Track approval status end-to-end**

### ❌ Worst Case Scenarios
1. **Missing employee or hour input**
   - Error returned with form highlight.
2. **Try to self-approve request**
   - Denied both in UI and backend validation.
3. **Repeated submission for same employee/date**
   - Handled with deduplication logic.

### 🧪 Edge Cases
1. **Submit on last day of month (timestamp test)**
2. **Post-submission, employee OT exceeds threshold**
   - Auto re-routing not supported → raise validation alert.
3. **Empty rejection reason on denied request**
   - Rejection reason must be mandatory.

---

## 🔁 System-Wide Functional Tests

- [ ] OT request full chain: Dept Head → Plant → Super Admin (threshold escalation)
- [ ] Threshold logic update vs legacy request preservation
- [ ] Audit logging: request source, approver, timestamps
- [ ] DB integrity: each request must log initiator + final status
- [ ] Impersonation actions traceable to true origin

---

## QA Test Cases for Lint Cleanup: src/utils/performanceUtils.ts

- **TC-ANALYTICS-UTILS-01:** Performance utility functions return correct results for valid input.
- **TC-ANALYTICS-UTILS-02:** Performance utility functions handle edge cases and invalid input gracefully.
- **TC-ANALYTICS-UTILS-03:** No console statements or unused variables present in production build.

*Linked to: Lint Cleanup: src/utils/performanceUtils.ts in functionality-breakdowns.md*

## QA Test Case Links for Lint Cleanup

### For src/utils/performanceUtils.ts
- **TC-ANALYTICS-UTILS-01:** Performance utility functions return correct results for valid input.
- **TC-ANALYTICS-UTILS-02:** Performance utility functions handle edge cases and invalid input gracefully.
- **TC-ANALYTICS-UTILS-03:** No console statements or unused variables present in production build.

### For src/components/analytics/LineChartCard.tsx
- **TC-ANALYTICS-LINECHART-01:** LineChartCard renders correctly with valid data.
- **TC-ANALYTICS-LINECHART-02:** LineChartCard handles empty or malformed data gracefully.
- **TC-ANALYTICS-LINECHART-03:** No console statements or unused variables present in production build.

## Linked Test Cases for Lint Cleanup

### src/utils/performanceUtils.ts
- TC-LINT-PERFUTILS-01: Ensure no console statements exist in performanceUtils.ts
- TC-LINT-PERFUTILS-02: Ensure no unused variables exist in performanceUtils.ts
- TC-LINT-PERFUTILS-03: Verify all logic remains unchanged after lint cleanup in performanceUtils.ts

### src/components/analytics/LineChartCard.tsx
- TC-ANALYTICS-LINECHART-01: Ensure no unused variables or imports in LineChartCard.tsx
- TC-ANALYTICS-LINECHART-02: Ensure no 'any' types remain in LineChartCard.tsx
- TC-ANALYTICS-LINECHART-03: Verify all logic remains unchanged after lint cleanup in LineChartCard.tsx

## Test Cases for Lint Cleanup - performanceUtils
- **TC-LINT-PERFUTILS-01:** Verify no console statements exist in src/utils/performanceUtils.ts
- **TC-LINT-PERFUTILS-02:** Verify no unused variables exist in src/utils/performanceUtils.ts
- **TC-LINT-PERFUTILS-03:** Verify all logic remains unchanged after lint cleanup in src/utils/performanceUtils.ts

## Test Cases for Lint Cleanup - LineChartCard
- **TC-ANALYTICS-LINECHART-01:** Verify no unused variables or imports exist in src/components/analytics/LineChartCard.tsx
- **TC-ANALYTICS-LINECHART-02:** Verify no 'any' types remain in src/components/analytics/LineChartCard.tsx
- **TC-ANALYTICS-LINECHART-03:** Verify all logic remains unchanged after lint cleanup in src/components/analytics/LineChartCard.tsx

## Test Case: TC-LINT-PERFUTILS-01
- **Description:** Confirm that src/utils/performanceUtils.ts contains no console statements.
- **Steps:**
  1. Open src/utils/performanceUtils.ts
  2. Search for any console.* statements
  3. Confirm none exist
- **Expected Result:** No console statements present

## Test Case: TC-LINT-PERFUTILS-02
- **Description:** Confirm that src/utils/performanceUtils.ts contains no unused variables.
- **Steps:**
  1. Run linter on src/utils/performanceUtils.ts
  2. Check for unused variable warnings
- **Expected Result:** No unused variable warnings

## Test Case: TC-LINT-PERFUTILS-03
- **Description:** Confirm that logic in src/utils/performanceUtils.ts is unchanged after lint cleanup.
- **Steps:**
  1. Run all relevant unit/integration tests for performanceUtils
  2. Compare results to pre-cleanup baseline
- **Expected Result:** All tests pass, no logic regression

## Test Case: TC-LINT-LINECHARTCARD-01
- **Description:** Confirm that src/components/analytics/LineChartCard.tsx contains no unused variables or imports.
- **Steps:**
  1. Open src/components/analytics/LineChartCard.tsx
  2. Search for unused variables/imports
  3. Run linter on the file
- **Expected Result:** No unused variable/import warnings

## Test Case: TC-LINT-LINECHARTCARD-02
- **Description:** Confirm that all 'any' types in src/components/analytics/LineChartCard.tsx are replaced with 'unknown' or more specific types.
- **Steps:**
  1. Open src/components/analytics/LineChartCard.tsx
  2. Search for 'any' type usage
- **Expected Result:** No 'any' types present

## Test Case: TC-LINT-LINECHARTCARD-03
- **Description:** Confirm that logic in src/components/analytics/LineChartCard.tsx is unchanged after lint cleanup.
- **Steps:**
  1. Run all relevant unit/integration tests for LineChartCard
  2. Compare results to pre-cleanup baseline
- **Expected Result:** All tests pass, no logic regression

## Linked Test Cases for Audit Page - Monthly Tab
- [x] Test: Each employee appears in a separate row for each month with correct aggregated hours (QA: Audit Monthly Tab)
- [x] Test: CSV export for monthly tab matches the table (one row per employee per month)
- [x] Test: Search and pagination work correctly for flattened monthly data
