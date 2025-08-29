# Functional Specification: Superintendent Role Implementation
**ShiftSage Overtime Management System**
---

## Current State
- **4 Authenticated Roles**: Super Admin → HR → Plant Manager → Department Head
- **Current Statuses**: `pending`, `pending_vp_approval`, `approved`
- **Current Flow**: Department Head creates OT → Plant Manager approves → Super Admin (if threshold exceeded)

---

## New Role: Superintendent
- **Position**: Below Department Head
- **Appointment**: Department Head appoints 1 per department
- **Scope**: Department-specific access only

---

## Implementation Requirements

### 1. Appointment Flow
```
Department Head → "Make Superintendent" → Select Department(s) → 
Enter Email → Supabase Auth Invite → User Accepts → 
Profiles Entry (role=superintendent, department=selected) → 
Success Email with ShiftSage link
```

### 2. Status Expansion
**New Status**: `pending_dh_approval` for superintendent-created requests

**Updated Status Flow**:
```
Superintendent → pending_dh_approval → pending_pm_approval → approved
                                    ↓
                              pending_vp_approval (if threshold exceeded)
                                    ↓
                                 approved (Super Admin only)
```

### 3. UI Access
- **Reuse Existing**: Department Head Home (dept analytics) + Audit page
- **Create OT**: Same modal, same validations, same constraints
- **No New Components**: Use existing Department Head components

### 4. Database Changes
- **Profiles Table**: Add `superintendent` role
- **Overtime Requests**: Add `pending_dh_approval` status
- **Constraint**: One superintendent per department

---

## Technical Implementation

### Database Migration
```sql
-- Add superintendent role to profiles.role enum
-- Add pending_dh_approval to overtime_requests.status enum
-- Add unique constraint: one superintendent per department
```

### Edge Function
```typescript
// supabase/functions/appoint-superintendent/index.ts
// Handle appointment, Supabase Auth invite, profiles creation
```

### Frontend Changes
- **Role Guards**: `src/contexts/auth/AuthContext.tsx`
- **Navigation**: `src/components/layout/AppNav.tsx`
- **Status Constants**: `src/types/index.ts` (OvertimeStatus type)
- **UI Reuse**: Existing Department Head components

---

## Approval Workflow
1. **Superintendent creates OT** → Status: `pending_dh_approval`
2. **Department Head approves** → Status: `pending_pm_approval`
3. **Plant Manager approves** → Status: `approved`
4. **If threshold exceeded** → Status: `pending_vp_approval` (Super Admin only)

---

## Acceptance Criteria
- [ ] One superintendent per department enforced
- [ ] Superintendent can login after invite
- [ ] Access to Department Head UI (Home + Audit + Create OT)
- [ ] OT creation yields `pending_dh_approval` status
- [ ] Threshold handling works correctly
- [ ] Existing approval workflows unchanged

---
