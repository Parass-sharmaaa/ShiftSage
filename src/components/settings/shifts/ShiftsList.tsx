
import type { Database } from "@/types/supabase-types"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Clock, Edit, Trash2, X, Calendar } from "lucide-react"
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
import { useState } from "react"

type ShiftRow = Database['ShiftSage']['Tables']['shifts']['Row']

interface ShiftsListProps {
  shifts: ShiftRow[]
  onEditShift: (shift: ShiftRow) => void
  onRemoveShift: (shiftId: string) => void
  onDeleteShift: (shiftId: string) => void
}

export function ShiftsList({ shifts, onEditShift, onRemoveShift, onDeleteShift }: ShiftsListProps) {
  const [shiftToRemove, setShiftToRemove] = useState<string | null>(null)
  const [shiftToDelete, setShiftToDelete] = useState<string | null>(null)
  
  // Helper function to format applicable days for display
  const formatApplicableDays = (applicableDays: number[] | null): string => {
    if (!applicableDays || applicableDays.length === 0) {
      return 'All Days'
    }
    
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const selectedDays = applicableDays.map(day => dayNames[day]).join(', ')
    
    // If all 7 days are selected, show "All Days"
    if (applicableDays.length === 7) {
      return 'All Days'
    }
    
    return selectedDays
  }
  
  if (shifts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No shifts have been configured yet.
      </div>
    )
  }
  
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead>Shift Name</TableHead>
            <TableHead>Start Time</TableHead>
            <TableHead>End Time</TableHead>
            <TableHead>Break (hrs)</TableHead>
            <TableHead>Applicable Days</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shifts.map((shift) => (
            <TableRow key={shift.id}>
              <TableCell className="font-medium">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                  {shift.name}
                </div>
              </TableCell>
              <TableCell>{shift.code || '-'}</TableCell>
              <TableCell>{shift.start_time || '-'}</TableCell>
              <TableCell>{shift.end_time || '-'}</TableCell>
              <TableCell>{shift.break_hrs || '-'}</TableCell>
              <TableCell>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-sm">
                    {formatApplicableDays(shift.applicable_days)}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  shift.is_active 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {shift.is_active ? 'Active' : 'Inactive'}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" size="sm" onClick={() => onEditShift(shift)}>
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  {shift.is_active && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShiftToRemove(shift.id)}
                      className="text-orange-600 hover:text-orange-700"
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove</span>
                    </Button>
                  )}
                  {!shift.is_active && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShiftToDelete(shift.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete</span>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      {/* Remove Shift Dialog */}
      <AlertDialog open={!!shiftToRemove} onOpenChange={() => setShiftToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Shift</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the shift as inactive. The shift will no longer be available for new assignments, but existing assignments will remain unchanged.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (shiftToRemove) {
                  onRemoveShift(shiftToRemove);
                  setShiftToRemove(null);
                }
              }}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Delete Shift Dialog */}
      <AlertDialog open={!!shiftToDelete} onOpenChange={() => setShiftToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Shift</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the shift. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (shiftToDelete) {
                  onDeleteShift(shiftToDelete);
                  setShiftToDelete(null);
                }
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
