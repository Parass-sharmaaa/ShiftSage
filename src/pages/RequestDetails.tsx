
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useOvertime } from "@/contexts/overtime";
import RequestDetail from "@/components/overtime/RequestDetail";
import { Spinner } from "@/components/ui/spinner";
import { OvertimeRequest } from "@/types";

export function RequestDetails() {
  const { id } = useParams<{ id: string }>();
  const { getOvertimeRequestById, loading } = useOvertime();
  const [request, setRequest] = useState<OvertimeRequest | null>(null);

  useEffect(() => {
    if (id) {
      const overtimeRequest = getOvertimeRequestById(id);
      setRequest(overtimeRequest);
    }
  }, [id, getOvertimeRequestById]);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="rounded-lg border bg-card p-6 text-center">
        <h2 className="text-lg font-semibold">Request Not Found</h2>
        <p className="text-muted-foreground mt-2">
          The overtime request you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  return <RequestDetail request={request} />;
}

export default RequestDetails;
