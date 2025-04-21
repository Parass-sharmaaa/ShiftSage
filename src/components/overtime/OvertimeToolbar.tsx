import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"

interface OvertimeToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function OvertimeToolbar({ searchTerm, onSearchChange }: OvertimeToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-4 items-end md:items-center">
      <div className="flex-1 min-w-[200px]">
        <Input
          placeholder="Search by name, department, or reason"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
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
  )
}
