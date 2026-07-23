import type { Agent } from "@/lib/types";

export type AgentEvent =
  | { type: "agent_started" }
  | { type: "llm_started" }
  | { type: "tool_started"; name: string; arguments: Record<string, unknown> }
  | {
      type: "tool_completed";
      name: string;
      durationMs: number;
      result: unknown;
    }
  | { type: "message_delta"; delta: string }
  | { type: "llm_completed" }
  | {
      type: "agent_completed";
      latencyMs: number;
      tokens: number;
      toolCallCount: number;
    };

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const MOCK_TOOL_RESULTS: Record<string, unknown> = {
  getOrder: { status: "shipped", estimatedDelivery: "2026-07-25" },
  searchProducts: { results: 3, topMatch: "Trail Runner Pro" },
  createSupportTicket: { ticketId: "TCK-4821", status: "open" },
  requestRefund: { refundId: "RF-1092", status: "pending_approval" },
};

function pickTool(input: string, agent: Agent) {
  if (agent.tools.length === 0) return undefined;
  const lower = input.toLowerCase();
  const byKeyword = agent.tools.find((t) =>
    lower.includes(t.toolName.replace(/([A-Z])/g, " $1").toLowerCase().split(" ")[0]),
  );
  if (/order|refund|ticket|product/.test(lower)) {
    return byKeyword ?? agent.tools[0];
  }
  return undefined;
}

function finalReplyFor(input: string, toolName?: string) {
  if (toolName === "getOrder") {
    return "Your order has been shipped and is expected to arrive on July 25.";
  }
  if (toolName === "searchProducts") {
    return "I found a few matches — the Trail Runner Pro looks like the best fit.";
  }
  if (toolName === "createSupportTicket") {
    return "I've opened a support ticket for this — you'll hear back shortly.";
  }
  if (toolName === "requestRefund") {
    return "Your refund request has been submitted and is pending approval.";
  }
  return `Got it — here's what I can tell you about "${input.slice(0, 60)}".`;
}

/**
 * Yields events over time the same way a real SSE stream from
 * `GET /api/agents/:id/chat/stream` would. Replace the body with a
 * `fetch` + `ReadableStream` reader against that endpoint later —
 * callers don't need to change.
 */
export async function* simulateAgentRun(
  input: string,
  agent: Agent,
): AsyncGenerator<AgentEvent> {
  const start = Date.now();

  yield { type: "agent_started" };
  await wait(200);

  yield { type: "llm_started" };
  await wait(500);

  const tool = pickTool(input, agent);
  let toolCallCount = 0;

  if (tool) {
    yield {
      type: "tool_started",
      name: tool.toolName,
      arguments: { orderId: input.match(/\d+/)?.[0] ?? "123" },
    };
    const toolStart = Date.now();
    await wait(450);
    const durationMs = Date.now() - toolStart;
    toolCallCount += 1;

    yield {
      type: "tool_completed",
      name: tool.toolName,
      durationMs,
      result: MOCK_TOOL_RESULTS[tool.toolName] ?? { ok: true },
    };
    await wait(200);
  }

  const reply = finalReplyFor(input, tool?.toolName);
  const words = reply.split(" ");
  for (const word of words) {
    yield { type: "message_delta", delta: `${word} ` };
    await wait(40);
  }

  yield { type: "llm_completed" };
  await wait(100);

  yield {
    type: "agent_completed",
    latencyMs: Date.now() - start,
    tokens: 120 + reply.length * 2,
    toolCallCount,
  };
}
