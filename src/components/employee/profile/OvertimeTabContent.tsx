
import { OvertimeHeader } from "./OvertimeHeader"
import { OvertimeTable } from "./OvertimeTable"
import { overtimeHistory } from "./data/overtimeData"

export function OvertimeTabContent() {
  return (
    <div className="space-y-4">
      <OvertimeHeader recordCount={overtimeHistory.length} />
      <OvertimeTable />
    </div>
  )
}
