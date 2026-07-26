import type { Agent } from "@/lib/types";

export interface AgentDraft {
  name: string;
  description: string;
  instructions: string;
  model: string;
  temperature: number;
  toolIds: string[];
}

export const EMPTY_DRAFT: AgentDraft = {
  name: "",
  description: "",
  instructions: "You are a helpful assistant.",
  model: "gpt-4.1-mini",
  temperature: 0.3,
  toolIds: [],
};

export function draftFromAgent(agent: Agent): AgentDraft {
  return {
    name: agent.name,
    description: agent.description,
    instructions: agent.instructions,
    model: agent.model,
    temperature: agent.temperature,
    toolIds: agent.tools.map((t) => t.toolId),
  };
}
