import { Check, Loader2, Circle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RunSummary, TraceStep } from "@/components/playground/types";

function StepIcon({ status }: { status: TraceStep["status"] }) {
  if (status === "done")
    return <Check className="size-3.5 text-success" />;
  if (status === "active")
    return <Loader2 className="size-3.5 animate-spin text-primary" />;
  if (status === "error") return <X className="size-3.5 text-destructive" />;
  return <Circle className="size-3.5 text-muted-foreground/40" />;
}

export function ExecutionTrace({
  steps,
  summary,
}: {
  steps: TraceStep[];
  summary?: RunSummary;
}) {
  if (steps.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-center">
        <p className="text-sm text-muted-foreground">
          Send a message to see the agent&apos;s execution trace here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {steps.map((step, index) => (
          <div key={step.id}>
            <div className="flex items-start gap-2.5 py-1.5">
              <span className="mt-0.5 shrink-0">
                <StepIcon status={step.status} />
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "text-sm",
                    step.status === "pending"
                      ? "text-muted-foreground/60"
                      : "text-foreground",
                  )}
                >
                  {step.label}
                </p>
                {step.detail && (
                  <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                    {step.detail}
                  </p>
                )}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className="ml-[7px] h-3 w-px bg-border" />
            )}
          </div>
        ))}
      </div>

      {summary && (
        <div className="grid grid-cols-4 gap-2 border-t border-border p-3 text-center">
          <div>
            <p className="text-[10px] text-muted-foreground">Status</p>
            <p
              className={cn(
                "text-xs font-medium capitalize",
                summary.status === "success" ? "text-success" : "text-destructive",
              )}
            >
              {summary.status}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Latency</p>
            <p className="font-mono text-xs text-foreground">
              {(summary.latencyMs / 1000).toFixed(2)}s
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Tokens</p>
            <p className="font-mono text-xs text-foreground">
              {summary.tokens}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">Tool calls</p>
            <p className="font-mono text-xs text-foreground">
              {summary.toolCallCount}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
