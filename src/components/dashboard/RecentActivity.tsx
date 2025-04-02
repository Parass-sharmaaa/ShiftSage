
import { OvertimeRequest } from "@/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

interface RecentActivityProps {
  requests: OvertimeRequest[]
}

const RecentActivity = ({ requests }: RecentActivityProps) => {
  // Sort requests by submission/update date
  const sortedRequests = [...requests].sort((a, b) => {
    const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : new Date(a.submittedAt).getTime()
    const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : new Date(b.submittedAt).getTime()
    return dateB - dateA
  }).slice(0, 5)
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">Recent Activity</CardTitle>
        <CardDescription>Latest overtime approvals and requests</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {sortedRequests.map((request) => (
          <div key={request.id} className="flex items-start gap-4">
            <Avatar className="h-10 w-10">
              <div className="bg-muted h-full w-full rounded-full" />
            </Avatar>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium">{request.employeeName}</span>
                  {request.status === 'pending' && (
                    <span className="text-muted-foreground"> requested </span>
                  )}
                  {request.status === 'pending_vp_approval' && (
                    <span className="text-muted-foreground"> requested VP approval for </span>
                  )}
                  {request.status === 'approved' && (
                    <span className="text-muted-foreground"> approved </span>
                  )}
                  {request.status === 'rejected' && (
                    <span className="text-muted-foreground"> rejected </span>
                  )}
                  <span className="text-muted-foreground">{request.hours} hours of overtime in </span>
                  <span className="text-muted-foreground">{request.department}</span>
                </div>
                <StatusBadge status={request.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {request.updatedAt
                  ? formatDistanceToNow(new Date(request.updatedAt), { addSuffix: true })
                  : formatDistanceToNow(new Date(request.submittedAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

const StatusBadge = ({ status }: { status: OvertimeRequest['status'] }) => {
  if (status === 'pending') {
    return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">pending</Badge>
  }
  if (status === 'pending_vp_approval') {
    return <Badge variant="outline" className="bg-purple-100 text-purple-800 hover:bg-purple-100">pending VP</Badge>
  }
  if (status === 'approved') {
    return <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">approved</Badge>
  }
  if (status === 'rejected') {
    return <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100">rejected</Badge>
  }
  return null
}

export default RecentActivity
