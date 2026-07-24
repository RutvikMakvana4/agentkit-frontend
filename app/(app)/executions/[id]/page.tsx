import { notFound } from "next/navigation";
import { ExecutionTrace } from "@/components/playground/execution-trace";
import { ExecutionStatusBadge } from "@/components/executions/execution-status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { getExecution } from "@/lib/mock-data";
import {
  executionToTraceSteps,
  executionToSummary,
} from "@/lib/execution-utils";

export default async function ExecutionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const execution = await getExecution(id);

  if (!execution) {
    notFound();
  }

  const steps = executionToTraceSteps(execution);
  const summary = executionToSummary(execution);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-foreground">
            {execution.agentName}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {new Date(execution.createdAt).toLocaleString()}
          </p>
        </div>
        <ExecutionStatusBadge status={execution.status} />
      </div>

      <Card>
        <CardContent className="space-y-3 pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Input</p>
            <p className="mt-1 text-sm text-foreground">{execution.input}</p>
          </div>
          {execution.output && (
            <div>
              <p className="text-xs text-muted-foreground">Output</p>
              <p className="mt-1 text-sm text-foreground">
                {execution.output}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="border-b border-border p-3">
          <p className="text-sm font-medium text-foreground">
            Execution trace
          </p>
        </div>
        <ExecutionTrace steps={steps} summary={summary} />
      </div>
    </div>
  );
}
