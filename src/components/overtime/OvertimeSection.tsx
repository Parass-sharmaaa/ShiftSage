
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Filter, ChevronDown } from "lucide-react";
import DashboardTabs from "@/components/dashboard/DashboardTabs";
import { useState } from "react";
import { OvertimeRequestsTable } from "./OvertimeRequestsTable";
import { overtimeTabs, overtimeRequests } from "@/data/mockData";

export function OvertimeSection() {
  const [overtimeActiveTab, setOvertimeActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const [sortField, setSortField] = useState<string | null>(null);

  // Filter requests based on active tab and search term
  const filteredRequests = overtimeRequests
    .filter(request => {
      // Filter by tab
      if (overtimeActiveTab !== "all" && request.status !== overtimeActiveTab) return false;
      
      // Filter by search term
      if (searchTerm.trim() !== "") {
        const term = searchTerm.toLowerCase();
        return (
          request.employee.toLowerCase().includes(term) ||
          request.department.toLowerCase().includes(term) ||
          request.reason.toLowerCase().includes(term) ||
          request.id.toLowerCase().includes(term)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      if (!sortField || !sortDirection) return 0;
      
      if (sortField === "employee") {
        return sortDirection === "asc" 
          ? a.employee.localeCompare(b.employee)
          : b.employee.localeCompare(a.employee);
      }
      
      if (sortField === "date") {
        return sortDirection === "asc" 
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      
      if (sortField === "hours") {
        return sortDirection === "asc" 
          ? a.hours - b.hours
          : b.hours - a.hours;
      }
      
      return 0;
    });

  const toggleSort = (field: string) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortField(null);
      } else {
        setSortDirection("asc");
        setSortField(field);
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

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

  return (
    <>
      <DashboardTabs
        tabs={overtimeTabs}
        activeTab={overtimeActiveTab}
        onChange={setOvertimeActiveTab}
      />
      
      <Card className="mt-6">
        <CardHeader className="pb-2">
          <CardTitle>Overtime Requests</CardTitle>
          <CardDescription>
            View and manage all overtime requests across departments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <div className="relative w-full max-w-sm">
              <Input
                placeholder="Filter requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-3 pr-10"
              />
              <Filter className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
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
          
          <OvertimeRequestsTable
            requests={filteredRequests}
            selectedRequests={selectedRequests}
            toggleSelectRequest={toggleSelectRequest}
            toggleSelectAll={toggleSelectAll}
            sortField={sortField}
            sortDirection={sortDirection}
            toggleSort={toggleSort}
          />
        </CardContent>
      </Card>
    </>
  );
}
