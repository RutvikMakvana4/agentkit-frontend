import { cn } from "@/lib/utils";
import type { AgentStatus } from "@/lib/types";

export function StatusDot({
  status,
  className,
}: {
  status: AgentStatus;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "active" ? "bg-success" : "bg-muted-foreground",
        )}
      />
      <span
        className={cn(
          "text-xs capitalize",
          status === "active" ? "text-success" : "text-muted-foreground",
        )}
      >
        {status}
      </span>
    </span>
  );
}
