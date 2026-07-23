import { Wrench, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ToolCallInfo } from "@/components/playground/types";

export function ToolCallCard({ call }: { call: ToolCallInfo }) {
  return (
    <div className="w-full max-w-sm rounded-lg border border-border bg-muted/50 px-3 py-2 font-mono text-xs">
      <div className="flex items-center gap-2">
        {call.status === "running" ? (
          <Loader2 className="size-3.5 shrink-0 animate-spin text-muted-foreground" />
        ) : (
          <Wrench className="size-3.5 shrink-0 text-primary" />
        )}
        <span className="text-foreground">{call.name}()</span>
        {call.status === "success" && (
          <Check className="ml-auto size-3.5 shrink-0 text-success" />
        )}
        {typeof call.durationMs === "number" && (
          <span
            className={cn(
              "text-muted-foreground",
              call.status === "success" ? "" : "ml-auto",
            )}
          >
            {call.durationMs}ms
          </span>
        )}
      </div>
      <div className="mt-1.5 space-y-1 text-muted-foreground">
        <div className="truncate">args: {JSON.stringify(call.arguments)}</div>
        {call.result !== undefined && (
          <div className="truncate">result: {JSON.stringify(call.result)}</div>
        )}
      </div>
    </div>
  );
}
