import { User, OvertimeRequest, Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"

export const useDataRetrieval = (user: any, overtimeRequests: OvertimeRequest[], employees: User[], shifts: Shift[]) => {
  const getOvertimeRequestById = (id: string) => {
    return overtimeRequests.find(request => request.id === id) || null
  }
  
  const getUserRequests = () => {
    if (!user) return []
    return overtimeRequests.filter(request => request.employeeId === user.id)
  }
  
  const getPendingRequests = () => {
    if (!user) return []
    
    if (user?.role === 'super_admin') {
      return overtimeRequests.filter(request => 
        request.status === 'pending' || 
        request.status === 'pending_vp_approval' || 
        request.vpApprovalRequired
      )
    }
    
    if (user?.department && (user?.role === 'plant_manager' || user?.role === 'hr')) {
      return overtimeRequests.filter(request => 
        request.status === 'pending' && 
        request.department === user.department &&
        !request.vpApprovalRequired
      )
    }
    
    return []
  }
  
  const getDepartmentRequests = () => {
    if (!user) return []
    
    if (user.role === 'super_admin') {
      return overtimeRequests
    }
    
    return overtimeRequests.filter(request => request.department === user.department)
  }
  
  const getDashboardStats = () => {
    const userRequests = getUserRequests()
    const totalRequests = userRequests.length
    const pendingRequests = userRequests.filter(req => req.status === 'pending').length
    const approvedRequests = userRequests.filter(req => req.status === 'approved').length
    const rejectedRequests = userRequests.filter(req => req.status === 'rejected').length
    
    const totalHours = userRequests.reduce((sum, req) => sum + req.hours, 0)
    const approvedHours = userRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + req.hours, 0)
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    }
  }
  
  const getDepartmentEmployees = async (departmentId: string): Promise<User[]> => {
    console.log(`Getting employees for department: ${departmentId}`)
    
    if (employees && employees.length > 0) {
      const filteredEmployees = employees.filter(emp => emp.department === departmentId)
      console.log(`Found ${filteredEmployees.length} employees in department ${departmentId} from context`)
      return filteredEmployees
    }
    
    try {
      console.log(`Fetching employees for department ${departmentId} from database`)
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('department', departmentId)
        .eq('status', 'Active')
      
      if (error) {
        console.error("Error fetching department employees:", error)
        return []
      }
      
      if (data && data.length > 0) {
        const mappedEmployees = data.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          email: emp.email,
          role: emp.role,
          department: emp.department,
          position: emp.position
        }))
        console.log(`Found ${mappedEmployees.length} employees in department ${departmentId} from database`)
        return mappedEmployees
      } else {
        console.log(`No employees found in department ${departmentId} in database`)
        return []
      }
    } catch (error) {
      console.error("Error fetching department employees:", error)
      return []
    }
  }
  
  const getAllEmployees = async (): Promise<User[]> => {
    console.log("Getting all employees")
    
    if (employees && employees.length > 0) {
      console.log(`Returning ${employees.length} employees from context`)
      return employees
    }
    
    try {
      console.log("Fetching all employees from database")
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('status', 'Active')
      
      if (error) {
        console.error("Error fetching all employees:", error)
        return []
      }
      
      if (data && data.length > 0) {
        const mappedEmployees = data.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          email: emp.email,
          role: emp.role,
          department: emp.department,
          position: emp.position
        }))
        console.log(`Found ${mappedEmployees.length} employees from database`)
        return mappedEmployees
      } else {
        console.log("No employees found in database")
        return []
      }
    } catch (error) {
      console.error("Error fetching all employees:", error)
      return []
    }
  }
  
  const getShifts = (): Shift[] => {
    console.log("Getting all shifts")
    if (!shifts || shifts.length === 0) {
      console.log("No shifts data available in context")
      return []
    }
    
    console.log(`Returning ${shifts.length} shifts`)
    return shifts
  }
  
  const getAllRequests = () => {
    if (user?.role === 'super_admin') {
      return overtimeRequests;
    }
    
    if (user?.department) {
      return overtimeRequests.filter(request => request.department === user.department);
    }
    
    return [];
  }
  
  return {
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    getAllRequests
  }
}
