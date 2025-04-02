
import { Badge } from "@/components/ui/badge";

export const getStatusBadge = (status: string) => {
  switch(status.toLowerCase()) {
    case 'approved':
      return <Badge className="bg-green-600 hover:bg-green-700">Approved</Badge>
    case 'rejected':
      return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>
    case 'pending':
      return <Badge variant="outline" className="text-orange-600 border-orange-600">Pending</Badge>
    case 'pending_vp_approval':
      return <Badge variant="outline" className="text-purple-600 border-purple-600">Pending VP</Badge>
    case 'active':
      return <Badge className="bg-green-600">Active</Badge>
    case 'on leave':
      return <Badge className="bg-yellow-500">On Leave</Badge>
    case 'terminated':
      return <Badge className="bg-red-600">Terminated</Badge>
    case 'suspended':
      return <Badge className="bg-orange-500">Suspended</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
};
