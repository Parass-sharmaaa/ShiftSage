
import { Button } from "@/components/ui/button"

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
        variant={activeTab === "pending" ? "default" : "ghost"}
        onClick={() => setActiveTab("pending")}
        className="rounded-md flex-1"
      >
        Pending
      </Button>
      <Button 
        variant={activeTab === "approved" ? "default" : "ghost"}
        onClick={() => setActiveTab("approved")}
        className="rounded-md flex-1"
      >
        Approved
      </Button>
      <Button 
        variant={activeTab === "rejected" ? "default" : "ghost"}
        onClick={() => setActiveTab("rejected")}
        className="rounded-md flex-1"
      >
        Rejected
      </Button>
    </div>
  )
}
