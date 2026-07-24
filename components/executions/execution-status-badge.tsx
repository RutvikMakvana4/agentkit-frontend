import { Badge } from "@/components/ui/badge";
import type { ExecutionStatus } from "@/lib/types";

const VARIANT: Record<ExecutionStatus, "success" | "destructive" | "warning"> = {
  success: "success",
  error: "destructive",
  running: "warning",
};

export function ExecutionStatusBadge({ status }: { status: ExecutionStatus }) {
  return (
    <Badge variant={VARIANT[status]} className="capitalize">
      {status}
    </Badge>
  );
}
