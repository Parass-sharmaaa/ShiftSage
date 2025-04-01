
import { useState } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

interface Tab {
  id: string
  label: string
}

interface AnalyticsTabsProps {
  tabs: Tab[]
  activeTab: string
  onChange: (tabId: string) => void
  variant?: 'default' | 'outline'
}

const AnalyticsTabs = ({ 
  tabs, 
  activeTab, 
  onChange,
  variant = 'default'
}: AnalyticsTabsProps) => {
  return variant === 'default' ? (
    <Tabs value={activeTab} onValueChange={onChange} className="w-full">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  ) : (
    <div className="flex border rounded-md overflow-hidden mb-6 w-fit">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "px-6 py-3 text-sm font-medium transition-colors",
            activeTab === tab.id
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export default AnalyticsTabs
