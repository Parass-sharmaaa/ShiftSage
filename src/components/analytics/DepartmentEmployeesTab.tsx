
import { useState, memo } from "react"
import { OvertimeRequest } from "@/types"
import EmployeeOvertimePieChart from "./EmployeeOvertimePieChart"
import CalendarHeatmap from "./CalendarHeatmap"

interface DepartmentEmployeesTabProps {
  departmentRequests: OvertimeRequest[]
  chartsReady: boolean
}

const DepartmentEmployeesTab = memo(function DepartmentEmployeesTab({ 
  departmentRequests, 
  chartsReady 
}: DepartmentEmployeesTabProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null)
  
  const handleEmployeeSelect = (employeeName: string | null) => {
    setSelectedEmployee(employeeName)
  }
  
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <EmployeeOvertimePieChart 
        data={departmentRequests} 
        isLoading={!chartsReady}
        onEmployeeSelect={handleEmployeeSelect}
        selectedEmployee={selectedEmployee}
      />
      
      <CalendarHeatmap
        data={departmentRequests}
        isLoading={!chartsReady}
        selectedEmployee={selectedEmployee}
      />
    </div>
  )
});

export default DepartmentEmployeesTab
