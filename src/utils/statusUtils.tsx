import { Badge } from "@/components/ui/badge";
import { EmployeeStatus } from '@/contexts/employees/EmployeesContext';
import { OvertimeStatus } from '@/types/enums';

export const getStatusBadge = (status: string) => {
  switch(status.toLowerCase()) {
    case OvertimeStatus.APPROVED:
      return <Badge className="bg-green-600 hover:bg-green-700">Approved</Badge>
    case OvertimeStatus.REJECTED:
      return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>
    case OvertimeStatus.PENDING:
      return <Badge variant="outline" className="text-orange-600 border-orange-600">Pending</Badge>
    case OvertimeStatus.PENDING_VP_APPROVAL:
      return <Badge variant="outline" className="text-purple-600 border-purple-600">Pending VP</Badge>
    case OvertimeStatus.PENDING_DH_APPROVAL:
      return <Badge variant="outline" className="text-blue-600 border-blue-600">Pending DH</Badge>
    case OvertimeStatus.PENDING_PM_APPROVAL:
      return <Badge variant="outline" className="text-indigo-600 border-indigo-600">Pending PM</Badge>
    case EmployeeStatus.ACTIVE.toLowerCase():
      return <Badge className="bg-green-600">{EmployeeStatus.ACTIVE}</Badge>
    case 'on leave':
      return <Badge className="bg-yellow-500">On Leave</Badge>
    case EmployeeStatus.TERMINATED.toLowerCase():
      return <Badge className="bg-red-600">{EmployeeStatus.TERMINATED}</Badge>
    case EmployeeStatus.SUSPENDED.toLowerCase():
      return <Badge className="bg-orange-500">{EmployeeStatus.SUSPENDED}</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
};
