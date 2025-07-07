import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

interface Tab {
  id: string
  label: string
}

interface AnalyticsTabsProps {
  tabs: Tab[]
  activeTab: string
  onChange: (tabId: string) => void
  variant?: 'default' | 'outline' | 'pill'
  layoutIdPrefix?: string
}

const AnalyticsTabs = ({ 
  tabs, 
  activeTab, 
  onChange,
  variant = 'default',
  layoutIdPrefix = ''
}: AnalyticsTabsProps) => {
  // Default shadcn tabs variant
  if (variant === 'default') {
    return (
      <Tabs value={activeTab} onValueChange={onChange} className="w-full">
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    );
  }
  
  // Outline variant (button group style)
  if (variant === 'outline') {
    return (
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
    );
  }
  
  // Pill variant (modern floating pills)
  return (
    <div className="flex space-x-2 p-1 bg-muted/40 rounded-full w-fit">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <motion.button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative px-4 py-1.5 text-sm font-medium rounded-full transition-all",
              isActive 
                ? "text-primary-foreground" 
                : "text-muted-foreground hover:text-foreground"
            )}
            whileHover={{ scale: isActive ? 1 : 1.05 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut", type: "tween" }}
            style={{ willChange: "transform" }}
          >
            {isActive && (
              <motion.span
                className="absolute inset-0 bg-primary rounded-full"
                layoutId={`${layoutIdPrefix}-activePill`}
                transition={{
                  type: "tween",
                  duration: 0.15,
                  ease: "easeOut"
                }}
                style={{ willChange: "transform, opacity" }}
              />
            )}
            <span className={cn("relative z-10", isActive && "text-primary-foreground")}>
              {tab.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export default AnalyticsTabs
