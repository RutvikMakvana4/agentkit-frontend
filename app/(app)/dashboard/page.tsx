import { Bot, Activity, CheckCircle2, Timer } from "lucide-react";

const stats = [
  { label: "Agents", value: "3", icon: Bot },
  { label: "Total runs", value: "1,248", icon: Activity },
  { label: "Success rate", value: "98.4%", icon: CheckCircle2 },
  { label: "Avg latency", value: "1.24s", icon: Timer },
];

export default function DashboardPage() {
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
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-medium text-foreground">
            Recent agents
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Wired up once the agents list ships next.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-medium text-foreground">
            Recent executions
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Wired up once execution tracing ships.
          </p>
        </div>
      </div>
    </div>
  );
}
