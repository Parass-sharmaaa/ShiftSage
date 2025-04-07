
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { 
  Card,
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { useOvertime } from "@/contexts/overtime"
import { OvertimeRequest } from "@/types"
import { formatDate, formatHours } from "@/lib/utils"
import { toast } from "sonner"

interface ApprovalFormProps {
  request: OvertimeRequest
  type: 'approve' | 'reject'
}

export function ApprovalForm({ request, type }: ApprovalFormProps) {
  const navigate = useNavigate()
  const { approveOvertimeRequest, rejectOvertimeRequest } = useOvertime()
  const [comment, setComment] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!comment.trim()) {
      toast.error("Please provide a comment before proceeding");
      return;
    }
    
    setIsLoading(true)
    
    try {
      let success = false;
      
      if (type === 'approve') {
        success = await approveOvertimeRequest(request.id, comment);
      } else {
        success = await rejectOvertimeRequest(request.id, comment);
      }
      
      if (success) {
        toast.success(type === 'approve' ? "Request approved successfully" : "Request rejected successfully");
        navigate('/pending-requests');
      } else {
        toast.error("Failed to process the request");
      }
    } catch (error) {
      console.error("Error processing request:", error);
      toast.error("An error occurred while processing the request");
    } finally {
      setIsLoading(false);
    }
  }

  const title = type === 'approve' ? "Approve Overtime Request" : "Reject Overtime Request"
  const buttonText = type === 'approve' ? "Approve Request" : "Reject Request"
  const buttonClass = type === 'approve' ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"

  return (
    <form onSubmit={handleSubmit}>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            Review overtime request details and provide comments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-md">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Employee</h3>
                <p className="text-base">{request.employeeName || request.employee_name}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Department</h3>
                <p className="text-base">{request.department}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Date</h3>
                <p className="text-base">{formatDate(request.date)}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Hours</h3>
                <p className="text-base">{formatHours(request.hours)}</p>
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-sm font-medium text-muted-foreground">Justification</h3>
              <p className="text-base">{request.justification}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="comment">Your Comment</Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={type === 'approve' ? 
                "Provide any additional details or instructions" : 
                "Please provide a reason for rejecting this request"
              }
              required
              rows={4}
            />
          </div>
          
          <div className="flex justify-between mt-6">
            <Button 
              variant="outline" 
              type="button" 
              onClick={() => navigate('/pending-requests')}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className={buttonClass}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : buttonText}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

export default ApprovalForm
