
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const OvertimeRequests = () => {
  const [requests, setRequests] = useState([]);
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overtime Requests</h1>
          <p className="text-muted-foreground">
            Manage overtime requests for your team
          </p>
        </div>
        <Button>New Request</Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-muted-foreground">No overtime requests found</p>
              <Button variant="outline" className="mt-4">Create your first request</Button>
            </div>
          ) : (
            <div>Request list will go here</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OvertimeRequests;
