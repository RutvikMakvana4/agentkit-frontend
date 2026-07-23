import { AgentBuilder } from "@/components/agents/builder/agent-builder";
import { getTools } from "@/lib/mock-data";

export default async function NewAgentPage() {
  const tools = await getTools();

  return <AgentBuilder tools={tools} />;
}
