
interface OvertimeHeaderProps {
  recordCount: number
}

export function OvertimeHeader({ recordCount }: OvertimeHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <h3 className="font-medium">Overtime Records</h3>
      <p className="text-sm text-muted-foreground">Showing {recordCount} records</p>
    </div>
  )
}
