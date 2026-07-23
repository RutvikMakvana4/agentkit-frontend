import Link from "next/link";
import { Wrench } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { StatusDot } from "@/components/agents/status-dot";
import type { Agent } from "@/lib/types";

export function AgentCard({ agent }: { agent: Agent }) {
  return (
    <Link href={`/agents/${agent.id}`}>
      <Card className="h-full transition-colors hover:border-primary/40">
        <CardHeader className="flex-row items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate">{agent.name}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">
              {agent.description}
            </CardDescription>
          </div>
          <StatusDot status={agent.status} className="shrink-0" />
        </CardHeader>
        <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md border border-border px-1.5 py-0.5 font-mono">
            {agent.model}
          </span>
          <span className="font-mono">temp {agent.temperature}</span>
        </CardContent>
        <CardFooter>
          <Wrench className="size-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {agent.tools.length}{" "}
            {agent.tools.length === 1 ? "tool" : "tools"} enabled
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
