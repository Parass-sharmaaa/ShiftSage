
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Edit2, Trash2 } from "lucide-react"
import { Shift } from "@/types"

interface ShiftsListProps {
  shifts: Shift[]
  onEdit: (shift: Shift) => void
  onDelete: (id: string) => void
}

export function ShiftsList({ shifts, onEdit, onDelete }: ShiftsListProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Shift Name</TableHead>
          <TableHead>Start Time</TableHead>
          <TableHead>End Time</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shifts.map((shift) => (
          <TableRow key={shift.id}>
            <TableCell className="font-medium">{shift.name}</TableCell>
            <TableCell>{shift.startTime}</TableCell>
            <TableCell>{shift.endTime}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button variant="ghost" size="icon" onClick={() => onEdit(shift)}>
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(shift.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
        {shifts.length === 0 && (
          <TableRow>
            <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
              No shifts configured. Click "Add Shift" to create your first shift.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
