export type ChatRole = "user" | "assistant";

export interface ToolCallInfo {
  name: string;
  arguments: Record<string, unknown>;
  result?: unknown;
  durationMs?: number;
  status: "running" | "success" | "error";
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  toolCalls?: ToolCallInfo[];
  isStreaming?: boolean;
}

export type TraceStepStatus = "pending" | "active" | "done" | "error";

export interface TraceStep {
  id: string;
  label: string;
  status: TraceStepStatus;
  detail?: string;
}

export interface RunSummary {
  status: "success" | "error";
  latencyMs: number;
  tokens: number;
  toolCallCount: number;
}
