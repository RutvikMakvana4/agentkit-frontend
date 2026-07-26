import type { Agent, Tool, Execution, ApiKey } from "@/lib/types";

export const MOCK_TOOLS: Tool[] = [
  {
    id: "tool_getOrder",
    name: "getOrder",
    description: "Get order details by order ID",
    permission: "read",
    parameters: [{ name: "orderId", type: "string", required: true }],
  },
  {
    id: "tool_searchProducts",
    name: "searchProducts",
    description: "Search products by name, category, or price range",
    permission: "read",
    parameters: [{ name: "query", type: "string", required: true }],
  },
  {
    id: "tool_createSupportTicket",
    name: "createSupportTicket",
    description: "Create a support ticket for an order issue",
    permission: "write",
    parameters: [
      { name: "orderId", type: "string", required: true },
      { name: "issue", type: "string", required: true },
    ],
  },
  {
    id: "tool_requestRefund",
    name: "requestRefund",
    description: "Request a refund for an order",
    permission: "write",
    parameters: [{ name: "orderId", type: "string", required: true }],
  },
];

export const MOCK_AGENTS: Agent[] = [
  {
    id: "agent_customer_support",
    name: "Customer Support Agent",
    description: "Handles order status and support ticket questions",
    instructions: "You are a helpful customer support agent.",
    model: "gpt-4.1-mini",
    temperature: 0.3,
    status: "active",
    tools: [{ toolId: "tool_getOrder", toolName: "getOrder" }],
    createdAt: "2026-07-01T10:00:00Z",
    updatedAt: "2026-07-20T09:30:00Z",
  },
  {
    id: "agent_ecommerce",
    name: "E-commerce Assistant",
    description: "Helps shoppers find and order products",
    instructions: "You help users find products and manage their cart.",
    model: "gpt-4.1",
    temperature: 0.5,
    status: "active",
    tools: [
      { toolId: "tool_searchProducts", toolName: "searchProducts" },
      { toolId: "tool_getOrder", toolName: "getOrder" },
    ],
    createdAt: "2026-07-05T10:00:00Z",
    updatedAt: "2026-07-18T09:30:00Z",
  },
  {
    id: "agent_internal",
    name: "Internal Business Assistant",
    description: "Answers questions about employees, sales, and projects",
    instructions: "You summarize internal business data for the team.",
    model: "gpt-4o-mini",
    temperature: 0.2,
    status: "inactive",
    tools: [],
    createdAt: "2026-06-20T10:00:00Z",
    updatedAt: "2026-06-20T10:00:00Z",
  },
];

export const MOCK_EXECUTIONS: Execution[] = [
  {
    id: "exec_1",
    agentId: "agent_customer_support",
    agentName: "Customer Support Agent",
    status: "success",
    input: "Where is order #123?",
    output:
      "Your order #123 has been shipped and is expected to arrive on July 25.",
    latencyMs: 1240,
    tokens: 342,
    toolCalls: [
      {
        id: "call_1",
        name: "getOrder",
        arguments: { orderId: "123" },
        result: { status: "shipped", estimatedDelivery: "2026-07-25" },
        durationMs: 142,
        status: "success",
      },
    ],
    createdAt: "2026-07-22T14:00:00Z",
  },
  {
    id: "exec_2",
    agentId: "agent_ecommerce",
    agentName: "E-commerce Assistant",
    status: "success",
    input: "Find me a black running shoe under $100",
    output: "I found the Trail Runner Pro — it's a great match and in stock.",
    latencyMs: 980,
    tokens: 288,
    toolCalls: [
      {
        id: "call_2",
        name: "searchProducts",
        arguments: { query: "black running shoe", maxPrice: 100 },
        result: { results: 3, topMatch: "Trail Runner Pro" },
        durationMs: 210,
        status: "success",
      },
    ],
    createdAt: "2026-07-22T11:20:00Z",
  },
  {
    id: "exec_3",
    agentId: "agent_customer_support",
    agentName: "Customer Support Agent",
    status: "error",
    input: "Refund order #998, it never arrived",
    latencyMs: 610,
    tokens: 154,
    toolCalls: [
      {
        id: "call_3",
        name: "requestRefund",
        arguments: { orderId: "998" },
        durationMs: 480,
        status: "error",
      },
    ],
    createdAt: "2026-07-21T18:42:00Z",
  },
  {
    id: "exec_4",
    agentId: "agent_ecommerce",
    agentName: "E-commerce Assistant",
    status: "success",
    input: "What's the status of order 456?",
    output: "Order #456 is out for delivery today.",
    latencyMs: 890,
    tokens: 201,
    toolCalls: [
      {
        id: "call_4",
        name: "getOrder",
        arguments: { orderId: "456" },
        result: { status: "out_for_delivery" },
        durationMs: 133,
        status: "success",
      },
    ],
    createdAt: "2026-07-20T09:05:00Z",
  },
];

export const MOCK_API_KEYS: ApiKey[] = [
  {
    id: "key_1",
    agentId: "agent_customer_support",
    agentName: "Customer Support Agent",
    label: "Production",
    keyPreview: "ak_live_••••••••wq2p",
    createdAt: "2026-07-01T10:00:00Z",
    lastUsedAt: "2026-07-22T14:00:00Z",
  },
];

// --- API-shaped async wrappers ---------------------------------------------
// Swap the body of each function for a real `fetch` call to agentkit-backend
// once it's ready. Signatures are designed to stay the same.

function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export async function getAgents(): Promise<Agent[]> {
  return delay(MOCK_AGENTS);
}

export async function getAgent(id: string): Promise<Agent | undefined> {
  return delay(MOCK_AGENTS.find((a) => a.id === id));
}

export async function getTools(): Promise<Tool[]> {
  return delay(MOCK_TOOLS);
}

export async function createAgent(
  input: Omit<Agent, "id" | "createdAt" | "updatedAt">,
): Promise<Agent> {
  const agent: Agent = {
    ...input,
    id: `agent_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  MOCK_AGENTS.unshift(agent);
  return delay(agent, 400);
}

export async function updateAgent(
  id: string,
  patch: Partial<Omit<Agent, "id" | "createdAt" | "updatedAt">>,
): Promise<Agent | undefined> {
  const index = MOCK_AGENTS.findIndex((a) => a.id === id);
  if (index === -1) return delay(undefined, 300);

  const updated: Agent = {
    ...MOCK_AGENTS[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  MOCK_AGENTS[index] = updated;
  return delay(updated, 400);
}

export async function toggleAgentStatus(id: string): Promise<Agent | undefined> {
  const agent = MOCK_AGENTS.find((a) => a.id === id);
  if (!agent) return delay(undefined, 200);
  return updateAgent(id, {
    status: agent.status === "active" ? "inactive" : "active",
  });
}

export async function deleteAgent(id: string): Promise<void> {
  const index = MOCK_AGENTS.findIndex((a) => a.id === id);
  if (index !== -1) MOCK_AGENTS.splice(index, 1);
  await delay(undefined, 300);
}

export async function getExecutions(): Promise<Execution[]> {
  return delay(MOCK_EXECUTIONS);
}

export async function getExecution(
  id: string,
): Promise<Execution | undefined> {
  return delay(MOCK_EXECUTIONS.find((e) => e.id === id));
}

export async function getApiKeys(): Promise<ApiKey[]> {
  return delay(MOCK_API_KEYS);
}

function randomKeySuffix() {
  return Math.random().toString(36).slice(2, 10);
}

/** Returns the full raw key once — callers must show/copy it immediately, it can't be retrieved again. */
export async function createApiKey(input: {
  agentId: string;
  agentName: string;
  label: string;
}): Promise<{ apiKey: ApiKey; rawKey: string }> {
  const suffix = randomKeySuffix();
  const rawKey = `ak_live_${suffix}${randomKeySuffix()}`;
  const apiKey: ApiKey = {
    id: `key_${Date.now()}`,
    agentId: input.agentId,
    agentName: input.agentName,
    label: input.label,
    keyPreview: `ak_live_${"•".repeat(8)}${suffix.slice(-4)}`,
    createdAt: new Date().toISOString(),
  };
  return delay({ apiKey, rawKey }, 400);
}

export async function revokeApiKey(id: string): Promise<void> {
  void id; // real impl: DELETE /api/api-keys/:id
  await delay(undefined, 300);
}
