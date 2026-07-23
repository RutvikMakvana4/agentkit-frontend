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
