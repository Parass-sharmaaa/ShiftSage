# 📋 Functional Test Case Documentation

## Overview
This document provides comprehensive functional test cases for the ShiftSage Overtime Management System, organized by priority, status, and due dates to ensure systematic testing coverage.

---

| Test Case ID | Description | Priority | Status | Due Date |
|--------------|-------------|----------|--------|----------|
| **Authentication & Authorization** |  |  |  |  |
| FT-001 | Verify successful login with valid credentials for all user roles | P0 - Critical | ✅ Completed | June 5, 2025 |
| FT-002 | Verify login failure with invalid credentials shows proper error message | P0 - Critical | ✅ Completed | June 5, 2025 |
| FT-003 | Verify role-based dashboard redirection after successful login | P1 - High | ⚠️ In Progress | June 10, 2025 |
| FT-004 | Verify session timeout and automatic logout functionality | P1 - High | ⚠️ In Progress | June 12, 2025 |
| FT-005 | Verify unauthorized access prevention to restricted pages | P2 - Medium | ✅ Completed | June 7, 2025 |
| FT-006 | Verify password reset functionality works correctly | P2 - Medium | ⚠️ In Progress | June 13, 2025 |
| FT-007 | Verify "Remember Me" functionality persists across sessions | P0 - Critical | ✅ Completed | June 14, 2025 |
| FT-008 | Verify user impersonation functionality for App Owner role | P2 - Medium | 🔴 Not Started | June 15, 2025 |
| FT-009 | Verify multi-device login session management | P1 - High | 🔴 Not Started | June 16, 2025 |
| **Employee Management** |  |  |  |  |
| FT-010 | Verify employee creation with all required fields validation | P1 - High | ⚠️ In Progress | June 10, 2025 |
| FT-011 | Verify employee list pagination and search functionality | P2 - Medium | ⚠️ In Progress | June 12, 2025 |
| FT-012 | Verify employee filtering by department, status, and role | P1 - High | ⚠️ In Progress | June 14, 2025 |
| FT-013 | Verify employee profile update and validation | P1 - High | ⚠️ In Progress | June 15, 2025 |
| FT-014 | Verify employee soft deletion and restoration | P2 - Medium | 🔴 Not Started | June 16, 2025 |
| FT-015 | Verify bulk employee operations (import/export) | P2 - Medium | 🔴 Not Started | June 18, 2025 |
| FT-016 | Verify employee role assignment and permission changes | P1 - High | ⚠️ In Progress | June 20, 2025 |
| FT-017 | Verify duplicate email validation during employee creation | P1 - High | ✅ Completed | June 8, 2025 |
| FT-018 | Verify employee department transfer functionality | P2 - Medium | 🔴 Not Started | June 22, 2025 |
| **Overtime Request Management** |  |  |  |  |
| FT-019 | Verify overtime request creation with valid data | P0 - Critical | ⚠️ In Progress | June 10, 2025 |
| FT-020 | Verify overtime request form validation for required fields | P0 - Critical | ⚠️ In Progress | June 11, 2025 |
| FT-021 | Verify overtime calculation accuracy for different time ranges | P0 - Critical | ✅ Completed | June 12, 2025 |
| FT-022 | Verify employee dropdown with server-side pagination and search | P1 - High | ⚠️ In Progress | June 13, 2025 |
| FT-023 | Verify overtime request submission for different user roles | P1 - High | ⚠️ In Progress | June 14, 2025 |
| FT-024 | Verify overtime request duplicate prevention (same employee/date) | P1 - High | 🔴 Not Started | June 15, 2025 |
| FT-025 | Verify overnight shift overtime calculation spanning midnight | P2 - Medium | 🔴 Not Started | June 16, 2025 |
| FT-026 | Verify past date validation prevents backdated requests | P1 - High | ⚠️ In Progress | June 17, 2025 |
| FT-027 | Verify maximum overtime hour limits (24 hours) enforcement | P1 - High | ⚠️ In Progress | June 18, 2025 |
| FT-028 | Verify minimum overtime duration (30 minutes) enforcement | P2 - Medium | ⚠️ In Progress | June 19, 2025 |
| **Overtime Approval Workflow** |  |  |  |  |
| FT-029 | Verify single-level approval for requests below threshold | P0 - Critical | ✅ Completed | June 12, 2025 |
| FT-030 | Verify multi-level approval for requests above threshold | P0 - Critical | ✅ Completed | June 14, 2025 |
| FT-031 | Verify Department Head cannot approve own requests | P1 - High | ⚠️ In Progress | June 15, 2025 |
| FT-032 | Verify Plant Manager approval for above-threshold requests | P1 - High | ⚠️ In Progress | June 16, 2025 |
| FT-033 | Verify Super Admin approval for all requests | P1 - High | ⚠️ In Progress | June 17, 2025 |
| FT-034 | Verify request rejection with mandatory comments | P1 - High | ⚠️ In Progress | June 18, 2025 |
| FT-035 | Verify batch approval functionality for multiple requests | P2 - Medium | 🔴 Not Started | June 19, 2025 |
| FT-036 | Verify approval workflow with threshold changes | P2 - Medium | 🔴 Not Started | June 20, 2025 |
| FT-037 | Verify approval delegation functionality | P2 - Medium | 🔴 Not Started | June 21, 2025 |
| FT-038 | Verify request status tracking and history | P1 - High | ⚠️ In Progress | June 22, 2025 |
| **Dashboard & Analytics** |  |  |  |  |
| FT-039 | Verify dashboard metrics accuracy for current month | P1 - High | ⚠️ In Progress | June 15, 2025 |
| FT-040 | Verify role-based dashboard data filtering | P1 - High | ⚠️ In Progress | June 17, 2025 |
| FT-041 | Verify real-time dashboard updates when data changes | P2 - Medium | 🔴 Not Started | June 18, 2025 |
| FT-042 | Verify department-wise analytics for Department Heads | P1 - High | ⚠️ In Progress | June 19, 2025 |
| FT-043 | Verify company-wide analytics for HR and Admin roles | P1 - High | ⚠️ In Progress | June 20, 2025 |
| FT-044 | Verify chart rendering and interactivity | P2 - Medium | ⚠️ In Progress | June 21, 2025 |
| FT-045 | Verify dashboard performance with large datasets | P2 - Medium | 🔴 Not Started | June 22, 2025 |
| FT-046 | Verify dashboard export functionality | P2 - Medium | 🔴 Not Started | June 23, 2025 |
| **Reports & Data Export** |  |  |  |  |
| FT-047 | Verify Daily Overtime Summary report generation | P1 - High | ⚠️ In Progress | June 18, 2025 |
| FT-048 | Verify Department Allocation report accuracy | P1 - High | ⚠️ In Progress | June 19, 2025 |
| FT-049 | Verify Audit Monthly Tab with employee-month breakdown | P1 - High | ⚠️ In Progress | June 20, 2025 |
| FT-050 | Verify CSV export functionality and data integrity | P1 - High | ⚠️ In Progress | June 21, 2025 |
| FT-051 | Verify PDF export with proper formatting | P2 - Medium | 🔴 Not Started | June 22, 2025 |
| FT-052 | Verify report filtering by date range and department | P1 - High | ⚠️ In Progress | June 23, 2025 |
| FT-053 | Verify large dataset export performance | P2 - Medium | 🔴 Not Started | June 24, 2025 |
| FT-054 | Verify scheduled report generation | P2 - Medium | 🔴 Not Started | June 25, 2025 |
| **Settings & Configuration** |  |  |  |  |
| FT-055 | Verify company settings update and validation | P1 - High | ⚠️ In Progress | June 16, 2025 |
| FT-056 | Verify overtime threshold configuration | P0 - Critical | ✅ Completed | June 17, 2025 |
| FT-057 | Verify department management CRUD operations | P1 - High | ⚠️ In Progress | June 18, 2025 |
| FT-058 | Verify shift management and assignment | P1 - High | ⚠️ In Progress | June 19, 2025 |
| FT-059 | Verify user role configuration and permissions | P1 - High | ⚠️ In Progress | June 20, 2025 |
| FT-060 | Verify notification settings configuration | P2 - Medium | 🔴 Not Started | June 21, 2025 |
| FT-061 | Verify system backup and restore functionality | P2 - Medium | 🔴 Not Started | June 22, 2025 |
| **Notifications** |  |  |  |  |
| FT-062 | Verify request submission notifications to approvers | P1 - High | 🔴 Not Started | June 20, 2025 |
| FT-063 | Verify approval/rejection notifications to requesters | P1 - High | 🔴 Not Started | June 21, 2025 |
| FT-064 | Verify escalation notifications for overdue approvals | P2 - Medium | 🔴 Not Started | June 22, 2025 |
| FT-065 | Verify threshold breach notifications to Super Admin | P1 - High | 🔴 Not Started | June 23, 2025 |
| FT-066 | Verify email notification delivery and formatting | P1 - High | 🔴 Not Started | June 24, 2025 |
| FT-067 | Verify in-app notification display and interaction | P2 - Medium | 🔴 Not Started | June 25, 2025 |
| FT-068 | Verify notification preferences and opt-out functionality | P2 - Medium | 🔴 Not Started | June 26, 2025 |
| **Mobile Responsiveness** |  |  |  |  |
| FT-069 | Verify mobile layout adaptation for all screen sizes | P2 - Medium | ⚠️ In Progress | June 22, 2025 |
| FT-070 | Verify touch interactions and mobile navigation | P2 - Medium | ⚠️ In Progress | June 23, 2025 |
| FT-071 | Verify mobile form usability and validation | P2 - Medium | ⚠️ In Progress | June 24, 2025 |
| FT-072 | Verify mobile table scrolling and data display | P2 - Medium | ⚠️ In Progress | June 25, 2025 |
| FT-073 | Verify mobile dashboard chart rendering | P2 - Medium | 🔴 Not Started | June 26, 2025 |
| **Performance & Security** |  |  |  |  |
| FT-074 | Verify application load time under normal conditions | P2 - Medium | 🔴 Not Started | June 25, 2025 |
| FT-075 | Verify performance with large datasets (1000+ employees) | P2 - Medium | 🔴 Not Started | June 26, 2025 |
| FT-076 | Verify SQL injection prevention in all input fields | P0 - Critical | ✅ Completed | June 27, 2025 |
| FT-078 | Verify data encryption in transit and at rest | P1 - High | 🔴 Not Started | June 29, 2025 |
| FT-079 | Verify concurrent user access and data integrity | P1 - High | 🔴 Not Started | June 30, 2025 |
| **Accessibility** |  |  |  |  |
| FT-080 | Verify keyboard navigation through all UI elements | P2 - Medium | 🔴 Not Started | June 28, 2025 |
| FT-081 | Verify screen reader compatibility and ARIA labels | P2 - Medium | 🔴 Not Started | June 29, 2025 |
| FT-082 | Verify color contrast compliance (WCAG 2.1) | P2 - Medium | 🔴 Not Started | June 30, 2025 |
| FT-083 | Verify focus indicators and tab order | P2 - Medium | 🔴 Not Started | July 1, 2025 |
| **Error Handling** |  |  |  |  |
| FT-084 | Verify graceful handling of network connectivity issues | P1 - High | 🔴 Not Started | June 25, 2025 |
| FT-085 | Verify proper error messages for API failures | P1 - High | ⚠️ In Progress | June 26, 2025 |
| FT-086 | Verify form validation error display and recovery | P1 - High | ⚠️ In Progress | June 27, 2025 |
| FT-087 | Verify system recovery after unexpected errors | P2 - Medium | 🔴 Not Started | June 28, 2025 |
| FT-088 | Verify user-friendly error pages (404, 500, etc.) | P2 - Medium | 🔴 Not Started | June 29, 2025 |
| **Browser Compatibility** |  |  |  |  |
| FT-089 | Verify functionality across Chrome, Firefox, Safari, Edge | P2 - Medium | 🔴 Not Started | June 30, 2025 |
| FT-090 | Verify backward compatibility with older browser versions | P2 - Medium | 🔴 Not Started | July 1, 2025 |

---

## 📊 Test Case Summary

### By Priority
- **P0 - Critical**: 7 test cases (7.8%)
- **P1 - High**: 41 test cases (45.6%)  
- **P2 - Medium**: 42 test cases (46.7%)

### By Status
- **✅ Completed**: 11 test cases (12.2%)
- **⚠️ In Progress**: 42 test cases (46.7%)
- **🔴 Not Started**: 37 test cases (41.1%)

### By Feature Area
- **Authentication & Authorization**: 9 test cases
- **Employee Management**: 9 test cases  
- **Overtime Request Management**: 10 test cases
- **Overtime Approval Workflow**: 10 test cases
- **Dashboard & Analytics**: 8 test cases
- **Reports & Data Export**: 8 test cases
- **Settings & Configuration**: 7 test cases
- **Notifications**: 7 test cases
- **Mobile Responsiveness**: 5 test cases
- **Performance & Security**: 6 test cases
- **Accessibility**: 4 test cases
- **Error Handling**: 5 test cases
- **Browser Compatibility**: 2 test cases

---

## 🎯 Testing Execution Priority

### Phase 1: Critical & High Priority (P0 + P1) - 48 Test Cases
**Target Completion**: June 22, 2025
- Focus on core business functionality
- Security and authentication critical paths
- Primary user workflows

### Phase 2: Medium Priority (P2) - 42 Test Cases  
**Target Completion**: July 5, 2025
- User experience enhancements
- Edge cases and error scenarios
- Performance and accessibility compliance

---

## 📅 Weekly Testing Schedule

### Week 1 (June 9-13, 2025)
**Target**: Complete 15 test cases
- FT-001 to FT-015: Authentication & Employee Management basics
- Focus on P0 Critical test cases

### Week 2 (June 16-20, 2025)  
**Target**: Complete 20 test cases
- FT-016 to FT-035: Overtime Management core functionality
- Focus on P1 High priority test cases

### Week 3 (June 23-27, 2025)
**Target**: Complete 15 test cases  
- FT-036 to FT-050: Dashboard, Analytics, and Reports
- Continue P1 High priority test cases

### Week 4 (June 30 - July 4, 2025)
**Target**: Complete remaining 40 test cases
- FT-051 to FT-090: Settings, Mobile, Performance, Security
- Focus on P2 Medium priority test cases

---

## 🔍 Test Execution Guidelines

### Test Environment Requirements
- **Browser**: Latest versions of Chrome, Firefox, Safari, Edge
- **Devices**: Desktop (1920x1080), Tablet (768x1024), Mobile (375x667)
- **Data**: Fresh test database with representative data sets
- **Network**: Test both normal and slow network conditions

### Test Data Requirements
- **Users**: 10+ users per role (50 total test users)
- **Departments**: 8 departments with varying employee counts
- **Employees**: 100+ employees across all departments  
- **Overtime Requests**: 200+ requests in various states and time periods
- **Historical Data**: 6 months of historical overtime data

### Defect Reporting
- **Critical (P0)**: Must be fixed before release
- **High (P1)**: Should be fixed before release  
- **Medium (P2)**: Can be deferred to next release
- **Low (P3)**: Enhancement for future consideration

### Success Criteria
- **P0 Critical**: 100% pass rate required
- **P1 High**: 95% pass rate required
- **P2 Medium**: 90% pass rate required
- **Overall**: 95% pass rate across all test cases

---

## 📋 Test Case Execution Template

### For each test case, document:
1. **Pre-conditions**: Required setup and data
2. **Test Steps**: Detailed step-by-step instructions  
3. **Expected Results**: What should happen at each step
4. **Actual Results**: What actually happened during execution
5. **Status**: Pass/Fail/Blocked
6. **Defects**: Link to any defects found
7. **Comments**: Additional observations or notes

---

## 🔄 Regression Testing

### Automated Regression Suite
- **Login/Authentication Flow**: FT-001, FT-002, FT-003
- **Overtime Request Creation**: FT-019, FT-020, FT-021
- **Approval Workflow**: FT-029, FT-030, FT-031
- **Dashboard Metrics**: FT-039, FT-040, FT-042

### Manual Regression Testing
Execute after each major release:
- All P0 Critical test cases
- Core user workflow test cases
- Integration between major features

---

## 🚨 **CRITICAL BUSINESS LOGIC CORRECTIONS** 

### **FT-029: Single-Level Approval for Requests Below Threshold** ✅ **COMPLETED** (16/16 tests)

**Status**: COMPLETED - **MAJOR BUSINESS LOGIC CORRECTED**
**Implementation Date**: December 30, 2024 (Critical Update: January 12, 2025)
**Test Results**: 16/16 tests passing (100% success rate)

**CRITICAL BUSINESS LOGIC CORRECTION**:
- **❌ PREVIOUS UNDERSTANDING**: Department Head creates AND approves  
- **✅ CORRECT UNDERSTANDING**: 
  - **Phase 1**: Department Head **creates** the request
  - **Phase 2**: **Plant Manager OR HR** **approves** the request (NOT Department Head!)
  - **Status Flow**: "Pending" → "Approved"

**Business Logic Coverage**:
- ✅ Plant Manager/HR approval authority validation  
- ✅ Department Head request creation (but NOT approval)
- ✅ Single-level workflow for below-threshold requests  
- ✅ Approval status transitions (pending → approved)
- ✅ Prevention of Department Head self-approval
- ✅ Rejection workflow and audit trail
- ✅ Notification integration

### **FT-030: Multi-Level Approval for Requests Above Threshold** ✅ **COMPLETED** (18/18 tests)

**Status**: COMPLETED - **MAJOR BUSINESS LOGIC CORRECTED**
**Implementation Date**: December 30, 2024 (Critical Update: January 12, 2025)
**Test Results**: 18/18 tests passing (100% success rate)

**CRITICAL BUSINESS LOGIC CORRECTION**:
- **❌ PREVIOUS UNDERSTANDING**: Department Head → Plant Manager approval sequence
- **✅ CORRECT UNDERSTANDING**: 
  - **Phase 1**: Department Head **creates** above-threshold request → Status: "Pending VP Approval"
  - **Phase 2**: **Plant Manager CANNOT take any action** on above-threshold requests
  - **Phase 3**: **Only Super Admin** can approve above-threshold requests → Status: "Approved"

**Business Logic Coverage**:
- ✅ Super Admin exclusive approval authority for above-threshold requests
- ✅ Plant Manager exclusion from above-threshold approval workflow
- ✅ Department Head request creation with proper status setting
- ✅ Approval status transitions (pending_vp_approval → approved)
- ✅ Threshold breach notifications to Super Admin
- ✅ Rejection workflow at Super Admin level
- ✅ Complete audit trail and workflow tracking

**Key Insights from Corrections**:
1. **Role Separation**: Clear separation between request creators and approvers
2. **Plant Manager Scope**: Limited to below-threshold approvals only
3. **Super Admin Authority**: Exclusive jurisdiction over high-value above-threshold requests
4. **Status Clarity**: Distinct status flows for different approval paths

---

*Last Updated: January 12, 2025*
*Next Review: February 2025*

# Overtime Break Deduction and 8-Hour Cap – Functional Test Documentation

## Logic
- If the sum of all overtime requests for a day (approved + pending) reaches exactly 8 hours, the latest request is reduced by 0.75 hours (break deduction).
- No more than 8 hours can be requested in a day.
- The deduction always applies to the last request that brings the total to 8 hours, regardless of how many requests there are.
- Both pending and approved requests are counted toward the daily cap and deduction logic.
- Confirmation modal and database must reflect the deduction.

## Functional Test Scenarios
- Two 4-hour requests: second is stored as 3.25 hours.
- Three requests (3, 2, 3): last is stored as 2.25 hours.
- Attempt to submit a request that would push the total over 8 hours: blocked.
- Pending and approved requests are summed for all logic.
- Confirmation modal and database show the correct (deducted) value. 