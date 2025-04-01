
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface ProfileHeaderProps {
  employee: {
    name: string;
    position: string;
    department: string;
    status?: string;
    residency?: string;
  }
}

export function ProfileHeader({ employee }: ProfileHeaderProps) {
  return (
    <div className="flex flex-col items-center sm:flex-row sm:items-start gap-4">
      <Avatar className="h-24 w-24">
        <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
      </Avatar>
      
      <div className="space-y-1 text-center sm:text-left">
        <h2 className="text-2xl font-bold">{employee.name}</h2>
        <p className="text-muted-foreground">
          {employee.position} • {employee.department}
        </p>
        
        <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-2">
          <Badge variant="outline" className="bg-black text-white">
            {employee.status || "active"}
          </Badge>
          <Badge variant="outline">
            {employee.residency || "Resident"}
          </Badge>
        </div>
      </div>
    </div>
  )
}
