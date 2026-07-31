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
    }
  | { type: "error"; message: string };

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

function parseSseFrame(frame: string): AgentEvent | undefined {
  const lines = frame.split("\n");
  const eventName = lines
    .find((line) => line.startsWith("event:"))
    ?.slice(6)
    .trim();
  const data = lines
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");

  if (!data || eventName === "conversation_started") return undefined;

  const event = JSON.parse(data) as { type?: string };
  if (event.type === "conversation_started") return undefined;
  return event as AgentEvent;
}

/** Streams the backend's SSE trace for one playground message. */
export async function* simulateAgentRun(
  input: string,
  agent: Agent,
): AsyncGenerator<AgentEvent> {
  const url = new URL(
    `${API_BASE_URL}/agents/${encodeURIComponent(agent.id)}/chat/stream`,
  );
  url.searchParams.set("message", input);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "text/event-stream" },
    });
  } catch {
    throw new Error(`Unable to reach the AgentKit backend at ${API_BASE_URL}.`);
  }

  if (!response.ok || !response.body) {
    const error = (await response.json().catch(() => undefined)) as
      | { message?: string }
      | undefined;
    throw new Error(
      error?.message ??
        `Unable to start the agent stream (${response.status} ${response.statusText}).`,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");

      let frameEnd = buffer.indexOf("\n\n");
      while (frameEnd !== -1) {
        const frame = buffer.slice(0, frameEnd);
        buffer = buffer.slice(frameEnd + 2);
        const event = parseSseFrame(frame);
        if (event) yield event;
        frameEnd = buffer.indexOf("\n\n");
      }

      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
}
