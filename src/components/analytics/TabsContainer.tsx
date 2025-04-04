
import { useState, memo } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import BarChartCard from "./BarChartCard"
import PieChartCard from "./PieChartCard"
import LineChartCard from "./LineChartCard"
import { OvertimeByDepartment, OvertimeTrend } from "@/types"

interface TabsContainerProps {
  overtimeByDepartment: OvertimeByDepartment[]
  overtimeTrend: OvertimeTrend[]
  chartsReady: boolean
}

const TabsContainer = memo(function TabsContainer({ 
  overtimeByDepartment,
  overtimeTrend,
  chartsReady
}: TabsContainerProps) {
  const [activeTab, setActiveTab] = useState("departments")
  
  return (
    <Tabs defaultValue="departments" value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="departments">Department Analysis</TabsTrigger>
        <TabsTrigger value="trends">Overtime Trends</TabsTrigger>
      </TabsList>
      
      <TabsContent value="departments" className="space-y-6">
        <BarChartCard 
          data={overtimeByDepartment} 
          isLoading={!chartsReady} 
        />
        
        <PieChartCard 
          data={overtimeByDepartment} 
          isLoading={!chartsReady} 
        />
      </TabsContent>
      
      <TabsContent value="trends" className="space-y-6">
        <LineChartCard 
          data={overtimeTrend} 
          isLoading={!chartsReady} 
        />
      </TabsContent>
    </Tabs>
  )
});

export default TabsContainer
