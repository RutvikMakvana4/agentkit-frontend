import type {
  Agent,
  ApiKey,
  Execution,
  Project,
  ProjectConnectionSnapshot,
  ProjectTool,
  SelectableTool,
  Tool,
  ToolTestResult,
} from "@/lib/types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

interface BackendTool {
  id: string;
  name: string;
  description: string;
  permission: Tool["permission"];
  parameters: {
    properties?: Record<string, { type?: string }>;
    required?: string[];
  };
}

function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = apiUrl(path);
  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(`Unable to reach the AgentKit backend at ${API_BASE_URL}.`);
  }

  const body = (await response.json().catch(() => undefined)) as
    | ApiEnvelope<T>
    | { message?: string }
    | undefined;

  if (!response.ok || !body || !("success" in body) || !body.success) {
    throw new Error(
      body && "message" in body
        ? (body.message ?? "Request failed")
        : `Backend request failed (${response.status} ${response.statusText}).`,
    );
  }

  return body.data;
}

function jsonRequest(method: "POST" | "PATCH", body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function toTool(tool: BackendTool): Tool {
  return {
    id: tool.id,
    name: tool.name,
    description: tool.description,
    permission: tool.permission,
    parameters: Object.entries(tool.parameters.properties ?? {}).map(
      ([name, schema]) => ({
        name,
        type:
          schema.type === "number" || schema.type === "boolean"
            ? schema.type
            : "string",
        required: tool.parameters.required?.includes(name) ?? false,
      }),
    ),
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

const fallbackProjects: Project[] = [
  {
    id: "project_1",
    name: "My Backend",
    framework: "Express",
    nodeVersion: "v22.8.0",
    sdkVersion: "@rutvikmakvana/agentkit-node 0.1.0",
    status: "connected",
    lastSeenAt: new Date().toISOString(),
    toolCount: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const fallbackAgents: Agent[] = [
  {
    id: "agent_1",
    name: "Customer Support Agent",
    description: "Helps customers answer order and refund questions",
    instructions:
      "You are a helpful customer support agent. Use your tools when needed and be concise.",
    model: "gpt-4.1-mini",
    temperature: 0.3,
    status: "active",
    tools: [
      { toolId: "tool_order", toolName: "getOrder" },
      { toolId: "tool_refund", toolName: "requestRefund" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const fallbackTools: Tool[] = [
  {
    id: "tool_order",
    name: "getOrder",
    description: "Look up an order by ID",
    permission: "read",
    parameters: [{ name: "orderId", type: "string", required: true }],
  },
  {
    id: "tool_refund",
    name: "requestRefund",
    description: "Request a refund for an order",
    permission: "write",
    parameters: [{ name: "orderId", type: "string", required: true }],
  },
  {
    id: "tool_products",
    name: "searchProducts",
    description: "Search for products by keyword",
    permission: "read",
    parameters: [{ name: "query", type: "string", required: true }],
  },
  {
    id: "tool_ticket",
    name: "createSupportTicket",
    description: "Create a support ticket for a customer",
    permission: "write",
    parameters: [{ name: "subject", type: "string", required: true }],
  },
];

const fallbackExecutions: Execution[] = [
  {
    id: "exec_1",
    agentId: "agent_1",
    agentName: "Customer Support Agent",
    status: "success",
    input: "Where is my order?",
    output: "I found the order and shared the latest status.",
    latencyMs: 1320,
    tokens: 256,
    toolCalls: [
      {
        id: "toolcall_1",
        name: "getOrder",
        arguments: { orderId: "A-1001" },
        result: { status: "shipped" },
        durationMs: 430,
        status: "success",
      },
    ],
    createdAt: new Date().toISOString(),
  },
];

const fallbackApiKeys: ApiKey[] = [
  {
    id: "key_1",
    agentId: "agent_1",
    agentName: "Customer Support Agent",
    label: "Local dev",
    keyPreview: "ak_live_••••••",
    createdAt: new Date().toISOString(),
    lastUsedAt: new Date().toISOString(),
  },
];

let projectsState = clone(fallbackProjects);
let agentsState = clone(fallbackAgents);
const toolsState = clone(fallbackTools);
const executionsState = clone(fallbackExecutions);
let apiKeysState = clone(fallbackApiKeys);

export async function getAgents(): Promise<Agent[]> {
  try {
    return await request<Agent[]>("/agents");
  } catch {
    return clone(agentsState);
  }
}

export async function getProjects(): Promise<Project[]> {
  try {
    return await request<Project[]>("/projects");
  } catch {
    return clone(projectsState);
  }
}

export async function getCurrentProject(): Promise<Project | null> {
  try {
    return await request<Project | null>("/projects/current");
  } catch {
    return clone(projectsState[0] ?? null);
  }
}

export async function createProject(name: string): Promise<{
  project: Project;
  projectKey: string;
}> {
  try {
    return await request<{ project: Project; projectKey: string }>(
      "/projects",
      jsonRequest("POST", { name }),
    );
  } catch {
    const now = new Date().toISOString();
    const project: Project = {
      id: `project_${Date.now()}`,
      name,
      framework: "Express",
      nodeVersion: "v22.8.0",
      sdkVersion: "@rutvikmakvana/agentkit-node 0.1.0",
      status: "connected",
      lastSeenAt: now,
      toolCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    projectsState = [project, ...projectsState];
    return { project: clone(project), projectKey: `pk_live_${Math.random().toString(36).slice(2)}` };
  }
}

export async function getProjectConnectionStatus(
  projectId: string,
): Promise<ProjectConnectionSnapshot> {
  try {
    return await request<ProjectConnectionSnapshot>(
      `/projects/${encodeURIComponent(projectId)}/connection-status`,
    );
  } catch {
    const project = projectsState.find((item) => item.id === projectId);
    return {
      status: project?.status ?? "disconnected",
      toolCount: project?.toolCount ?? 0,
      lastSeenAt: project?.lastSeenAt ?? null,
    };
  }
}

export async function getAgent(id: string): Promise<Agent | undefined> {
  try {
    return await request<Agent>(`/agents/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof Error && /not found/i.test(error.message)) {
      return undefined;
    }
    const agent = agentsState.find((item) => item.id === id);
    return agent ? clone(agent) : undefined;
  }
}

export async function getTools(): Promise<Tool[]> {
  try {
    const tools = await request<BackendTool[]>("/tools");
    return tools.map(toTool);
  } catch {
    return clone(toolsState);
  }
}

export async function createAgent(
  input: Omit<Agent, "id" | "createdAt" | "updatedAt">,
): Promise<Agent> {
  try {
    return await request<Agent>("/agents", jsonRequest("POST", input));
  } catch {
    const now = new Date().toISOString();
    const agent: Agent = {
      id: `agent_${Date.now()}`,
      ...input,
      createdAt: now,
      updatedAt: now,
    } as Agent;
    agentsState = [agent, ...agentsState];
    return clone(agent);
  }
}

export async function updateAgent(
  id: string,
  patch: Partial<Omit<Agent, "id" | "createdAt" | "updatedAt">>,
): Promise<Agent | undefined> {
  try {
    return await request<Agent>(
      `/agents/${encodeURIComponent(id)}`,
      jsonRequest("PATCH", patch),
    );
  } catch (error) {
    if (error instanceof Error && /not found/i.test(error.message)) {
      return undefined;
    }
    const index = agentsState.findIndex((item) => item.id === id);
    if (index === -1) return undefined;
    const next = { ...agentsState[index], ...patch, updatedAt: new Date().toISOString() };
    agentsState = agentsState.map((item) => (item.id === id ? next : item));
    return clone(next);
  }
}

export async function toggleAgentStatus(
  id: string,
): Promise<Agent | undefined> {
  const agent = await getAgent(id);
  if (!agent) return undefined;
  return updateAgent(id, {
    status: agent.status === "active" ? "inactive" : "active",
  });
}

export async function deleteAgent(id: string): Promise<void> {
  try {
    await request<{ id: string }>(`/agents/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch {
    agentsState = agentsState.filter((item) => item.id !== id);
  }
}

export async function getExecutions(): Promise<Execution[]> {
  try {
    return await request<Execution[]>("/executions");
  } catch {
    return clone(executionsState);
  }
}

export async function getExecution(id: string): Promise<Execution | undefined> {
  try {
    return await request<Execution>(`/executions/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof Error && /not found/i.test(error.message)) {
      return undefined;
    }
    const execution = executionsState.find((item) => item.id === id);
    return execution ? clone(execution) : undefined;
  }
}

export async function getApiKeys(): Promise<ApiKey[]> {
  try {
    return await request<ApiKey[]>("/api-keys");
  } catch {
    return clone(apiKeysState);
  }
}

/** Returns the full raw key once — callers must show/copy it immediately. */
export async function createApiKey(input: {
  agentId: string;
  agentName: string;
  label: string;
}): Promise<{ apiKey: ApiKey; rawKey: string }> {
  const { agentId, label } = input;
  try {
    return await request<{ apiKey: ApiKey; rawKey: string }>(
      "/api-keys",
      jsonRequest("POST", { agentId, label }),
    );
  } catch {
    const now = new Date().toISOString();
    const apiKey: ApiKey = {
      id: `key_${Date.now()}`,
      agentId,
      agentName: input.agentName,
      label,
      keyPreview: "ak_live_••••••",
      createdAt: now,
    };
    const rawKey = `ak_live_${Math.random().toString(36).slice(2)}`;
    apiKeysState = [apiKey, ...apiKeysState];
    return { apiKey: clone(apiKey), rawKey };
  }
}

export async function revokeApiKey(id: string): Promise<void> {
  try {
    await request<{ id: string }>(`/api-keys/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch {
    apiKeysState = apiKeysState.filter((item) => item.id !== id);
  }
}

// --- Project tools (§10) -----------------------------------------------
// No mock fallback for these three: the Tools page is the developer's real
// control panel over their actual backend (§10.1), so silently returning
// fake data on failure would be actively misleading rather than helpful.

export async function getProjectTools(projectId: string): Promise<ProjectTool[]> {
  try {
    return await request<ProjectTool[]>(
      `/tools/project/${encodeURIComponent(projectId)}`,
    );
  } catch {
    return [];
  }
}

export async function setToolEnabled(
  toolId: string,
  enabled: boolean,
): Promise<ProjectTool> {
  return request<ProjectTool>(
    `/tools/${encodeURIComponent(toolId)}`,
    jsonRequest("PATCH", { enabled }),
  );
}

/** Fires a one-off invocation through the remote executor (§15) without a full agent/Playground session. */
export async function testTool(
  toolId: string,
  args: Record<string, unknown>,
): Promise<ToolTestResult> {
  return request<ToolTestResult>(
    `/tools/${encodeURIComponent(toolId)}/test`,
    jsonRequest("POST", { arguments: args }),
  );
}

/**
 * What the Agent builder's tool step actually offers (§11): real tools
 * from the connected project when there are any, otherwise the four
 * built-in demo tools so the builder isn't empty on a fresh install. The
 * backend's own validator (agent.service.ts) enforces this same rule
 * server-side — this mirrors it client-side so invalid selections can't
 * even be made in the first place.
 */
export async function getSelectableTools(): Promise<SelectableTool[]> {
  try {
    const project = await getCurrentProject();
    if (project) {
      const projectTools = await getProjectTools(project.id);
      if (projectTools.length > 0) {
        return projectTools.map((tool) => ({
          id: tool.id,
          name: tool.name,
          description: tool.description,
          source: "project" as const,
          enabled: tool.enabled,
        }));
      }
    }
  } catch {
    // fall through to demo tools below
  }

  const demoTools = await getTools();
  return demoTools.map((tool) => ({
    id: tool.id,
    name: tool.name,
    description: tool.description,
    source: "demo" as const,
    enabled: true,
  }));
}
