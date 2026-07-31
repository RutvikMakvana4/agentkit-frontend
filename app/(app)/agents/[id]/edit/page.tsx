import { notFound } from "next/navigation";
import { AgentBuilder } from "@/components/agents/builder/agent-builder";
import { draftFromAgent } from "@/components/agents/builder/types";
import { getAgent, getSelectableTools } from "@/lib/mock-data";

export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [agent, tools] = await Promise.all([getAgent(id), getSelectableTools()]);

  if (!agent) {
    notFound();
  }

  return (
    <AgentBuilder
      tools={tools}
      mode="edit"
      agentId={agent.id}
      initialDraft={draftFromAgent(agent)}
    />
  );
}
