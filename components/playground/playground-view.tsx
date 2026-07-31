"use client";

import { useState } from "react";
import { MessageList } from "@/components/playground/message-list";
import { MessageInput } from "@/components/playground/message-input";
import { ExecutionTrace } from "@/components/playground/execution-trace";
import { AgentSelector } from "@/components/playground/agent-selector";
import { simulateAgentRun } from "@/lib/playground-simulator";
import type {
  ChatMessage,
  RunSummary,
  TraceStep,
} from "@/components/playground/types";
import type { Agent } from "@/lib/types";
import { ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PlaygroundView({ agents }: { agents: Agent[] }) {
  const [agentId, setAgentId] = useState(agents[0]?.id ?? "");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [summary, setSummary] = useState<RunSummary | undefined>();
  const [isRunning, setIsRunning] = useState(false);
  const [traceOpenOnMobile, setTraceOpenOnMobile] = useState(false);

  const agent = agents.find((a) => a.id === agentId);

  function upsertStep(step: TraceStep) {
    setSteps((prev) => {
      const index = prev.findIndex((s) => s.id === step.id);
      if (index === -1) return [...prev, step];
      const next = [...prev];
      next[index] = step;
      return next;
    });
  }

  async function handleSend(input: string) {
    if (!agent) return;

    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: "user",
      content: input,
    };
    const assistantId = `msg_${Date.now()}_a`;
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      isStreaming: true,
      toolCalls: [],
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setSteps([]);
    setSummary(undefined);
    setIsRunning(true);
    setTraceOpenOnMobile(true);

    function updateAssistant(patch: Partial<ChatMessage>) {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, ...patch } : m)),
      );
    }

    try {
      for await (const event of simulateAgentRun(input, agent)) {
        switch (event.type) {
          case "agent_started":
            upsertStep({
              id: "received",
              label: "Message received",
              status: "done",
            });
            upsertStep({
              id: "started",
              label: "Agent started",
              status: "done",
            });
            break;

          case "llm_started":
            upsertStep({
              id: "decision",
              label: "LLM deciding",
              status: "active",
            });
            break;

          case "tool_started":
            upsertStep({
              id: "decision",
              label: "LLM deciding",
              status: "done",
            });
            upsertStep({
              id: `tool:${event.name}`,
              label: `${event.name}()`,
              status: "active",
              detail: JSON.stringify(event.arguments),
            });
            updateAssistant({
              toolCalls: [
                {
                  name: event.name,
                  arguments: event.arguments,
                  status: "running",
                },
              ],
            });
            break;

          case "tool_completed":
            upsertStep({
              id: `tool:${event.name}`,
              label: `${event.name}()`,
              status: "done",
              detail: `${event.durationMs}ms`,
            });
            updateAssistant({
              toolCalls: [
                {
                  name: event.name,
                  arguments: {},
                  result: event.result,
                  durationMs: event.durationMs,
                  status: "success",
                },
              ],
            });
            break;

          case "message_delta":
            upsertStep({
              id: "response",
              label: "Generating response",
              status: "active",
            });
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + event.delta }
                  : m,
              ),
            );
            break;

          case "llm_completed":
            upsertStep({
              id: "response",
              label: "Generating response",
              status: "done",
            });
            break;

          case "agent_completed":
            upsertStep({
              id: "completed",
              label: "Execution completed",
              status: "done",
            });
            setSummary({
              status: "success",
              latencyMs: event.latencyMs,
              tokens: event.tokens,
              toolCallCount: event.toolCallCount,
            });
            break;

          case "error":
            upsertStep({ id: "error", label: event.message, status: "error" });
            setSummary({
              status: "error",
              latencyMs: 0,
              tokens: 0,
              toolCallCount: 0,
            });
            break;
        }
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Agent run failed";
      upsertStep({ id: "error", label: message, status: "error" });
      setSummary({
        status: "error",
        latencyMs: 0,
        tokens: 0,
        toolCallCount: 0,
      });
    } finally {
      updateAssistant({ isStreaming: false });
      setIsRunning(false);
    }
  }

  if (!agent) {
    return (
      <p className="text-sm text-muted-foreground">
        Create an agent first to test it in the playground.
      </p>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem-3rem)] flex-col overflow-hidden rounded-xl border border-border lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col border-b border-border lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-border p-3">
          <AgentSelector
            agents={agents}
            value={agentId}
            onChange={setAgentId}
          />
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setTraceOpenOnMobile((v) => !v)}
          >
            <ListTree className="size-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <MessageList messages={messages} />
        </div>
        <MessageInput onSend={handleSend} disabled={isRunning} />
      </div>

      <div
        className={`w-full shrink-0 lg:block lg:w-80 ${
          traceOpenOnMobile ? "block" : "hidden"
        }`}
      >
        <div className="border-b border-border p-3">
          <p className="text-sm font-medium text-foreground">Execution trace</p>
        </div>
        <ExecutionTrace steps={steps} summary={summary} />
      </div>
    </div>
  );
}
