import { Button } from "@/components/ui/button"

interface OvertimeFormActionsProps {
  isLoading: boolean
  onCancel: () => void
}

export function OvertimeFormActions({
  isLoading,
  onCancel
}: OvertimeFormActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Submitting..." : "Submit Request"}
      </Button>
    </div>
  )
}
