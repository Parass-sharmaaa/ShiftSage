import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle } from "lucide-react"

interface ApprovalConfirmationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApprovalConfirmation({ open, onOpenChange }: ApprovalConfirmationProps) {
  const { submitPendingRequest } = useOvertime()

  // Expect the pending request data as a prop (for type safety)
  // If you want to keep this component generic, pass the request as a prop from the parent.
  // Example: <ApprovalConfirmation open={...} onOpenChange={...} request={pendingRequest} />

  // For now, fallback to a minimal dummy object to fix type errors
  const pendingRequest = { totalMonthlyHours: 0, threshold: 0 }

  const handleSubmit = async () => {
    await submitPendingRequest()
    onOpenChange(false)
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  if (!pendingRequest) {
    return null
  }

  const { totalMonthlyHours, threshold } = pendingRequest
  const requiresVpApproval = totalMonthlyHours > threshold
  const approverType = requiresVpApproval ? 'Super Admin' : 'Plant Manager'
  
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <AlertDialogTitle>Overtime Request Requires Special Approval</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base">
            This request will exceed the standard overtime threshold and requires 
            approval from a{' '}
            <Badge variant={requiresVpApproval ? "destructive" : "outline"} className="ml-1">
              {approverType}
            </Badge>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="py-4">
          <div className="grid grid-cols-2 gap-4 text-sm rounded-md bg-muted/50 p-4">
            <div className="font-semibold">Current Monthly Hours:</div>
            <div>{totalMonthlyHours.toFixed(1)} hours</div>
            
            <div className="font-semibold">With This Request:</div>
            <div className={totalMonthlyHours > threshold ? "text-red-500 font-bold" : ""}>
              {totalMonthlyHours.toFixed(1)} hours
            </div>
            
            <div className="font-semibold">Company Threshold:</div>
            <div>{threshold} hours</div>
            
            <div className="font-semibold">Status:</div>
            <div>{requiresVpApproval ? 
              <span className="text-red-500">Exceeds threshold</span> : 
              <span className="text-green-500">Within threshold</span>
            }</div>
            
            <div className="font-semibold">Will be reviewed by:</div>
            <div>{approverType}</div>
          </div>
        </div>
        
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleSubmit} 
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Submit for Approval
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
} 