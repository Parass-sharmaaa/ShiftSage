
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card"
import { useOvertime } from "@/contexts/OvertimeContext"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import OvertimeForm from "@/components/overtime/OvertimeForm"
import { OvertimeFilterTabs } from "@/components/overtime/OvertimeFilterTabs"
import { OvertimeToolbar } from "@/components/overtime/OvertimeToolbar"
import { OvertimeRequestsTable } from "@/components/overtime/OvertimeRequestsTable"

const OvertimeManagement = () => {
  const [activeTab, setActiveTab] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [showRequestForm, setShowRequestForm] = useState(false)
  const { overtimeRequests } = useOvertime()

  // Filter requests based on active tab and search term
  const filteredRequests = overtimeRequests.filter(request => {
    // Filter by tab
    if (activeTab === "pending" && request.status !== "pending") return false
    if (activeTab === "approved" && request.status !== "approved") return false
    if (activeTab === "rejected" && request.status !== "rejected") return false
    
    // Filter by search term
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase()
      return (
        request.employeeName.toLowerCase().includes(term) ||
        request.department.toLowerCase().includes(term) ||
        request.justification?.toLowerCase().includes(term) ||
        request.id.toLowerCase().includes(term)
      )
    }
    
    return true
  })

  const toggleSelectRequest = (requestId: string) => {
    if (selectedRequests.includes(requestId)) {
      setSelectedRequests(selectedRequests.filter(id => id !== requestId))
    } else {
      setSelectedRequests([...selectedRequests, requestId])
    }
  }

  const toggleSelectAll = () => {
    if (selectedRequests.length === filteredRequests.length) {
      setSelectedRequests([])
    } else {
      setSelectedRequests(filteredRequests.map(r => r.id))
    }
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Overtime Management</h1>
        <Button onClick={() => setShowRequestForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Request
        </Button>
      </div>

      <OvertimeFilterTabs 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      <Card>
        <CardHeader>
          <CardTitle>All Overtime Requests</CardTitle>
          <CardDescription>
            View and manage all overtime requests across departments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OvertimeToolbar 
            searchTerm={searchTerm} 
            onSearchChange={setSearchTerm} 
          />

          <OvertimeRequestsTable 
            filteredRequests={filteredRequests}
            selectedRequests={selectedRequests}
            toggleSelectRequest={toggleSelectRequest}
            toggleSelectAll={toggleSelectAll}
          />
        </CardContent>
      </Card>

      {/* Dialog for New Request Form */}
      <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Submit Overtime Request</DialogTitle>
            <DialogDescription>
              Fill out this form to submit a new overtime request
            </DialogDescription>
          </DialogHeader>
          <OvertimeForm onRequestSubmitted={() => setShowRequestForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default OvertimeManagement
