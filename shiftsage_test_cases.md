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

# ShiftSage Functional Test Cases

## 1. Authentication and Access Control

### 1.1 Login Flow
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 1.1.1 | Login with valid credentials | Any | User should be authenticated and redirected to appropriate dashboard based on role | N/A |
| 1.1.2 | Login with invalid credentials | Any | Error message should be displayed | Multiple failed attempts should not lock account |
| 1.1.3 | Login timeout | Any | Session should expire after inactivity period | User should be redirected to login page with appropriate message |
| 1.1.4 | Verify remember me functionality | Any | User should remain logged in across browser sessions if enabled | N/A |

### 1.2 Role-Based Access Control
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 1.2.1 | Access employee dashboard | Employee | Should see personal overtime records and request form | Should not see approval options or other employees' data |
| 1.2.2 | Access supervisor dashboard | Department Head | Should see department employees' overtime records and approval options | Should only see data for assigned department(s) |
| 1.2.3 | Access HR dashboard | HR | Should see all employees' overtime records and approval options | Should see data across all departments |
| 1.2.4 | Access admin dashboard | Admin | Should see all data and configuration options | Should have access to all features |
| 1.2.5 | Access plant manager dashboard | Plant Manager | Should see all department data with approval options below threshold | Should not see approval options for requests above threshold |
| 1.2.6 | Attempt to access unauthorized page | Any | Should be redirected to appropriate dashboard with error message | Direct URL access attempts should be blocked |
| 1.2.7 | Multi-department access | Department Head with multiple departments | Should see data for all assigned departments | Department filter should show all assigned departments |

## 2. Employee Management

### 2.1 Employee Listing and Filtering
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 2.1.1 | View employee list | HR, Admin | Should see paginated list of all employees | N/A |
| 2.1.2 | View department employees | Department Head | Should see only employees in assigned department(s) | N/A |
| 2.1.3 | Filter employees by department | HR, Admin, Department Head | Should see only employees in selected department | Department Head should only see assignable departments |
| 2.1.4 | Filter employees by status | HR, Admin | Should see only employees with selected status | N/A |
| 2.1.5 | Search for employee by name | HR, Admin, Department Head | Should see matching employees | Partial name matches should work |
| 2.1.6 | Search for employee by email | HR, Admin, Department Head | Should see matching employees | Partial email matches should work |
| 2.1.7 | Sort employee list | HR, Admin, Department Head | List should sort by selected column | N/A |

### 2.2 Employee Creation
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 2.2.1 | Create employee with valid data | HR, Admin | Employee should be created and appear in list | Email confirmation should be sent |
| 2.2.2 | Create employee with invalid email | HR, Admin | Error message should be displayed | Non-company domain emails should be rejected if configured |
| 2.2.3 | Create employee with missing required fields | HR, Admin | Error message should be displayed | Form should highlight missing fields |
| 2.2.4 | Create employee with duplicate email | HR, Admin | Error message should be displayed | N/A |
| 2.2.5 | Department selection during creation | HR, Admin | Should see all departments in dropdown | Department loading timeout should show error after 10 seconds |
| 2.2.6 | Shift selection during creation | HR, Admin | Should see all shifts in dropdown | Shift loading timeout should show error after 10 seconds |

### 2.3 Employee Editing
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 2.3.1 | Edit employee details | HR, Admin | Changes should be saved and reflected in list | N/A |
| 2.3.2 | Change employee department | HR, Admin | Department change should be saved | Historical overtime requests should remain with original department |
| 2.3.3 | Change employee status | HR, Admin | Status change should be saved | Inactive employees should not be able to submit new requests |
| 2.3.4 | Change employee role | Admin | Role change should be saved | Department Head role should prompt for department selection |
| 2.3.5 | Edit employee with invalid data | HR, Admin | Error message should be displayed | Form should prevent submission |

## 3. Overtime Request Management

### 3.1 Employee Dropdown (Server-Side Pagination and Search)
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 3.1.1 | Open employee dropdown | HR, Admin, Department Head | Should load first page of employees (50) | Should show loading indicator while fetching |
| 3.1.2 | Scroll employee dropdown | HR, Admin, Department Head | Should load next page of employees | Should show loading indicator at bottom while fetching |
| 3.1.3 | Search for employee by name | HR, Admin, Department Head | Should show matching employees via server-side filtering | Search should work with partial first or last name |
| 3.1.4 | Search for employee by email | HR, Admin, Department Head | Should show matching employees via server-side filtering | Search should work with partial email |
| 3.1.5 | Search with no results | HR, Admin, Department Head | Should show "No employees found" message | N/A |
| 3.1.6 | Department filtering in dropdown | HR, Admin, Department Head | Should show employees grouped by department | Should show department counts |
| 3.1.7 | Load all 262+ employees | HR, Admin | Should be able to access all employees via pagination | Large employee lists should not cause performance issues |
| 3.1.8 | Dropdown search debounce | HR, Admin, Department Head | Search should only trigger after typing stops (300-500ms) | Rapid typing should not cause excessive API calls |

### 3.2 Overtime Request Creation
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 3.2.1 | Create request with valid data (self) | Employee | Request should be created with "pending" status | N/A |
| 3.2.2 | Create request with valid data (for other) | HR, Admin, Department Head | Request should be created with "pending" status | Department Head should only create for department employees |
| 3.2.3 | Create request with past date | Any | Error message should be displayed | Form should prevent selection of past dates |
| 3.2.4 | Create request with invalid time range | Any | Error message should be displayed | End time must be after start time |
| 3.2.5 | Create request with missing reason | Any | Error message should be displayed | Form should highlight missing field |
| 3.2.6 | Create request with overtime < 30 minutes | Any | Error message should be displayed | Form should enforce minimum overtime duration |
| 3.2.7 | Create request with overtime > 24 hours | Any | Error message should be displayed | Form should enforce maximum overtime duration |
| 3.2.8 | Create request for same day with past time | Any | Error message should be displayed | Form should validate times for current day requests |
| 3.2.9 | Create request spanning midnight | Any | Request should calculate hours correctly across days | Overnight shifts should calculate total hours properly |
| 3.2.10 | Create request above threshold | Any | Request should be created with proper status for VP approval | Request should be marked for additional approval |

### 3.3 Overtime Request Listing and Filtering
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 3.3.1 | View personal requests | Employee | Should see only own requests | N/A |
| 3.3.2 | View department requests | Department Head | Should see requests from department employees | Multi-department heads should see all assigned departments |
| 3.3.3 | View all requests | HR, Admin | Should see requests from all employees | N/A |
| 3.3.4 | Filter requests by status | Any | Should see only requests with selected status | N/A |
| 3.3.5 | Filter requests by date range | Any | Should see only requests within selected date range | N/A |
| 3.3.6 | Filter requests by department | HR, Admin | Should see only requests from selected department | N/A |
| 3.3.7 | Search requests by employee name | HR, Admin, Department Head | Should see matching requests | Department Head should only see department employees |
| 3.3.8 | Sort request list | Any | List should sort by selected column | N/A |

### 3.4 Approval Workflow
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 3.4.1 | Approve request (below threshold) | Department Head, HR, Admin | Request status should change to "approved" | UI should update without refresh |
| 3.4.2 | Approve request (above threshold, first level) | Department Head | Request status should change to "pending_vp_approval" | UI should update without refresh |
| 3.4.3 | Approve request (above threshold, second level) | Plant Manager, Admin | Request status should change to "approved" | UI should update without refresh |
| 3.4.4 | Reject request | Department Head, HR, Plant Manager, Admin | Request status should change to "rejected" | UI should update without refresh |
| 3.4.5 | Approve request with comment | Any approver | Comment should be saved with approval | N/A |
| 3.4.6 | Reject request with comment | Any approver | Comment should be saved with rejection | Comment should be required for rejection |
| 3.4.7 | Department Head attempts to approve own request | Department Head | System should prevent self-approval | Error message should be displayed |
| 3.4.8 | Department Head attempts to approve request above threshold | Department Head | Request should move to "pending_vp_approval" not "approved" | N/A |
| 3.4.9 | Batch approve multiple requests | HR, Admin | All selected requests should be approved | UI should update without refresh |
| 3.4.10 | Batch reject multiple requests | HR, Admin | All selected requests should be rejected | Comment should apply to all rejected requests |

### 3.5 Notifications
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 3.5.1 | Request status change notification | Employee | Should receive notification when request status changes | Notification should include request details and new status |
| 3.5.2 | New request notification | Department Head | Should receive notification for new requests from department | N/A |
| 3.5.3 | Pending VP approval notification | Plant Manager, Admin | Should receive notification for requests requiring VP approval | N/A |
| 3.5.4 | Notification when request is commented on | Request owner | Should receive notification when comment is added | N/A |
| 3.5.5 | Notification display on login | Any | Should see unread notifications on login | N/A |
| 3.5.6 | Notification mark as read | Any | Notification should be marked as read when clicked | N/A |

## 4. Dashboard and Analytics

### 4.1 Dashboard Metrics
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 4.1.1 | Total Requests (Month) card | Any | Should show correct count of all requests in current month | Count should reset at month start |
| 4.1.2 | Pending Approval card | Any | Should show correct count of pending requests | Department Head should only see department counts |
| 4.1.3 | Approval Rate (Month) card | Any | Should show correct percentage of approved requests | Should handle division by zero when no requests |
| 4.1.4 | Overtime Hours (Month) card | Any | Should show correct sum of approved hours | Should only count approved requests |
| 4.1.5 | Week-on-Week Trend card | Any | Should show correct percentage change | Should handle zero hours in previous week |
| 4.1.6 | Dashboard metrics for Department Head | Department Head | Should only show metrics for assigned department(s) | Multi-department heads should see combined metrics |
| 4.1.7 | Dashboard refresh | Any | Metrics should update on manual refresh | Metrics should match database values |
| 4.1.8 | Dashboard card tooltips | Any | Tooltips should explain metric calculations | Tooltips should be accessible |

### 4.2 Analytics and Reports
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 4.2.1 | Daily Overtime Summary report | HR, Admin | Should show correct overtime data by day | Should handle days with no data |
| 4.2.2 | Department Allocation report | HR, Admin | Should show correct data by department | Should handle departments with no data |
| 4.2.3 | Department Comparison chart (Hours view) | HR, Admin | Should show correct hours by department | Department Head should only see assigned department(s) |
| 4.2.4 | Department Comparison chart (Per Employee view) | HR, Admin | Should show correct average per employee | Should handle departments with zero employees |
| 4.2.5 | Monthly Overtime chart | HR, Admin | Should show correct monthly trends | Should handle months with no data |
| 4.2.6 | Approval Status chart | HR, Admin | Should show correct approval metrics | Should handle zero requests |
| 4.2.7 | Report date range filter | HR, Admin | Reports should update based on selected range | N/A |
| 4.2.8 | Report department filter | HR, Admin | Reports should update based on selected department | Department Head should only see assigned department(s) |
| 4.2.9 | Export report to PDF | HR, Admin | PDF should contain correct report data | PDF should maintain chart and table formatting |
| 4.2.10 | Export report to CSV | HR, Admin | CSV should contain correct report data | CSV should include all table columns |

## 5. Settings and Configuration

### 5.1 Company Settings
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 5.1.1 | Update company name | Admin | Name should be updated | N/A |
| 5.1.2 | Update company email domains | Admin | Email domains should be updated | New domains should be enforced for new employees |
| 5.1.3 | Update company address | Admin | Address should be updated | N/A |
| 5.1.4 | Update week start day | Admin | Week start day should be updated | Analytics should reflect new week start day |
| 5.1.5 | Update overtime threshold | Admin | Threshold should be updated | New threshold should apply to new requests only |
| 5.1.6 | Save settings with form validation | Admin | Form should validate inputs | Invalid inputs should show error messages |
| 5.1.7 | Form values update when defaultValues change | Admin | Form should update with new values | Form should not reset user edits during typing |

### 5.2 Department Management
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 5.2.1 | Create department | Admin | Department should be created | N/A |
| 5.2.2 | Edit department | Admin | Department should be updated | Employees in department should reflect change |
| 5.2.3 | Delete department | Admin | Department should be soft-deleted (is_del = 'Y') | Employees in department should be handled |
| 5.2.4 | Department loading timeout | Admin | Error should show after 10 seconds | UI should not remain in loading state |
| 5.2.5 | Create department with existing name | Admin | Error message should be displayed | N/A |

### 5.3 Shift Management
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 5.3.1 | Create shift | Admin | Shift should be created | N/A |
| 5.3.2 | Edit shift | Admin | Shift should be updated | Employees with shift should reflect change |
| 5.3.3 | Delete shift | Admin | Shift should be soft-deleted (is_del = 'Y') | Employees with shift should be handled |
| 5.3.4 | Shift loading timeout | Admin | Error should show after 10 seconds | UI should not remain in loading state |
| 5.3.5 | Create shift with existing name | Admin | Error message should be displayed | N/A |

## 6. User Profile and Preferences

### 6.1 User Profile
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 6.1.1 | View personal profile | Any | Should see personal profile details | N/A |
| 6.1.2 | Update personal details | Any | Details should be updated | N/A |
| 6.1.3 | Change password | Any | Password should be changed | Old password should be required |
| 6.1.4 | Update with invalid data | Any | Error message should be displayed | Form should prevent submission |

### 6.2 UI Preferences
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 6.2.1 | Toggle dark mode | Any | UI should switch to dark mode | Setting should persist across sessions |
| 6.2.2 | Resize window to mobile view | Any | UI should adapt to mobile layout | All features should remain accessible |
| 6.2.3 | Searchable dropdown functionality | Any | Should be able to search in dropdown | Dropdown should be scrollable with max height |
| 6.2.4 | Dropdown scroll performance | Any | Scrolling should be smooth | Large lists should not cause performance issues |

## 7. Error Handling and Edge Cases

### 7.1 Network and Server Errors
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 7.1.1 | API request timeout | Any | Error message should be displayed | UI should not remain in loading state |
| 7.1.2 | Server error response | Any | Error message should be displayed | UI should remain usable |
| 7.1.3 | Offline mode | Any | Appropriate message should be displayed | Some cached data should be available |
| 7.1.4 | Reconnect after network loss | Any | App should recover and refresh data | N/A |

### 7.2 Data Validation
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 7.2.1 | Form submission with invalid data | Any | Validation errors should be displayed | Form should not submit |
| 7.2.2 | SQL injection attempt | Any | Input should be sanitized | Security measures should prevent attack |
| 7.2.3 | XSS attempt | Any | Input should be escaped | Security measures should prevent attack |
| 7.2.4 | Very long input text | Any | UI should handle long text gracefully | Text should be truncated or wrapped as appropriate |

### 7.3 Performance Edge Cases
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 7.3.1 | Large data set in tables | HR, Admin | Tables should paginate and remain performant | Sorting and filtering should work efficiently |
| 7.3.2 | Many simultaneous requests | HR, Admin | System should handle concurrent operations | No race conditions or data corruption |
| 7.3.3 | Memory usage over time | Any | App should not have memory leaks | Performance should not degrade with extended use |

## 8. Accessibility

### 8.1 Keyboard Navigation
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 8.1.1 | Tab navigation through UI | Any | All interactive elements should be reachable | Tab order should be logical |
| 8.1.2 | Keyboard shortcuts | Any | Shortcuts should work as expected | Shortcuts should not conflict with browser |
| 8.1.3 | Form submission via keyboard | Any | Enter key should submit forms | N/A |
| 8.1.4 | Dialog navigation and close | Any | Escape key should close dialogs | Focus should return to triggering element |

### 8.2 Screen Reader Compatibility
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 8.2.1 | ARIA attributes on interactive elements | Any | Elements should have appropriate ARIA roles | Dialog should have proper aria-describedby |
| 8.2.2 | Image alternative text | Any | Images should have alt text | Decorative images should have empty alt |
| 8.2.3 | Form field labels | Any | All form fields should have labels | Error messages should be announced |
| 8.2.4 | Table headers and captions | Any | Tables should have proper semantic structure | N/A |

### 8.3 Color and Contrast
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 8.3.1 | Text contrast in light mode | Any | Text should have sufficient contrast | N/A |
| 8.3.2 | Text contrast in dark mode | Any | Text should have sufficient contrast | N/A |
| 8.3.3 | Color-based information | Any | Information should not rely solely on color | Status indicators should use text and color |

## 9. Integration and API Tests

### 9.1 API Endpoints
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 9.1.1 | Get employees endpoint | HR, Admin, Department Head | Should return employees based on role access | Pagination should work correctly |
| 9.1.2 | Get overtime requests endpoint | Any | Should return requests based on role access | Filtering should work correctly |
| 9.1.3 | Create overtime request endpoint | Any | Should create request with correct data | Validation should work correctly |
| 9.1.4 | Update request status endpoint | Department Head, HR, Admin | Should update status correctly | Authorization should be enforced |
| 9.1.5 | Get analytics data endpoint | HR, Admin, Department Head | Should return correct analytics data | Data should respect role access |

### 9.2 Third-Party Integrations
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 9.2.1 | Supabase authentication | Any | Authentication should work correctly | Token refresh should work correctly |
| 9.2.2 | Email notifications | Any | Emails should be sent and delivered | HTML and plain text versions should be correct |
| 9.2.3 | PDF generation | HR, Admin | PDFs should be generated correctly | Large reports should not cause timeout |

## 10. Mobile Experience

### 10.1 Responsive Design
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 10.1.1 | Dashboard on mobile | Any | Layout should adapt to mobile screen | Cards should stack vertically |
| 10.1.2 | Tables on mobile | Any | Tables should be scrollable or adaptive | Column visibility should prioritize important data |
| 10.1.3 | Forms on mobile | Any | Forms should be usable on small screens | Input fields should be appropriately sized |
| 10.1.4 | Dialogs on mobile | Any | Dialogs should be properly sized | Content should be scrollable if needed |
| 10.1.5 | Navigation on mobile | Any | Menu should be accessible via hamburger icon | All pages should be reachable |

### 10.2 Touch Interaction
| ID | Test Case | User Role | Expected Result | Edge Cases |
|----|-----------|-----------|-----------------|------------|
| 10.2.1 | Touch targets | Any | Buttons and controls should be large enough | No accidental touches of adjacent elements |
| 10.2.2 | Swipe gestures | Any | Swipe should work for supported interactions | N/A |
| 10.2.3 | Pinch zoom | Any | Pinch zoom should not break layout | N/A |
| 10.2.4 | Touch scrolling | Any | Scrolling should be smooth | Long lists should not cause performance issues |

## Test Prioritization Guide

### Critical Path Tests (Must Pass for Release)
- All Authentication tests (1.1.x, 1.2.x)
- Overtime Request Creation (3.2.1, 3.2.2)
- Approval Workflow core tests (3.4.1 - 3.4.6)
- Dashboard Metrics accuracy (4.1.x)
- Employee Search and Pagination (3.1.x)

### High Priority Tests
- Role-based access control (1.2.x)
- Employee management (2.x)
- Overtime request listing and filtering (3.3.x)
- Settings functionality (5.x)
- Error handling for common scenarios (7.1.x, 7.2.x)

### Medium Priority Tests
- Reports and Analytics functionality (4.2.x)
- Notifications (3.5.x)
- Performance edge cases (7.3.x)
- Mobile experience (10.x)

### Lower Priority Tests
- Accessibility features (8.x)
- UI preferences (6.2.x)
- Advanced edge cases (various)

# Overtime Request Break Deduction and 8-Hour Cap Test Cases

## Break Time Deduction (8-Hour Rule)

### Test Case: Two 4-hour requests in a day
- Step 1: Submit a 4-hour request for Employee A on 2024-06-20 (status: approved or pending)
- Step 2: Submit another 4-hour request for Employee A on the same day
- Expected: The second request is stored as 3.25 hours (4 - 0.75). Total for the day is 7.25 hours.

### Test Case: Multiple requests, last one brings total to 8
- Step 1: Submit a 3-hour request (approved)
- Step 2: Submit a 2-hour request (approved)
- Step 3: Submit a 3-hour request (pending)
- Expected: The last request is stored as 2.25 hours (3 - 0.75). Total for the day is 7.25 hours.

### Test Case: Attempt to exceed 8 hours
- Step 1: Submit a 5-hour request (approved)
- Step 2: Submit a 3-hour request (pending)
- Step 3: Attempt to submit a 1-hour request
- Expected: Submission is blocked. Error: "The maximum allowed per day is 8 hours."

### Test Case: Pending and approved requests are summed
- Step 1: Submit a 2-hour request (approved)
- Step 2: Submit a 3-hour request (pending)
- Step 3: Submit a 3-hour request (pending)
- Expected: The last request is stored as 2.25 hours (3 - 0.75) if total reaches 8. Total for the day is 7.25 hours.

### Test Case: Confirmation modal and database reflect deduction
- Step 1: Submit requests as above to reach 8 hours
- Step 2: On confirmation modal, verify that the total hours shown for the last request is the deducted value
- Step 3: In the database, verify that the stored value is the deducted value

## QA Test Case Links for ApprovalStatusBarChart Logging Refactor (2025-06-19)
- Linked to:
  - App Owner, Best Case: "Analytics dashboard loads"
  - Super Admin, Best Case: "Full analytics dashboard access"
  - Super Admin, Best Case: "Export dump is accurate"
- Purpose: Ensures chart data integrity and developer visibility into negative value anomalies in analytics data.

## QA Test Case Links for DataTable Search Performance Optimization (2025-06-19)
- Linked to:
  - App Owner, Best Case: "Analytics dashboard loads"
  - Super Admin, Best Case: "Export dump is accurate"
  - HR, Best Case: "Export plant/department reports"
- Purpose: Ensures DataTable search and export remain accurate and performant with large datasets.

## QA Test Case Links for Daily Overtime Validation Security Fix (2025-06-19)
- Linked to:
  - Department Head, Best Case: "Raise OT request with accurate inputs"
  - Plant Manager, Worst Case: "Attempts to approve >104 hours"
  - System-Wide Functional Tests: "OT request full chain: Dept Head → Plant → Super Admin (threshold escalation)"
- Purpose: Ensures overtime request validation is secure and robust against injection or malformed input.

## QA Test Case Links for CSV Field Escaping Performance Optimization (2025-06-19)
- Linked to:
  - Super Admin, Best Case: "Export dump is accurate"
  - HR, Best Case: "Export plant/department reports"
  - System-Wide Functional Tests: "DB integrity: each request must log initiator + final status"
- Purpose: Ensures CSV export remains secure, correct, and performant for large datasets.

## QA Test Case Links for Overtime Break Deduction Precision Fix (2025-06-19)
- Linked to:
  - Department Head, Best Case: "Raise OT request with accurate inputs"
  - Plant Manager, Best Case: "Approve request ≤104 hours"
  - System-Wide Functional Tests: "DB integrity: each request must log initiator + final status"
- Purpose: Ensures overtime break deduction and payroll calculations are accurate and robust against floating point errors.
