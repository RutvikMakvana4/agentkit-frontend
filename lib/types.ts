export type AgentStatus = "active" | "inactive";

export type ProjectConnectionStatus = "connected" | "stale" | "disconnected";

export interface Project {
  id: string;
  name: string;
  framework?: string | null;
  nodeVersion?: string | null;
  sdkVersion?: string | null;
  status: ProjectConnectionStatus;
  lastSeenAt?: string | null;
  toolCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectConnectionSnapshot {
  status: ProjectConnectionStatus;
  toolCount: number;
  lastSeenAt?: string | null;
}

export interface JsonSchema {
  type?: string;
  properties?: Record<string, { type?: string; description?: string }>;
  required?: string[];
  [key: string]: unknown;
}

// The SDK-registered tool row (§10/§16) — distinct from `Tool`, which is
// the older in-code demo-tool shape used by the Agent builder's tool
// picker. A ProjectTool is created only by the SDK's WS registration.
export interface ProjectTool {
  id: string;
  projectId: string;
  name: string;
  description: string;
  inputSchema: JsonSchema;
  outputExample?: unknown;
  enabled: boolean;
  latencyP50Ms?: number;
  latencyP95Ms?: number;
  lastStatus?: "success" | "error";
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToolTestResult {
  status: "success" | "error";
  result?: unknown;
  error?: string;
  durationMs: number;
}

// What the Agent builder's tool picker actually renders (§11) — a tool is
// either a built-in demo tool (works with no backend connected, powers the
// Playground's "try it without connecting anything" mode) or a real tool
// the SDK registered for the connected project. The builder shouldn't need
// to know which is which beyond showing the badge.
export interface SelectableTool {
  id: string;
  name: string;
  description: string;
  source: "project" | "demo";
  enabled: boolean;
}

export interface AgentTool {
  toolId: string;
  toolName: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  instructions: string;
  model: string;
  temperature: number;
  status: AgentStatus;
  tools: AgentTool[];
  createdAt: string;
  updatedAt: string;
}

export type ToolPermission = "read" | "write";

export interface Tool {
  id: string;
  name: string;
  description: string;
  permission: ToolPermission;
  parameters: {
    name: string;
    type: "string" | "number" | "boolean";
    required: boolean;
  }[];
}

export type ExecutionStatus = "success" | "error" | "running";

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result?: unknown;
  durationMs: number;
  status: ExecutionStatus;
}

export interface Execution {
  id: string;
  agentId: string;
  agentName: string;
  status: ExecutionStatus;
  input: string;
  output?: string;
  latencyMs: number;
  tokens: number;
  toolCalls: ToolCall[];
  createdAt: string;
}

export interface ApiKey {
  id: string;
  agentId: string;
  agentName: string;
  label: string;
  keyPreview: string;
  createdAt: string;
  lastUsedAt?: string;
}

export const AVAILABLE_MODELS = [
  { value: "gpt-4.1-mini", label: "GPT-4.1 mini" },
  { value: "gpt-4.1", label: "GPT-4.1" },
  { value: "gpt-4o-mini", label: "GPT-4o mini" },
  { value: "gpt-4o", label: "GPT-4o" },
] as const;
