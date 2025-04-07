
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

interface ApproverCommentFormProps {
  comment: string
  onChange: (comment: string) => void
  onApprove: () => void
  onReject: () => void
  isApproving: boolean
  isRejecting: boolean
}

export function ApproverCommentForm({
  comment,
  onChange,
  onApprove,
  onReject,
  isApproving,
  isRejecting
}: ApproverCommentFormProps) {
  return (
    <Card className="p-4 bg-muted/30">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="comment">Comment (optional)</Label>
          <Textarea
            id="comment"
            placeholder="Enter a comment or reason for your decision..."
            value={comment}
            onChange={(e) => onChange(e.target.value)}
            className="resize-none"
            rows={3}
          />
        </div>
        
        <div className="flex flex-wrap gap-3 justify-end">
          <Button 
            variant="outline" 
            onClick={onReject} 
            disabled={isRejecting || isApproving}
          >
            {isRejecting ? 'Rejecting...' : 'Reject Request'}
          </Button>
          <Button 
            onClick={onApprove}
            disabled={isApproving || isRejecting}
          >
            {isApproving ? 'Approving...' : 'Approve Request'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
