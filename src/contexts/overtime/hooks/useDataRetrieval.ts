import { User, OvertimeRequest, Shift } from "@/types"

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
  
  const getDepartmentEmployees = (departmentId: string): User[] => {
    console.log(`Getting employees for department: ${departmentId}`)
    if (!employees || employees.length === 0) {
      console.log("No employees data available in context")
      return [
        {
          id: "emp-1",
          name: "John Doe",
          department: departmentId,
          position: "Engineer",
          role: "employee",
          email: "john@example.com",
          isActive: true
        },
        {
          id: "emp-2",
          name: "Jane Smith",
          department: departmentId,
          position: "Designer",
          role: "employee",
          email: "jane@example.com",
          isActive: true
        }
      ] as User[]
    }
    
    const filteredEmployees = employees.filter(emp => emp.department === departmentId)
    console.log(`Found ${filteredEmployees.length} employees in department ${departmentId}`)
    return filteredEmployees
  }
  
  const getAllEmployees = (): User[] => {
    console.log("Getting all employees")
    if (!employees || employees.length === 0) {
      console.log("No employees data available in context, returning mock data")
      return [
        {
          id: "emp-1",
          name: "John Doe",
          department: "Engineering",
          position: "Engineer",
          role: "employee",
          email: "john@example.com",
          isActive: true
        },
        {
          id: "emp-2",
          name: "Jane Smith",
          department: "Design",
          position: "Designer",
          role: "employee",
          email: "jane@example.com", 
          isActive: true
        },
        {
          id: "emp-3",
          name: "Bob Johnson",
          department: "Marketing",
          position: "Manager",
          role: "manager",
          email: "bob@example.com",
          isActive: true
        }
      ] as User[]
    }
    
    console.log(`Returning ${employees.length} employees`)
    return employees
  }
  
  const getShifts = (): Shift[] => {
    console.log("Getting all shifts")
    if (!shifts || shifts.length === 0) {
      console.log("No shifts data available in context, returning mock data")
      return [
        {
          id: "shift-1",
          name: "Morning Shift",
          startTime: "06:00",
          endTime: "14:00"
        },
        {
          id: "shift-2", 
          name: "Day Shift",
          startTime: "09:00",
          endTime: "17:00"
        },
        {
          id: "shift-3",
          name: "Evening Shift", 
          startTime: "14:00",
          endTime: "22:00"
        }
      ] as Shift[]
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
