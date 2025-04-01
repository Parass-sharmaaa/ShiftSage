
import { useState } from "react"
import { cn } from "@/lib/utils"

interface Tab {
  id: string
  label: string
}

interface DashboardTabsProps {
  tabs: Tab[]
  activeTab: string
  onChange: (tabId: string) => void
}

const DashboardTabs = ({ tabs, activeTab, onChange }: DashboardTabsProps) => {
  return (
    <div className="inline-flex items-center rounded-lg bg-muted p-1 mb-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-all",
            activeTab === tab.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:bg-background/50 hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export default DashboardTabs
