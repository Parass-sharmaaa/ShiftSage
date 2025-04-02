
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface JustificationInputProps {
  justification: string
  onJustificationChange: (justification: string) => void
}

export function JustificationInput({
  justification,
  onJustificationChange
}: JustificationInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="justification">Justification</Label>
      <Textarea
        id="justification"
        value={justification}
        onChange={(e) => onJustificationChange(e.target.value)}
        placeholder="Please provide a reason for this overtime request"
        required
        rows={4}
      />
    </div>
  )
}
