import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const OvertimeRequests = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overtime Requests</h1>
          <p className="text-muted-foreground">
            Manage overtime requests for your team
          </p>
        </div>
        <Button asChild aria-label="Create new overtime request" className="flex items-center gap-2">
  <a href="/submit-request">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
    New Request
  </a>
</Button>
      </div>
      
      <Card>
        <CardContent>
          <div className="text-center py-6">
            <p className="text-muted-foreground">No overtime requests found</p>
            <Button asChild variant="secondary" aria-label="Create your first overtime request" className="flex items-center gap-2 mt-4">
  <a href="/submit-request">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
    Create your first request
  </a>
</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OvertimeRequests;
