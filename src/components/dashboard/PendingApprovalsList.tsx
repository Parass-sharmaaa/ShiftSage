
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, RotateCw } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { OvertimeRequest } from "@/types"
import { getStatusColor } from "@/utils/statusUtils"

interface PendingApprovalsListProps {
  requests: OvertimeRequest[]
  loading: boolean
}

const PendingApprovalsList = ({ requests, loading }: PendingApprovalsListProps) => {
  const navigate = useNavigate()
  
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex justify-between items-center">
                <Skeleton className="h-6 w-[240px]" />
                <Skeleton className="h-4 w-[80px]" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }
  
  if (requests.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-10 text-center space-y-3">
          <RotateCw className="h-8 w-8 text-muted-foreground animate-spin" />
          <h3 className="text-lg font-medium">No pending approvals</h3>
          <p className="text-sm text-muted-foreground">
            All overtime requests have been processed
          </p>
        </CardContent>
      </Card>
    )
  }
  
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          {requests.slice(0, 5).map((request) => (
            <div key={request.id} className="flex justify-between items-center">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">{request.employee_name || request.employeeName}</span>
                  {(request.vp_approval_required || request.vpApprovalRequired) && (
                    <Badge variant="secondary" className={`text-xs ${getStatusColor('warning', 'light')}`}>VP Approval</Badge>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">
                  {request.hours} hours - {request.date}
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full border shadow-sm hover:bg-accent"
                aria-label={`View details for request ${request.id}`}
                onClick={() => navigate(`/request/${request.id}`)}
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          ))}
        </div>
        
        {requests.length > 5 && (
          <div className="mt-4 flex justify-center">
            <Button
              variant="secondary"
              size="sm"
              className="flex items-center gap-1 shadow-sm px-4 py-2"
              aria-label="View all pending approval requests"
              onClick={() => navigate('/pending-requests')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              View all {requests.length} requests
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default PendingApprovalsList
