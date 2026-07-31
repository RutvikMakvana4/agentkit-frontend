import { AgentBuilder } from "@/components/agents/builder/agent-builder";
import { getSelectableTools } from "@/lib/mock-data";

export default async function NewAgentPage() {
  const tools = await getSelectableTools();

  return <AgentBuilder tools={tools} />;
}
