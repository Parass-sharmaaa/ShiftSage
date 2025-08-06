import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DialogFooter } from "@/components/ui/dialog"
import { Loader2, Clock, Calendar, Users, Info } from "lucide-react"
import { Shift } from "@/types"
import { useShiftValidation } from "./useShiftValidation"
import { useShiftForm } from "./useShiftForm"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import ToggleDays from "@/components/ToggleDays"

interface ShiftDialogFormProps {
  shift: Shift | null
  onSave: (shift: Shift, isNew: boolean) => void
  onCancel: () => void
  existingShifts: Shift[]
}

export function ShiftDialogForm({ 
  shift, 
  onSave, 
  onCancel,
  existingShifts
}: ShiftDialogFormProps) {
  const { validationError, validateShift } = useShiftValidation()
  const { 
    category, 
    setCategory, 
    shiftName, 
    setShiftName, 
    startTime, 
    setStartTime, 
    endTime, 
    setEndTime,
    validFrom,
    setValidFrom,
    breakHrs,
    setBreakHrs,
    applicableDays,
    setApplicableDays,
    isSaving, 
    saveShift 
  } = useShiftForm(shift, validateShift, onSave)
  
  const [customCategory, setCustomCategory] = useState("")
  const [showCustomCategory, setShowCustomCategory] = useState(false)
  const [showCustomShiftName, setShowCustomShiftName] = useState(false)
  const [customShiftName, setCustomShiftName] = useState("")
  
  // Get unique categories from existing shifts
  const existingCategories = Array.from(new Set(existingShifts.map(s => s.name).filter(Boolean)))
  
  // Get unique shift names for the selected category
  const existingShiftNames = Array.from(new Set(existingShifts
    .filter(s => s.name === category)
    .map(s => s.code)
    .filter(Boolean)
  ))
  
  // Reset form when shift changes
  useEffect(() => {
    if (shift) {
      setCategory(shift.name || "")
      setShiftName(shift.code || "")
      setStartTime(shift.start_time || "")
      setEndTime(shift.end_time || "")
      setValidFrom(shift.valid_from || "")
      setBreakHrs(shift.break_hrs || 0)
      setApplicableDays(shift.applicable_days || [0, 1, 2, 3, 4, 5, 6])
      setShowCustomCategory(false)
      setCustomCategory("")
      setShowCustomShiftName(false)
      setCustomShiftName("")
    } else {
      setCategory("")
      setShiftName("")
      setStartTime("")
      setEndTime("")
      setValidFrom("")
      setBreakHrs(0)
      setApplicableDays([0, 1, 2, 3, 4, 5, 6])
      setShowCustomCategory(false)
      setCustomCategory("")
      setShowCustomShiftName(false)
      setCustomShiftName("")
    }
  }, [shift, setCategory, setShiftName, setStartTime, setEndTime, setValidFrom, setBreakHrs, setApplicableDays])
  
  const handleCategoryChange = (value: string) => {
    if (value === "custom") {
      setShowCustomCategory(true)
      setCategory("")
    } else {
      setShowCustomCategory(false)
      setCategory(value)
      setCustomCategory("")
    }
  }
  
  const handleCustomCategoryChange = (value: string) => {
    setCustomCategory(value)
    setCategory(value)
  }

  const handleShiftNameChange = (value: string) => {
    if (value === "custom") {
      setShowCustomShiftName(true)
      setShiftName("")
    } else {
      setShowCustomShiftName(false)
      setShiftName(value)
      setCustomShiftName("")
    }
  }

  const handleCustomShiftNameChange = (value: string) => {
    setCustomShiftName(value)
    setShiftName(value)
  }
  
  const isEditMode = !!shift
  
  return (
    <>
      <div className="space-y-6 py-4 px-4">
        {/* Row 1: Basic Information */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Users className="h-4 w-4" />
            Basic Information
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium">Category</Label>
              {showCustomCategory ? (
                <Input 
                  id="custom-category" 
                  value={customCategory} 
                  onChange={(e) => handleCustomCategoryChange(e.target.value)}
                  placeholder="Enter custom category"
                  className="h-9"
                />
              ) : (
                <Select value={category} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {existingCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                    <SelectItem value="custom">+ Add Custom Category</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="shift-name" className="text-sm font-medium">Shift Name</Label>
              {!category ? (
                <div className="text-xs text-muted-foreground p-2 border rounded-md bg-muted/30 h-9 flex items-center">
                  Select category first
                </div>
              ) : (
                <div className="flex gap-2">
                  {showCustomShiftName ? (
                    <Input 
                      id="custom-shift-name" 
                      value={customShiftName} 
                      onChange={(e) => handleCustomShiftNameChange(e.target.value)}
                      placeholder="Enter shift name"
                      className="h-9"
                    />
                  ) : (
                    <Select value={shiftName} onValueChange={handleShiftNameChange}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select shift name" />
                      </SelectTrigger>
                      <SelectContent>
                        {existingShiftNames.map((name) => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                        <SelectItem value="custom">+ Add Custom Name</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Time Configuration and Break Time */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Clock className="h-4 w-4" />
            Time Configuration
          </div>
          
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-time" className="text-sm font-medium">Start Time</Label>
              <Input 
                id="start-time" 
                type="time" 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)}
                disabled={isEditMode}
                className={`h-9 w-full ${isEditMode ? "opacity-50 cursor-not-allowed" : ""}`}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="end-time" className="text-sm font-medium">End Time</Label>
              <Input 
                id="end-time" 
                type="time" 
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)}
                disabled={isEditMode}
                className={`h-9 w-full ${isEditMode ? "opacity-50 cursor-not-allowed" : ""}`}
              />
            </div>
            
            <div className="col-span-2 space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="break-hrs" className="text-sm font-medium">Break Time</Label>
                <TooltipProvider delayDuration={25}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs whitespace-normal px-4 py-2">
                      Break time applies only if total OT hours ≥ 8
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="flex gap-1">
                <div className="flex-1">
                  <Select 
                    value={Math.floor(breakHrs).toString()} 
                    onValueChange={(value) => {
                      const hours = parseInt(value)
                      const minutes = Math.round((breakHrs % 1) * 60)
                      setBreakHrs(hours + (minutes / 60))
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Hrs" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 9 }, (_, i) => (
                        <SelectItem key={i} value={i.toString()}>
                          {i} {i === 1 ? 'hour' : 'hours'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Select 
                    value={Math.round((breakHrs % 1) * 60).toString()} 
                    onValueChange={(value) => {
                      const hours = Math.floor(breakHrs)
                      const minutes = parseInt(value)
                      setBreakHrs(hours + (minutes / 60))
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Min" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0 min</SelectItem>
                      <SelectItem value="15">15 min</SelectItem>
                      <SelectItem value="30">30 min</SelectItem>
                      <SelectItem value="45">45 min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {(() => {
                  const hours = Math.floor(breakHrs)
                  const minutes = Math.round((breakHrs % 1) * 60)
                  if (hours === 0) {
                    return `Total break: ${minutes} minute${minutes !== 1 ? 's' : ''}`
                  } else if (minutes === 0) {
                    return `Total break: ${hours} hour${hours !== 1 ? 's' : ''}`
                  } else {
                    return `Total break: ${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`
                  }
                })()}
              </p>
            </div>
          </div>
        </div>

        {/* Row 3: Valid From and Schedule */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Calendar className="h-4 w-4" />
            Schedule
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="valid-from" className="text-sm font-medium">Valid From</Label>
              <Input 
                id="valid-from" 
                type="date" 
                value={validFrom} 
                onChange={(e) => setValidFrom(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="h-9"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Applicable Days</Label>
                <div className="text-xs text-muted-foreground">
                  {applicableDays.length === 7 ? "All days" : `${applicableDays.length} days selected`}
                </div>
              </div>
              <ToggleDays
                value={applicableDays}
                onChange={setApplicableDays}
              />
              <p className="text-xs text-muted-foreground">
                Select the days when this shift is active
              </p>
            </div>
          </div>
        </div>
        
        {validationError && (
          <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md border border-destructive/20">
            {validationError}
          </div>
        )}
      </div>
      
      <DialogFooter className="pt-4 px-4">
        <Button variant="outline" onClick={onCancel} disabled={isSaving} className="h-9">
          Cancel
        </Button>
        <Button onClick={() => saveShift()} disabled={isSaving} className="h-9">
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {shift ? "Updating..." : "Adding..."}
            </>
          ) : (
            shift ? "Update Shift" : "Add Shift"
          )}
        </Button>
      </DialogFooter>
    </>
  )
}
