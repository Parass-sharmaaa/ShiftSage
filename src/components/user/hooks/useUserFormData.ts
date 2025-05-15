import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client"
import logger from '@/lib/logger';

export const useUserFormData = (open: boolean) => {
  const [dbDepartments, setDbDepartments] = useState<string[]>([]);
  const [dbShifts, setDbShifts] = useState<string[]>([]);
  const [dbStatuses, setDbStatuses] = useState<string[]>([]);
  const [dbResidencyOptions, setDbResidencyOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch departments
      const { data: departmentsData, error: deptsError } = await supabase
        .from('departments')
        .select('id, name')
        .order('name');

      if (deptsError) {
        logger.error("Error fetching departments:", { error: deptsError.message });
      } else if (departmentsData && departmentsData.length > 0) {
        const deptNames = departmentsData.map(d => d.name);
        setDbDepartments(deptNames);
      }

      // Fetch shifts
      const { data: shiftsData, error: shiftsError } = await supabase
        .from('shifts')
        .select('id, name')
        .order('name');

      if (shiftsError) {
        logger.error("Error fetching shifts:", { error: shiftsError.message });
      } else if (shiftsData && shiftsData.length > 0) {
        const shiftNames = shiftsData.map(s => s.name);
        setDbShifts(shiftNames);
      }
      
      // Fetch status values from actual employee records
      const { data: statusData, error: statusError } = await supabase
        .from('employees')
        .select('id, name, email, role, department, position, shift, status, residency, worker_type')
        .order('name');
      
      if (statusError) {
        logger.error("Error fetching statuses:", { error: statusError.message });
      } else if (statusData && statusData.length > 0) {
        // Extract unique statuses
        const uniqueStatuses = [...new Set(statusData.map(item => item.status))];
        setDbStatuses(uniqueStatuses.length > 0 ? uniqueStatuses : ['Active', 'Inactive', 'On Leave', 'Terminated', 'Suspended']);
      } else {
        setDbStatuses(['Active', 'Inactive', 'On Leave', 'Terminated', 'Suspended']);
      }
      
      // Fetch residency values from actual employee records
      const { data: residencyData, error: residencyError } = await supabase
        .from('employees')
        .select('id, name, email, role, department, position, shift, status, residency, worker_type')
        .order('name');
      
      if (residencyError) {
        logger.error("Error fetching residency options:", { error: residencyError.message });
      } else if (residencyData && residencyData.length > 0) {
        // Extract unique residency options
        const uniqueResidency = [...new Set(residencyData.map(item => item.residency))];
        setDbResidencyOptions(uniqueResidency.length > 0 ? uniqueResidency : ['Resident', 'Non-resident']);
      } else {
        setDbResidencyOptions(['Resident', 'Non-resident']);
      }
    } catch (error) {
      logger.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    dbDepartments,
    dbShifts,
    dbStatuses,
    dbResidencyOptions,
    isLoading
  };
};
