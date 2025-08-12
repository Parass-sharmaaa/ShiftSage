import { memo } from "react"
import { Label } from "@/components/ui/label"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Shift } from "@/types"
import { Clock } from "lucide-react"
import { formatDayGroupsForDisplay } from "@/utils/shiftFormUtils"

interface ShiftSelectionProps {
  shifts: Shift[]
  selectedShift: string
  onShiftSelect: (shiftId: string) => void
  className?: string
}

export const ShiftSelection = memo(function ShiftSelection({
  shifts,
  selectedShift,
  onShiftSelect,
  className = ""
}: ShiftSelectionProps) {
  
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor="shift">Shift</Label>
      <Select 
        value={selectedShift} 
        onValueChange={onShiftSelect}
        required
      >
        <SelectTrigger id="shift" className="w-full">
          <SelectValue placeholder="Select a shift" />
        </SelectTrigger>
        <SelectContent>
          {shifts.map((shift) => (
            <SelectItem key={shift.id} value={shift.id}>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>
                  {shift.name} 
                  {shift.day_time_deduction && shift.day_time_deduction.length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {formatDayGroupsForDisplay(shift.day_time_deduction).map((schedule, index) => (
                        <div key={index}>{schedule}</div>
                      ))}
                    </div>
                  )}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
});
