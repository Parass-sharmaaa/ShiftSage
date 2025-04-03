
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { Plus, ChevronDown, MoreHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { useOvertime } from "@/contexts/OvertimeContext";
import { formatDate } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import OvertimeForm from "@/components/overtime/OvertimeForm";

const OvertimeManagement = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const { overtimeRequests } = useOvertime();

  // Filter requests based on active tab and search term
  const filteredRequests = overtimeRequests.filter(request => {
    // Filter by tab
    if (activeTab === "pending" && request.status !== "pending") return false;
    if (activeTab === "approved" && request.status !== "approved") return false;
    if (activeTab === "rejected" && request.status !== "rejected") return false;
    
    // Filter by search term
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      return (
        request.employeeName.toLowerCase().includes(term) ||
        request.department.toLowerCase().includes(term) ||
        request.justification?.toLowerCase().includes(term) ||
        request.id.toLowerCase().includes(term)
      );
    }
    
    return true;
  });

  const toggleSelectRequest = (requestId: string) => {
    if (selectedRequests.includes(requestId)) {
      setSelectedRequests(selectedRequests.filter(id => id !== requestId));
    } else {
      setSelectedRequests([...selectedRequests, requestId]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedRequests.length === filteredRequests.length) {
      setSelectedRequests([]);
    } else {
      setSelectedRequests(filteredRequests.map(r => r.id));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-600 hover:bg-green-700">approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-500 hover:bg-red-600">rejected</Badge>;
      case "pending":
        return <Badge variant="outline" className="text-orange-600 border-orange-600">pending</Badge>;
      case "pending_vp_approval":
        return <Badge variant="outline" className="text-purple-600 border-purple-600">pending VP</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Overtime Management</h1>
        <Button onClick={() => setShowRequestForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Request
        </Button>
      </div>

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

      <Card>
        <CardHeader>
          <CardTitle>All Overtime Requests</CardTitle>
          <CardDescription>
            View and manage all overtime requests across departments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <div className="relative flex-grow max-w-md">
              <Input
                placeholder="Filter employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card">
                <DropdownMenuItem>
                  <Checkbox id="show-id" checked className="mr-2" />
                  <label htmlFor="show-id">Request ID</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-employee" checked className="mr-2" />
                  <label htmlFor="show-employee">Employee</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-department" checked className="mr-2" />
                  <label htmlFor="show-department">Department</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-date" checked className="mr-2" />
                  <label htmlFor="show-date">Date</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-hours" checked className="mr-2" />
                  <label htmlFor="show-hours">Hours</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-reason" checked className="mr-2" />
                  <label htmlFor="show-reason">Reason</label>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Checkbox id="show-status" checked className="mr-2" />
                  <label htmlFor="show-status">Status</label>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[50px]">
                    <Checkbox 
                      checked={selectedRequests.length === filteredRequests.length && filteredRequests.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-4 text-muted-foreground">
                      No overtime requests found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequests.map(request => (
                    <TableRow key={request.id} className="hover:bg-muted/50">
                      <TableCell>
                        <Checkbox 
                          checked={selectedRequests.includes(request.id)}
                          onCheckedChange={() => toggleSelectRequest(request.id)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{request.id.substring(0, 7)}</TableCell>
                      <TableCell>{request.employeeName}</TableCell>
                      <TableCell>{request.department}</TableCell>
                      <TableCell>{formatDate(request.date)}</TableCell>
                      <TableCell>{request.hours}</TableCell>
                      <TableCell>{request.justification?.substring(0, 30) || "-"}</TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card">
                            <DropdownMenuItem asChild>
                              <Link to={`/request/${request.id}`}>View details</Link>
                            </DropdownMenuItem>
                            {request.status === 'pending' && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link to={`/approve/${request.id}`}>Approve</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to={`/reject/${request.id}`}>Reject</Link>
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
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
  );
};

export default OvertimeManagement;
