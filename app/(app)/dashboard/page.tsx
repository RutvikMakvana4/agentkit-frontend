import Link from "next/link";
import { Bot, Activity, CheckCircle2, Timer, ArrowRight } from "lucide-react";
import { StatusDot } from "@/components/agents/status-dot";
import { ExecutionStatusBadge } from "@/components/executions/execution-status-badge";
import { getAgents, getExecutions } from "@/lib/mock-data";

export default async function DashboardPage() {
  const [agents, executions] = await Promise.all([
    getAgents(),
    getExecutions(),
  ]);

  const successCount = executions.filter((e) => e.status === "success").length;
  const successRate =
    executions.length === 0 ? 0 : (successCount / executions.length) * 100;
  const avgLatencyMs =
    executions.length === 0
      ? 0
      : executions.reduce((sum, e) => sum + e.latencyMs, 0) / executions.length;

  const stats = [
    { label: "Agents", value: String(agents.length), icon: Bot },
    {
      label: "Total runs",
      value: executions.length.toLocaleString(),
      icon: Activity,
    },
    {
      label: "Success rate",
      value: executions.length === 0 ? "—" : `${successRate.toFixed(1)}%`,
      icon: CheckCircle2,
    },
    {
      label: "Avg latency",
      value:
        executions.length === 0 ? "—" : `${(avgLatencyMs / 1000).toFixed(2)}s`,
      icon: Timer,
    },
  ];

  const recentAgents = agents.slice(0, 4);
  const recentExecutions = executions.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {stat.label}
              </span>
              <stat.icon className="size-3.5 text-muted-foreground" />
            </div>
            <div className="mt-2 font-mono text-2xl font-medium text-foreground">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-4">
            <h3 className="text-sm font-medium text-foreground">
              Recent agents
            </h3>
            <Link
              href="/agents"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              View all <ArrowRight className="size-3" />
            </Link>
          </div>
          {recentAgents.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">No agents yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recentAgents.map((agent) => (
                <li key={agent.id}>
                  <Link
                    href={`/agents/${agent.id}`}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-accent/40"
                  >
                    <span className="truncate text-sm text-foreground">
                      {agent.name}
                    </span>
                    <StatusDot status={agent.status} className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-4">
            <h3 className="text-sm font-medium text-foreground">
              Recent executions
            </h3>
            <Link
              href="/executions"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              View all <ArrowRight className="size-3" />
            </Link>
          </div>
          {recentExecutions.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">
              No executions yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentExecutions.map((execution) => (
                <li key={execution.id}>
                  <Link
                    href={`/executions/${execution.id}`}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-accent/40"
                  >
                    <span className="truncate text-sm text-foreground">
                      {execution.agentName}
                    </span>
                    <ExecutionStatusBadge status={execution.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
