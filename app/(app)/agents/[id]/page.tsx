import Link from "next/link";
import { notFound } from "next/navigation";
import { PlaySquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusDot } from "@/components/agents/status-dot";
import { AgentActions } from "@/components/agents/agent-actions";
import { getAgent } from "@/lib/mock-data";

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agent = await getAgent(id);

  if (!agent) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-medium text-foreground">
              {agent.name}
            </h2>
            <StatusDot status={agent.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {agent.description}
          </p>
        </div>
        <AgentActions agent={agent} />
      </div>

      <Card>
        <CardContent className="space-y-3 pt-4 text-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-xs text-muted-foreground">Model</span>
            <span className="font-mono text-xs">{agent.model}</span>
          </div>
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-xs text-muted-foreground">Temperature</span>
            <span className="font-mono text-xs">{agent.temperature}</span>
          </div>
          <div className="flex items-start justify-between">
            <span className="text-xs text-muted-foreground">Tools</span>
            <div className="flex flex-wrap justify-end gap-1">
              {agent.tools.length === 0 ? (
                <span className="text-xs text-muted-foreground">None</span>
              ) : (
                agent.tools.map((tool) => (
                  <Badge key={tool.toolId} variant="outline">
                    {tool.toolName}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <p className="mb-2 text-xs text-muted-foreground">
            System instructions
          </p>
          <pre className="whitespace-pre-wrap rounded-md bg-muted p-3 font-mono text-xs text-foreground">
            {agent.instructions}
          </pre>
        </CardContent>
      </Card>

      <Link href="/playground" className={buttonVariants()}>
        <PlaySquare className="size-4" />
        Open in playground
      </Link>
    </div>
  );
}
