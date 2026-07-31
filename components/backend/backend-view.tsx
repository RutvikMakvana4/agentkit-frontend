"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, TriangleAlert, ArrowRight, Wrench } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getCurrentProject, getProjectTools } from "@/lib/mock-data";
import type { Project, ProjectTool } from "@/lib/types";

const REFRESH_INTERVAL_MS = 5000;

function StatusBadge({ status }: { status: Project["status"] }) {
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5" /> Connected
      </span>
    );
  }
  if (status === "stale") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
        <Circle className="size-3.5 fill-current" /> Stale
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-muted-foreground/30 bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <Circle className="size-3.5" /> Disconnected
    </span>
  );
}

function lastSeenLabel(lastSeenAt?: string | null) {
  if (!lastSeenAt) return "Never";
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(lastSeenAt).getTime()) / 1000));
  if (seconds < 5) return "Just now";
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  return new Date(lastSeenAt).toLocaleString();
}

export function BackendView({
  project: initialProject,
  initialTools,
}: {
  project: Project;
  initialTools: ProjectTool[];
}) {
  const [project, setProject] = useState(initialProject);
  const [tools, setTools] = useState(initialTools);

  // Live-refresh instead of a static snapshot — a backend disconnecting or
  // a new tool showing up should be visible without a manual reload.
  useEffect(() => {
    const timer = window.setInterval(async () => {
      try {
        const [nextProject, nextTools] = await Promise.all([
          getCurrentProject(),
          getProjectTools(initialProject.id),
        ]);
        if (nextProject) setProject(nextProject);
        setTools(nextTools);
      } catch {
        // transient network hiccup — keep showing the last known state
      }
    }, REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [initialProject.id]);

  const isHealthy = project.status === "connected";

  return (
    <div className="space-y-4">
      {!isHealthy && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-warning">
              {project.status === "stale" ? "Connection looks stale" : "Backend disconnected"}
            </p>
            <p className="mt-0.5 text-xs text-warning/90">
              No heartbeat since {lastSeenLabel(project.lastSeenAt)}. Make sure the process
              running <code className="font-mono">@rutvikmakvana/agentkit-node</code> is still
              alive and that <code className="font-mono">agentkit.connect()</code> was called —
              reconnecting is automatic once your process is back up.
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>{project.name}</CardTitle>
            <CardDescription>
              {project.framework ?? "Unknown framework"} · Node{" "}
              {project.nodeVersion ?? "—"} · SDK {project.sdkVersion ?? "—"}
            </CardDescription>
          </div>
          <StatusBadge status={project.status} />
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-card/60 p-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Registered tools
            </p>
            <p className="mt-1 font-mono text-lg text-foreground">{tools.length}</p>
          </div>
          <div className="rounded-lg border border-border bg-card/60 p-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Last heartbeat
            </p>
            <p className="mt-1 font-mono text-sm text-foreground">
              {lastSeenLabel(project.lastSeenAt)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card/60 p-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Framework</p>
            <p className="mt-1 font-mono text-sm text-foreground">{project.framework ?? "—"}</p>
          </div>
          <div className="rounded-lg border border-border bg-card/60 p-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Node</p>
            <p className="mt-1 font-mono text-sm text-foreground">
              {project.nodeVersion ?? "—"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Registered Tools</CardTitle>
          <Link
            href="/tools"
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            View all <ArrowRight className="size-3" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {tools.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              No tools registered yet. Call <code className="font-mono text-xs">agentkit.tool(...)</code>{" "}
              in your backend and it&apos;ll show up here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {tools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href="/tools"
                    className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-accent/40"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Wrench className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate font-mono text-sm text-foreground">
                        {tool.name}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        tool.enabled
                          ? "border-success/30 bg-success/10 text-success"
                          : "border-muted-foreground/30 bg-muted text-muted-foreground"
                      }`}
                    >
                      {tool.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
