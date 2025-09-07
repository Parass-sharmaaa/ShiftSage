import { Button } from "@/components/ui/button"
import { OvertimeStatus } from "@/types/enums"

interface OvertimeFilterTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function OvertimeFilterTabs({ activeTab, setActiveTab }: OvertimeFilterTabsProps) {
  return (
    <div className="flex space-x-2 mb-6 bg-background rounded-lg p-1 border">
      <Button 
        variant={activeTab === "all" ? "default" : "ghost"}
        onClick={() => setActiveTab("all")}
        className="rounded-md flex-1"
      >
        All Requests
      </Button>
      <Button 
        variant={activeTab === OvertimeStatus.PENDING ? "default" : "ghost"}
        onClick={() => setActiveTab(OvertimeStatus.PENDING)}
        className="rounded-md flex-1"
      >
        Pending
      </Button>
      <Button 
        variant={activeTab === OvertimeStatus.APPROVED ? "default" : "ghost"}
        onClick={() => setActiveTab(OvertimeStatus.APPROVED)}
        className="rounded-md flex-1"
      >
        Approved
      </Button>
      <Button 
        variant={activeTab === OvertimeStatus.REJECTED ? "default" : "ghost"}
        onClick={() => setActiveTab(OvertimeStatus.REJECTED)}
        className="rounded-md flex-1"
      >
        Rejected
      </Button>
    </div>
  )
}
