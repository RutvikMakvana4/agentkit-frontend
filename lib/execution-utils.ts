import type { Execution } from "@/lib/types";
import type { RunSummary, TraceStep } from "@/components/playground/types";

export function executionToTraceSteps(execution: Execution): TraceStep[] {
  const steps: TraceStep[] = [
    { id: "received", label: "Message received", status: "done" },
    { id: "started", label: "Agent started", status: "done" },
    { id: "decision", label: "LLM deciding", status: "done" },
  ];

  for (const call of execution.toolCalls) {
    steps.push({
      id: `tool:${call.id}`,
      label: `${call.name}()`,
      status: call.status === "error" ? "error" : "done",
      detail:
        call.status === "error"
          ? "Tool execution failed"
          : `${call.durationMs}ms`,
    });
  }

  if (execution.status !== "error" || execution.output) {
    steps.push({
      id: "response",
      label: "Generating response",
      status: "done",
    });
  }

  steps.push({
    id: "completed",
    label:
      execution.status === "error"
        ? "Execution failed"
        : "Execution completed",
    status: execution.status === "error" ? "error" : "done",
  });

  return steps;
}

export function executionToSummary(execution: Execution): RunSummary {
  return {
    status: execution.status === "error" ? "error" : "success",
    latencyMs: execution.latencyMs,
    tokens: execution.tokens,
    toolCallCount: execution.toolCalls.length,
  };
}
