import { OvertimeSection } from "@/components/overtime/OvertimeSection";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { PlusIcon } from "lucide-react";

export default function Overtime() {
  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Overtime</h1>
        <Button asChild aria-label="Create new overtime request" className="flex items-center gap-2">
  <Link to="/submit-request">
    <PlusIcon className="h-4 w-4 mr-2" />
    New Request
  </Link>
</Button>
      </div>
      <OvertimeSection />
    </div>
  );
}
