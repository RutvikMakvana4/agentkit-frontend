import Link from "next/link";
import { Plus, Bot } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AgentCard } from "@/components/agents/agent-card";
import { ComingNext } from "@/components/layout/coming-next";
import { getAgents } from "@/lib/mock-data";

export default async function AgentsPage() {
  const agents = await getAgents();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <Link href="/agents/new" className={buttonVariants()}>
          <Plus className="size-4" />
          New agent
        </Link>
      </div>

      {agents.length === 0 ? (
        <ComingNext
          icon={Bot}
          title="No agents yet"
          description="Create your first agent to start turning backend calls into AI tools."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </div>
  );
}
