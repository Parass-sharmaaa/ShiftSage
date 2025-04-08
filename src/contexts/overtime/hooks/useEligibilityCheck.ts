
import { useState } from 'react'
import { OvertimeRequest } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { safeErrorLog } from '@/utils/logging'

/**
 * Hook for checking employee overtime eligibility
 */
export const useEligibilityCheck = (overtimeRequests: OvertimeRequest[]) => {
  const checkEmployeeOvertimeEligibility = async (employeeId: string, hours: number) => {
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('max_overtime_hours')
        .eq('is_deleted', false)
        .limit(1)
      
      const maxOvertime = data && data[0]?.max_overtime_hours || 104
      const currentEmployeeRequests = overtimeRequests.filter(req => 
        req.employeeId === employeeId && req.status === 'approved'
      )
      
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      
      const monthlyHours = currentEmployeeRequests.reduce((total, req) => {
        const reqDate = new Date(req.date)
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours
        }
        return total
      }, 0)
      
      return { 
        requiresVPApproval: (monthlyHours + hours) > maxOvertime,
        currentMonthlyHours: monthlyHours,
        maxAllowedHours: maxOvertime
      }
    } catch (error) {
      safeErrorLog("EligibilityCheck", error, "Error checking overtime eligibility")
      return { requiresVPApproval: false }
    }
  }
  
  return { checkEmployeeOvertimeEligibility }
}
