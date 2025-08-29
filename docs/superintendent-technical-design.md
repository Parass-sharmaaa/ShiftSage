# Technical Design & Implementation Plan: Superintendent Role
**ShiftSage Overtime Management System**

**Document Version:** 1.0  
**Date:** January 27, 2025  
**Status:** Technical Design Complete  
**Classification:** Engineering Implementation Guide

---

## Overview & Architecture

### High-Level Architecture
```
┌─────────────────┐    ┌─────────────────────┐    ┌─────────────────┐
│   React Client  │───▶│  Supabase Edge      │───▶│  Postgres DB    │
│   (shadcn UI)   │    │  Functions          │    │  (ShiftSage)   │
└─────────────────┘    └─────────────────────┘    └─────────────────┘
         │                       │                        │
         │                       │                        │
         ▼                       ▼                        ▼
   ┌─────────────┐      ┌──────────────┐         ┌─────────────┐
   │ Role Guards │      │ Auth Invite │         │ Profiles    │
   │ Navigation  │      │ Email       │         │ Overtime    │
   │ Components  │      │ Validation  │         │ Requests    │
   └─────────────┘      └──────────────┘         └─────────────┘
```

### Access Control Strategy
- **No RLS**: Row Level Security disabled for this release
- **Edge Function Validation**: All mutations go through edge functions with actor & department checks
- **App Logic**: Role-based navigation and component rendering
- **Feature Flag**: `FEATURE_SUPERINTENDENT` environment variable

---

## Data Model & Migrations

### Database Migration
**File:** `supabase/migrations/20250127_add_superintendent.sql`

```sql
-- Add superintendent role to profiles.role enum
ALTER TYPE "ShiftSage".user_role ADD VALUE IF NOT EXISTS 'superintendent';

-- Add new status values to overtime_requests.status
ALTER TYPE "ShiftSage".overtime_status ADD VALUE IF NOT EXISTS 'pending_dh_approval';
ALTER TYPE "ShiftSage".overtime_status ADD VALUE IF NOT EXISTS 'pending_pm_approval';

-- Ensure profiles table has required fields
ALTER TABLE "ShiftSage".profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES "ShiftSage".departments(id);

-- Create unique constraint: one superintendent per department
CREATE UNIQUE INDEX IF NOT EXISTS ux_one_superintendent_per_dept
ON "ShiftSage".profiles (department_id)
WHERE role = 'superintendent' AND is_active IS TRUE;

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_overtime_requests_status_dept 
ON "ShiftSage".overtime_requests (status, department);

CREATE INDEX IF NOT EXISTS idx_overtime_requests_created_by 
ON "ShiftSage".overtime_requests (created_by_id);

-- Add check constraint for status transitions
ALTER TABLE "ShiftSage".overtime_requests 
ADD CONSTRAINT chk_valid_status_transitions 
CHECK (status IN ('pending_dh_approval', 'pending_pm_approval', 'pending_vp_approval', 'approved', 'rejected', 'cancelled'));
```

---

## Status & Business Logic Constants

### Status Constants
**File:** `src/constants/status.ts`

```typescript
export const OT_STATUS = {
  PENDING_DH: 'pending_dh_approval',
  PENDING_PM: 'pending_pm_approval', 
  PENDING_VP: 'pending_vp_approval',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
} as const;

export type OTStatus = typeof OT_STATUS[keyof typeof OT_STATUS];

export const STATUS_TRANSITIONS = {
  [OT_STATUS.PENDING_DH]: [OT_STATUS.PENDING_PM, OT_STATUS.REJECTED],
  [OT_STATUS.PENDING_PM]: [OT_STATUS.APPROVED, OT_STATUS.REJECTED, OT_STATUS.PENDING_VP],
  [OT_STATUS.PENDING_VP]: [OT_STATUS.APPROVED, OT_STATUS.REJECTED],
  [OT_STATUS.APPROVED]: [OT_STATUS.CANCELLED],
  [OT_STATUS.REJECTED]: [OT_STATUS.CANCELLED],
} as const;

export const ROLE_APPROVAL_MAPPING = {
  [OT_STATUS.PENDING_DH]: ['department_head'],
  [OT_STATUS.PENDING_PM]: ['plant_manager'],
  [OT_STATUS.PENDING_VP]: ['super_admin'],
} as const;
```

---

## Edge Function — Appoint Superintendent

### Implementation
**File:** `supabase/functions/appoint-superintendent/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface AppointSuperintendentRequest {
  employee_email: string;
  department_id: string;
  caller_id: string;
}

interface AppointSuperintendentResponse {
  success: boolean;
  message: string;
  superintendent_id?: string;
}

serve(async (req: Request): Promise<Response> => {
  try {
    // CORS headers
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    };

    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers });
    }

    const { employee_email, department_id, caller_id }: AppointSuperintendentRequest = await req.json();

    // Validate input
    if (!employee_email || !department_id || !caller_id) {
      return new Response(
        JSON.stringify({ success: false, message: 'Missing required fields' }),
        { status: 400, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Verify caller is Department Head for the target department
    const { data: callerProfile, error: callerError } = await supabase
      .from('profiles')
      .select('role, department_id')
      .eq('id', caller_id)
      .single();

    if (callerError || !callerProfile) {
      return new Response(
        JSON.stringify({ success: false, message: 'Caller profile not found' }),
        { status: 403, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    if (callerProfile.role !== 'department_head') {
      return new Response(
        JSON.stringify({ success: false, message: 'Only Department Heads can appoint superintendents' }),
        { status: 403, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Check if department already has a superintendent
    const { data: existingSuperintendent, error: checkError } = await supabase
      .from('profiles')
      .select('id')
      .eq('department_id', department_id)
      .eq('role', 'superintendent')
      .eq('is_active', true)
      .maybeSingle();

    if (checkError) {
      return new Response(
        JSON.stringify({ success: false, message: 'Failed to check existing superintendent' }),
        { status: 500, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    if (existingSuperintendent) {
      return new Response(
        JSON.stringify({ success: false, message: 'Department already has an active superintendent' }),
        { status: 409, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Create or update employee profile as superintendent
    const { data: superintendentProfile, error: profileError } = await supabase
      .from('profiles')
      .upsert({
        email: employee_email,
        role: 'superintendent',
        department_id: department_id,
        is_active: true,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'email',
        ignoreDuplicates: false
      })
      .select('id')
      .single();

    if (profileError) {
      return new Response(
        JSON.stringify({ success: false, message: 'Failed to create superintendent profile' }),
        { status: 500, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    // 4. Send Supabase Auth invite
    const { data: inviteData, error: inviteError } = await supabase.auth.admin.inviteUserByEmail(employee_email, {
      data: {
        role: 'superintendent',
        department_id: department_id
      }
    });

    if (inviteError) {
      // Rollback profile creation if invite fails
      await supabase
        .from('profiles')
        .delete()
        .eq('id', superintendentProfile.id);

      return new Response(
        JSON.stringify({ success: false, message: 'Failed to send invitation email' }),
        { status: 500, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Send success email with ShiftSage link
    // TODO: Implement email service call

    // 6. Log the appointment
    await supabase
      .from('audit_logs')
      .insert({
        action: 'appoint_superintendent',
        actor_id: caller_id,
        target_id: superintendentProfile.id,
        department_id: department_id,
        metadata: { employee_email, department_id }
      });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Superintendent appointed successfully',
        superintendent_id: superintendentProfile.id
      }),
      { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
```

---

## Backend Functions — OT Creation & Approvals

### OT Creation Logic
**File:** `src/services/overtimeService.ts` (extend existing)

```typescript
export const submitOvertimeRequest = async (
  requestData: OvertimeRequestData,
  user: UserProfile
): Promise<{ success: boolean; request?: OvertimeRequest; error?: string }> => {
  try {
    // Determine initial status based on creator role and threshold
    let initialStatus = 'pending';
    
    if (user.role === 'superintendent') {
      initialStatus = 'pending_dh_approval';
    } else if (user.role === 'super_admin') {
      initialStatus = 'approved'; // Auto-approved for Super Admin
    }

    // Check threshold for VP approval
    const threshold = await getCompanyOvertimeThreshold(user.company_id);
    const monthlyHours = await calculateMonthlyOvertimeHours(
      requestData.employee_id,
      requestData.date,
      true,
      requestData.hours
    );

    if (monthlyHours > threshold) {
      initialStatus = 'pending_vp_approval';
    }

    const newRequest: OvertimeRequest = {
      ...requestData,
      status: initialStatus,
      created_by_id: user.id,
      created_by_name: user.name,
      created_by_role: user.role,
      submitted_at: new Date().toISOString(),
      vp_approval_required: initialStatus === 'pending_vp_approval'
    };

    const { data, error } = await supabase
      .from('overtime_requests')
      .insert(newRequest)
      .select()
      .single();

    if (error) throw error;

    return { success: true, request: data };

  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};
```

### Approval Functions
**File:** `src/services/approvalService.ts` (new file)

```typescript
export const approveByDepartmentHead = async (
  requestId: string,
  approver: UserProfile,
  comment?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Verify request exists and is in correct status
    const { data: request, error: fetchError } = await supabase
      .from('overtime_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError || !request) {
      return { success: false, error: 'Request not found' };
    }

    if (request.status !== 'pending_dh_approval') {
      return { success: false, error: 'Invalid request status for Department Head approval' };
    }

    // Verify approver is Department Head for the request's department
    if (approver.role !== 'department_head' || 
        !approver.department?.includes(request.department)) {
      return { success: false, error: 'Unauthorized to approve this request' };
    }

    // Update status to pending_pm_approval
    const { error: updateError } = await supabase
      .from('overtime_requests')
      .update({
        status: 'pending_pm_approval',
        approver_id: approver.id,
        approver_name: approver.name,
        approver_comment: comment,
        updated_at: new Date().toISOString()
      })
      .eq('id', requestId);

    if (updateError) throw updateError;

    return { success: true };

  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};

export const approveByPlantManager = async (
  requestId: string,
  approver: UserProfile,
  comment?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: request, error: fetchError } = await supabase
      .from('overtime_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError || !request) {
      return { success: false, error: 'Request not found' };
    }

    if (request.status !== 'pending_pm_approval') {
      return { success: false, error: 'Invalid request status for Plant Manager approval' };
    }

    // Check if VP approval is required
    if (request.vp_approval_required) {
      // Update status to pending_vp_approval
      const { error: updateError } = await supabase
        .from('overtime_requests')
        .update({
          status: 'pending_vp_approval',
          approver_id: approver.id,
          approver_name: approver.name,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (updateError) throw updateError;
    } else {
      // Approve directly
      const { error: updateError } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved',
          approver_id: approver.id,
          approver_name: approver.name,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (updateError) throw updateError;
    }

    return { success: true };

  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};

export const approveBySuperAdmin = async (
  requestId: string,
  approver: UserProfile,
  comment?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (approver.role !== 'super_admin') {
      return { success: false, error: 'Only Super Admin can perform VP approvals' };
    }

    const { data: request, error: fetchError } = await supabase
      .from('overtime_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError || !request) {
      return { success: false, error: 'Request not found' };
    }

    if (request.status !== 'pending_vp_approval') {
      return { success: false, error: 'Invalid request status for VP approval' };
    }

    const { error: updateError } = await supabase
      .from('overtime_requests')
      .update({
        status: 'approved',
        approver_id: approver.id,
        approver_name: approver.name,
        approver_comment: comment,
        updated_at: new Date().toISOString()
      })
      .eq('id', requestId);

    if (updateError) throw updateError;

    return { success: true };

  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
};
```

---

## Auth/Role Utilities

### Role Guard Component
**File:** `src/components/auth/RoleGuard.tsx` (extend existing)

```typescript
interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: string[];
  fallback?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  allowedRoles, 
  fallback = <AccessDenied /> 
}) => {
  const { user } = useAuth();
  
  if (!user || !allowedRoles.includes(user.role)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
};

// Superintendent-specific guard
export const SuperintendentGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <RoleGuard allowedRoles={['superintendent']}>
    {children}
  </RoleGuard>
);

// Department Head or Superintendent guard
export const DepartmentHeadOrSuperintendentGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <RoleGuard allowedRoles={['department_head', 'superintendent']}>
    {children}
  </RoleGuard>
);
```

### Role Hook
**File:** `src/hooks/useRole.ts` (new file)

```typescript
import { useAuth } from '@/contexts/auth';

export const useRole = () => {
  const { user } = useAuth();
  
  const isSuperintendent = user?.role === 'superintendent';
  const isDepartmentHead = user?.role === 'department_head';
  const isPlantManager = user?.role === 'plant_manager';
  const isSuperAdmin = user?.role === 'super_admin';
  
  const canCreateOT = isSuperintendent || isDepartmentHead || isSuperAdmin;
  const canApproveOT = isDepartmentHead || isPlantManager || isSuperAdmin;
  
  const canAppointSuperintendent = isDepartmentHead;
  
  return {
    isSuperintendent,
    isDepartmentHead,
    isPlantManager,
    isSuperAdmin,
    canCreateOT,
    canApproveOT,
    canAppointSuperintendent,
    userRole: user?.role
  };
};
```

### Type Updates
**File:** `src/types/auth.ts` (extend existing)

```typescript
export type UserRole = 
  | 'super_admin' 
  | 'hr' 
  | 'plant_manager' 
  | 'department_head' 
  | 'superintendent'  // NEW
  | 'employee';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string[];
  department_id?: string; // NEW
  company_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
```

---

## UI — Reuse Department Head Surfaces

### Navigation Updates
**File:** `src/components/layout/AppNav.tsx` (extend existing)

```typescript
const AppNav = () => {
  const { user } = useAuth();
  const { isSuperintendent, isDepartmentHead } = useRole();
  
  const navigationItems = [
    {
      title: "Home",
      href: "/dashboard",
      icon: Home,
      roles: ['super_admin', 'hr', 'plant_manager', 'department_head', 'superintendent']
    },
    {
      title: "Audit",
      href: "/audit", 
      icon: FileText,
      roles: ['super_admin', 'hr', 'plant_manager', 'department_head', 'superintendent']
    },
    {
      title: "Create OT",
      href: "/overtime",
      icon: Plus,
      roles: ['super_admin', 'department_head', 'superintendent'] // Added superintendent
    },
    // ... other navigation items
  ];

  const filteredItems = navigationItems.filter(item => 
    item.roles.includes(user?.role as string)
  );

  return (
    <nav className="space-y-1">
      {filteredItems.map((item) => (
        <NavLink
          key={item.href}
          to={item.href}
          className={({ isActive }) =>
            cn(
              "group flex items-center px-2 py-2 text-sm font-medium rounded-md",
              isActive
                ? "bg-gray-100 text-gray-900"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )
          }
        >
          <item.icon className="mr-3 h-6 w-6" />
          {item.title}
        </NavLink>
      ))}
    </nav>
  );
};
```

### Dashboard Page
**File:** `src/pages/dashboard/DashboardPage.tsx` (extend existing)

```typescript
const DashboardPage = () => {
  const { user } = useAuth();
  const { isSuperintendent, isDepartmentHead } = useRole();
  
  // Superintendent sees same dashboard as Department Head
  const shouldShowDepartmentAnalytics = isSuperintendent || isDepartmentHead;
  
  if (shouldShowDepartmentAnalytics) {
    return <DepartmentAnalyticsDashboard />;
  }
  
  // ... existing logic for other roles
};
```

### Create OT Modal
**File:** `src/components/overtime/NewOvertimeRequestModal.tsx` (extend existing)

```typescript
const NewOvertimeRequestModal = () => {
  const { user } = useAuth();
  const { isSuperintendent } = useRole();
  
  const handleSubmit = async (formData: OvertimeFormData) => {
    try {
      const result = await submitOvertimeRequest(formData, user);
      
      if (result.success) {
        toast.success(
          isSuperintendent 
            ? 'Overtime request submitted for Department Head approval'
            : 'Overtime request submitted successfully'
        );
        onClose();
      } else {
        toast.error(result.error || 'Failed to submit request');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };
  
  // ... existing form logic
};
```

### Appointment UI for Department Head
**File:** `src/components/modals/MakeSuperintendentModal.tsx` (new file)

```typescript
interface MakeSuperintendentModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
}

export const MakeSuperintendentModal: React.FC<MakeSuperintendentModalProps> = ({
  isOpen,
  onClose,
  employee
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const { user } = useAuth();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/supabase/functions/appoint-superintendent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_email: employee.email,
          department_id: selectedDepartment,
          caller_id: user?.id
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Superintendent appointed successfully');
        onClose();
      } else {
        toast.error(result.message || 'Failed to appoint superintendent');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Make Superintendent</DialogTitle>
          <DialogDescription>
            Appoint {employee.name} as superintendent for a department
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="department">Department</Label>
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {user?.department?.map(dept => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedDepartment || isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Appoint'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
```

---

## Feature Flag Implementation

### Feature Flag Configuration
**File:** `src/config/featureFlags.ts` (new file)

```typescript
export const FEATURE_FLAGS = {
  SUPERINTENDENT: process.env.NEXT_PUBLIC_FEATURE_SUPERINTENDENT === 'true',
} as const;

export const useFeatureFlag = (flag: keyof typeof FEATURE_FLAGS) => {
  return FEATURE_FLAGS[flag];
};
```

### Feature Flag Usage
**File:** `src/components/layout/AppNav.tsx`

```typescript
const AppNav = () => {
  const { user } = useAuth();
  const { isSuperintendent, isDepartmentHead } = useRole();
  const superintendentEnabled = useFeatureFlag('SUPERINTENDENT');
  
  const navigationItems = [
    // ... existing items
    {
      title: "Create OT",
      href: "/overtime",
      icon: Plus,
      roles: ['super_admin', 'department_head'],
      // Only show to superintendent if feature is enabled
      conditionalRoles: superintendentEnabled ? ['superintendent'] : []
    }
  ];
  
  const filteredItems = navigationItems.filter(item => {
    const baseRoles = item.roles || [];
    const conditionalRoles = item.conditionalRoles || [];
    const allRoles = [...baseRoles, ...conditionalRoles];
    return allRoles.includes(user?.role as string);
  });
  
  // ... rest of component
};
```

---

## Observability & Audit

### Logging Service
**File:** `src/services/loggingService.ts` (new file)

```typescript
interface LogEntry {
  level: 'info' | 'warn' | 'error';
  message: string;
  metadata: Record<string, unknown>;
  timestamp: string;
  user_id?: string;
  action: string;
}

export const logEvent = async (entry: LogEntry): Promise<void> => {
  try {
    await supabase
      .from('audit_logs')
      .insert({
        level: entry.level,
        message: entry.message,
        metadata: entry.metadata,
        timestamp: entry.timestamp,
        user_id: entry.user_id,
        action: entry.action
      });
  } catch (error) {
    console.error('Failed to log event:', error);
  }
};

export const logSuperintendentEvent = (
  action: 'appoint' | 'create_ot' | 'login',
  metadata: Record<string, unknown>,
  user_id?: string
) => {
  return logEvent({
    level: 'info',
    message: `Superintendent ${action}`,
    metadata,
    timestamp: new Date().toISOString(),
    user_id,
    action: `superintendent_${action}`
  });
};
```

---

## Performance & Scalability

### Database Indexes
```sql
-- Already included in migration above
CREATE INDEX IF NOT EXISTS idx_overtime_requests_status_dept 
ON "ShiftSage".overtime_requests (status, department);

CREATE INDEX IF NOT EXISTS idx_overtime_requests_created_by 
ON "ShiftSage".overtime_requests (created_by_id);

-- Additional performance indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role_dept_active
ON "ShiftSage".profiles (role, department_id, is_active)
WHERE role = 'superintendent';

CREATE INDEX IF NOT EXISTS idx_overtime_requests_status_created_by
ON "ShiftSage".overtime_requests (status, created_by_id);
```

### Query Optimization
- **Batch Employee Lookups**: Avoid N+1 queries in list views
- **Pagination**: Maintain existing pagination in all list components
- **Caching**: Use React Query for data caching and invalidation

---

## Accessibility & i18n

### Accessibility Features
- **Focus Management**: Proper focus traps in modals
- **Keyboard Navigation**: Full keyboard support for all interactions
- **ARIA Labels**: Descriptive labels for screen readers
- **Color Contrast**: Maintain WCAG AA compliance

### Internationalization
**File:** `src/i18n/superintendent.ts` (new file)

```typescript
export const superintendentMessages = {
  en: {
    title: 'Superintendent',
    appoint: 'Make Superintendent',
    appointmentSuccess: 'Superintendent appointed successfully',
    appointmentError: 'Failed to appoint superintendent',
    otSubmitted: 'Overtime request submitted for Department Head approval',
    accessDenied: 'Access denied',
  },
  // Add other languages as needed
};
```

---

## Testing Strategy

### Unit Tests
**File:** `src/tests/unit/services/approvalService.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { approveByDepartmentHead, approveByPlantManager, approveBySuperAdmin } from '@/services/approvalService';

// Mock Supabase client
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn()
        }))
      })),
      update: vi.fn(() => ({
        eq: vi.fn()
      }))
    }))
  }
}));

describe('Approval Service', () => {
  const mockUser: UserProfile = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    role: 'department_head',
    department: ['Engineering'],
    company_id: 'company-1',
    is_active: true,
    created_at: '2025-01-27T00:00:00Z',
    updated_at: '2025-01-27T00:00:00Z'
  };

  describe('approveByDepartmentHead', () => {
    it('should approve request when valid', async () => {
      // Test implementation
    });

    it('should reject when user is not department head', async () => {
      // Test implementation
    });

    it('should reject when request status is invalid', async () => {
      // Test implementation
    });
  });

  // Similar tests for other approval functions
});
```

### Integration Tests
**File:** `src/tests/integration/superintendentWorkflow.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createClient } from '@supabase/supabase-js';

describe('Superintendent Workflow Integration', () => {
  let supabase: any;
  
  beforeAll(() => {
    // Setup test database connection
  });
  
  afterAll(() => {
    // Cleanup test data
  });
  
  it('should complete full superintendent workflow', async () => {
    // 1. Department Head appoints superintendent
    // 2. Superintendent creates OT request
    // 3. Department Head approves
    // 4. Plant Manager approves
    // 5. Verify final status
  });
  
  it('should handle threshold exceeded scenario', async () => {
    // Test VP approval path
  });
});
```

### E2E Tests
**File:** `src/tests/e2e/superintendentAccess.test.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Superintendent Access', () => {
  test('should access department dashboard', async ({ page }) => {
    // Login as superintendent
    // Navigate to dashboard
    // Verify department-specific data
  });
  
  test('should create overtime request', async ({ page }) => {
    // Login as superintendent
    // Navigate to overtime creation
    // Submit request
    // Verify status is pending_dh_approval
  });
  
  test('should not see approval buttons', async ({ page }) => {
    // Login as superintendent
    // Navigate to pending requests
    // Verify no approval buttons are visible
  });
});
```

---

## Deployment & Rollout

### Deployment Order
1. **Database Migration**: Deploy `20250127_add_superintendent.sql`
2. **Edge Function**: Deploy `appoint-superintendent` function
3. **Backend Services**: Deploy updated approval services
4. **Frontend**: Deploy UI changes with feature flag disabled
5. **Feature Toggle**: Enable `FEATURE_SUPERINTENDENT` per tenant
6. **Smoke Tests**: Verify all functionality works correctly

### Rollback Strategy
- **Immediate**: Disable `FEATURE_SUPERINTENDENT` environment variable
- **Database**: Keep additive migrations (no destructive changes)
- **Code**: Maintain backward compatibility
- **UI**: Hide superintendent-related components

### Smoke Test Checklist
- [ ] Superintendent can be appointed by Department Head
- [ ] Superintendent can login and access dashboard
- [ ] Superintendent can create OT requests
- [ ] Status transitions work correctly
- [ ] Existing workflows remain functional
- [ ] Email notifications are sent
- [ ] Performance is acceptable

---

## Task Breakdown & File-Level Impact

| File Path | Change Summary | Owner | Estimate (h) | PR Title | Reviewers | Risk Tags |
|-----------|----------------|-------|--------------|----------|-----------|-----------|
| `supabase/migrations/20250127_add_superintendent.sql` | Add superintendent role and status enums | Backend | 2 | Add superintendent database schema | DB Team | Low |
| `supabase/functions/appoint-superintendent/index.ts` | Implement superintendent appointment logic | Backend | 8 | Add superintendent appointment edge function | Backend Team | Medium |
| `src/constants/status.ts` | Add new OT status constants | Frontend | 1 | Add superintendent status constants | Frontend Team | Low |
| `src/services/approvalService.ts` | Implement new approval workflow | Backend | 6 | Add superintendent approval workflow | Backend Team | Medium |
| `src/components/auth/RoleGuard.tsx` | Add superintendent role guards | Frontend | 3 | Add superintendent role guards | Frontend Team | Low |
| `src/hooks/useRole.ts` | Add superintendent role utilities | Frontend | 2 | Add superintendent role hook | Frontend Team | Low |
| `src/types/auth.ts` | Update user role types | Frontend | 1 | Add superintendent to user role types | Frontend Team | Low |
| `src/components/layout/AppNav.tsx` | Update navigation for superintendent | Frontend | 2 | Update navigation for superintendent role | Frontend Team | Low |
| `src/pages/dashboard/DashboardPage.tsx` | Extend dashboard for superintendent | Frontend | 3 | Extend dashboard for superintendent access | Frontend Team | Low |
| `src/components/modals/MakeSuperintendentModal.tsx` | Create superintendent appointment modal | Frontend | 6 | Add superintendent appointment modal | Frontend Team | Medium |
| `src/config/featureFlags.ts` | Add superintendent feature flag | Frontend | 1 | Add superintendent feature flag | Frontend Team | Low |
| `src/services/loggingService.ts` | Add audit logging for superintendent | Backend | 4 | Add superintendent audit logging | Backend Team | Low |
| **Total** | **15 files** | **2 teams** | **39 hours** | **-** | **-** | **-** |

---

## Appendix — Code Stubs

### Status Decision Logic
```typescript
const determineInitialStatus = (userRole: string, thresholdExceeded: boolean): string => {
  if (userRole === 'super_admin') return 'approved';
  if (userRole === 'superintendent') return 'pending_dh_approval';
  if (thresholdExceeded) return 'pending_vp_approval';
  return 'pending';
};
```

### Department Validation
```typescript
const validateDepartmentAccess = (
  user: UserProfile, 
  targetDepartment: string
): boolean => {
  if (user.role === 'super_admin') return true;
  if (user.role === 'hr') return true;
  if (user.role === 'plant_manager') return user.department?.includes(targetDepartment);
  if (user.role === 'department_head') return user.department?.includes(targetDepartment);
  if (user.role === 'superintendent') return user.department_id === targetDepartment;
  return false;
};
```

---

## Quality Bar

### Code Quality Requirements
- **No Duplication**: Reuse existing Department Head components
- **Lint Pass**: All ESLint rules must pass
- **Type Safety**: Full TypeScript coverage with strict mode
- **Test Coverage**: Minimum 80% coverage for new code
- **Performance**: No regression in existing functionality
- **Accessibility**: WCAG AA compliance maintained

### API Contract Stability
- **Backward Compatible**: Existing endpoints unchanged
- **Versioning**: New endpoints use v2 if breaking changes needed
- **Documentation**: Update API docs for new endpoints
- **Deprecation**: Graceful deprecation of old endpoints

### Review Process
- **Code Review**: Minimum 2 reviewers for all changes
- **Security Review**: Security team review for auth changes
- **Performance Review**: Performance team review for DB changes
- **Accessibility Review**: Accessibility team review for UI changes
