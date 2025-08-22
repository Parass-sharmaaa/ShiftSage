import React from 'react';
import { ExtendedOvertimeRequest } from '@/types/supabase-types';
import { formatDate, formatHours } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckIcon, XIcon, Clock, CalendarIcon, Building2, User, FileText, ShieldAlert } from 'lucide-react';
import { useOvertime } from '@/contexts/overtime/useOvertime';
import { toast } from 'sonner';

interface RequestDetailsModalProps {
  request: ExtendedOvertimeRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

export function RequestDetailsModal({
  request,
  isOpen,
  onClose,
  onApprove,
  onReject
}: RequestDetailsModalProps) {
  const { approveOvertimeRequest, rejectOvertimeRequest } = useOvertime();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleApprove = async () => {
    if (!request) return;
    
    try {
      setIsLoading(true);
      await approveOvertimeRequest(request.id, "");
      if (onApprove) onApprove(request.id);
      onClose();
    } catch (error) {
      toast.error('Failed to approve request');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    if (!request) return;
    
    try {
      setIsLoading(true);
      await rejectOvertimeRequest(request.id, "");
      if (onReject) onReject(request.id);
      onClose();
    } catch (error) {
      toast.error('Failed to reject request');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 border-green-300">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 border-red-300">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>;
      case 'pending_vp_approval':
        return <Badge className="bg-purple-100 text-purple-800 border-purple-300">Pending VP</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (!request) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Overtime Request Details</DialogTitle>
          <DialogDescription>
            Review the overtime request details below
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <User className="h-4 w-4" /> Employee
            </div>
            <div className="col-span-3 font-medium">{request.employee_name}</div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Building2 className="h-4 w-4" /> Department
            </div>
            <div className="col-span-3">{request.department}</div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CalendarIcon className="h-4 w-4" /> Date
            </div>
            <div className="col-span-3">{formatDate(request.date)}</div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" /> Hours
            </div>
            <div className="col-span-3">{formatHours(request.hours)}</div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FileText className="h-4 w-4" /> Justification
            </div>
            <div className="col-span-3">
              <p className="text-sm">{request.justification_text || request.justification}</p>
            </div>
          </div>

          {/* NEW: Shift Information Display */}
          {(request.shift_assignment_id || request.shift_id) && (
            <div className="grid grid-cols-4 items-center gap-4">
              <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Building2 className="h-4 w-4" /> Shift
              </div>
              <div className="col-span-3">
                <p className="text-sm">
                  {request.shift_assignment_id 
                    ? `Assigned Shift (ID: ${request.shift_assignment_id})` 
                    : `Selected Shift (ID: ${request.shift_id})`
                  }
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-4 items-center gap-4">
            <div className="col-span-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              Status
            </div>
            <div className="col-span-3">
              {getStatusBadge(request.status)}
            </div>
          </div>

          {(request.vp_approval_required || request.status === 'pending_vp_approval') && (
            <div className="bg-amber-50 p-3 rounded-md border border-amber-200 flex items-start gap-2 mt-2">
              <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">VP Approval Required</p>
                <p className="text-xs text-amber-700 mt-1">
                  This request requires VP approval as it exceeds the monthly overtime threshold.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            {(request.status === 'pending' || request.status === 'pending_vp_approval') && (
              <>
                <Button 
                  variant="destructive" 
                  onClick={handleReject} 
                  disabled={isLoading}
                  className="flex items-center gap-1"
                >
                  <XIcon className="h-4 w-4" />
                  Reject
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={handleApprove} 
                  disabled={isLoading}
                  className="flex items-center gap-1"
                >
                  <CheckIcon className="h-4 w-4" />
                  Approve
                </Button>
              </>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RequestDetailsModal;
