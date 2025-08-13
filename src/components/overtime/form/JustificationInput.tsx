import { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select,
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "sonner"
import logger from "@/lib/logger"
import { useQuery } from "@tanstack/react-query"

interface OvertimeReason {
  id: string
  code: string
  main_title: string
  reason: string
  date_created: string
}

interface JustificationInputProps {
  justification: string
  onJustificationChange: (justification: string) => void
  // Additional props for custom reason handling
  onReasonModeChange?: (mode: 'dropdown' | 'custom') => void
  onCustomReasonData?: (data: { main_title: string; reason_text: string }) => void
}

export function JustificationInput({
  onJustificationChange,
  onReasonModeChange,
  onCustomReasonData
}: JustificationInputProps) {
  const [overtimeReasons, setOvertimeReasons] = useState<OvertimeReason[]>([])
  const [mainTitles, setMainTitles] = useState<string[]>([])
  const [selectedMainTitle, setSelectedMainTitle] = useState<string>("")
  const [availableReasons, setAvailableReasons] = useState<OvertimeReason[]>([])
  const [selectedReasonId, setSelectedReasonId] = useState<string>("")
  const [isCustomMode, setIsCustomMode] = useState(false)
  const [customReasonText, setCustomReasonText] = useState("")
  
  // Use React Query: this will hit cache instantly if prefetched on login
  const { data: prefetchedReasons = [], isLoading: reasonsLoading } = useQuery({
    queryKey: ['overtime_reasons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('overtime_reasons')
        .select('*')
        .order('main_title', { ascending: true })
        .order('reason', { ascending: true })
      if (error) {
        logger.error('Error fetching overtime reasons:', { error: error.message })
        toast.error('Failed to load overtime reasons')
        return [] as OvertimeReason[]
      }
      return data || []
    },
    staleTime: 10 * 60 * 1000,
  })

  // Sync local state when prefetched reasons are available
  useEffect(() => {
    setOvertimeReasons(prefetchedReasons)
  }, [prefetchedReasons])

  // Derive unique main titles from reasons
  useEffect(() => {
    const uniqueMainTitles = [...new Set(overtimeReasons.map(reason => reason.main_title))]
    setMainTitles(uniqueMainTitles)
  }, [overtimeReasons])

  // Update available reasons when main title changes
  useEffect(() => {
    if (selectedMainTitle) {
      const filtered = overtimeReasons.filter(reason => reason.main_title === selectedMainTitle)
      setAvailableReasons(filtered)
      setSelectedReasonId("") // Reset reason selection
    } else {
      setAvailableReasons([])
      setSelectedReasonId("")
    }
  }, [selectedMainTitle, overtimeReasons])

  // Handle main title selection
  const handleMainTitleChange = (value: string) => {
    if (value === "other") {
      setIsCustomMode(true)
      setSelectedMainTitle("")
      setSelectedReasonId("")
      setCustomReasonText("")
      onReasonModeChange?.('custom')
    } else {
      setIsCustomMode(false)
      setSelectedMainTitle(value)
      setCustomReasonText("")
      onReasonModeChange?.('dropdown')
    }
  }

  // Handle specific reason selection
  const handleReasonChange = (value: string) => {
    if (value === "specify_other") {
      // Show custom text input for this main category
      setSelectedReasonId("specify_other")
      setCustomReasonText("")
    } else {
      setSelectedReasonId(value)
      setCustomReasonText("")
      
      // Update the parent component with the selected reason ID
      onJustificationChange(value)
    }
  }

  // Handle custom reason input changes
  const handleCustomReasonTextChange = (text: string) => {
    setCustomReasonText(text)
    
    if (selectedMainTitle && selectedReasonId === "specify_other") {
      // Custom reason within a selected main category
      onCustomReasonData?.({
        main_title: selectedMainTitle,
        reason_text: text
      })
    } else if (isCustomMode) {
      // Completely custom reason - use "Other" as main_title
      onCustomReasonData?.({
        main_title: "Other",
        reason_text: text
      })
    }
  }

  if (reasonsLoading) {
    return (
      <div className="space-y-2">
        <div className="h-10 w-full bg-muted animate-pulse rounded-md" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Category + Specific Reason in one row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Main Category Selection */}
        <div className="col-span-12 sm:col-span-6 space-y-2">
          <Label className="text-xs text-muted-foreground">Justification - Category</Label>
          <Select value={isCustomMode ? "other" : selectedMainTitle} onValueChange={handleMainTitleChange}>
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Select reason category..." />
            </SelectTrigger>
            <SelectContent className="max-h-[250px] overflow-y-auto">
              {mainTitles.map((title) => (
                <SelectItem key={title} value={title} className="py-2.5">
                  {title}
                </SelectItem>
              ))}
              <SelectItem value="other" className="py-2.5 font-medium">
                Other (specify custom reason)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Specific Reason Selection */}
        {selectedMainTitle && !isCustomMode && (
          <div className="col-span-12 sm:col-span-6 space-y-2">
            <Label className="text-xs text-muted-foreground">Justification - Specific reason</Label>
            <Select value={selectedReasonId} onValueChange={handleReasonChange}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select specific reason..." />
              </SelectTrigger>
              <SelectContent className="max-h-[250px] overflow-y-auto">
                {availableReasons.map((reason) => (
                  <SelectItem key={reason.id} value={reason.id} className="py-2.5">
                    {reason.reason}
                  </SelectItem>
                ))}
                <SelectItem value="specify_other" className="py-2.5 font-medium">
                  Specify other reason for this category
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Single Custom Reason Text Input */}
      {((selectedReasonId === "specify_other" && selectedMainTitle) || isCustomMode) && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            {isCustomMode ? "Custom Reason" : "Custom Reason for this Category"}
          </Label>
          <Textarea
            value={customReasonText}
            onChange={(e) => handleCustomReasonTextChange(e.target.value)}
            placeholder={isCustomMode 
              ? "Describe your custom reason..." 
              : `Specify other reason for ${selectedMainTitle}...`
            }
            className="min-h-[80px] resize-none"
            rows={3}
            required
          />
        </div>
      )}
    </div>
  )
}
