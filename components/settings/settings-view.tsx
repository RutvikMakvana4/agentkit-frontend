"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, KeyRound, PlugZap, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  createProject,
  getCurrentProject,
  getProjectConnectionStatus,
} from "@/lib/mock-data";
import type { Project, ProjectConnectionSnapshot } from "@/lib/types";

function connectionLabel(status: ProjectConnectionSnapshot["status"]) {
  return status === "connected"
    ? "Connected"
    : status === "stale"
      ? "Stale"
      : "Disconnected";
}

function connectionClasses(status: ProjectConnectionSnapshot["status"]) {
  return status === "connected"
    ? "border-success/30 bg-success/10 text-success"
    : status === "stale"
      ? "border-warning/30 bg-warning/10 text-warning"
      : "border-muted-foreground/30 bg-muted text-muted-foreground";
}

export function SettingsView() {
  const [projectName, setProjectName] = useState("My Backend");
  const [project, setProject] = useState<Project | null>(null);
  const [connection, setConnection] = useState<ProjectConnectionSnapshot | null>(null);
  const [projectKey, setProjectKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadProject() {
      try {
        const current = await getCurrentProject();
        setProject(current);
        if (current) {
          setProjectName(current.name);
          const snapshot = await getProjectConnectionStatus(current.id);
          setConnection(snapshot);
        }
      } catch {
        setConnection(null);
      }
    }

    void loadProject();
  }, []);

  useEffect(() => {
    if (!project?.id) return;

    const refresh = async () => {
      try {
        const snapshot = await getProjectConnectionStatus(project.id);
        setConnection(snapshot);
      } catch {
        // Ignore transient backend errors and retain the last known state.
      }
    };

    void refresh();
    const timer = window.setInterval(() => {
      void refresh();
    }, 3000);

    return () => window.clearInterval(timer);
  }, [project?.id]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = projectName.trim() || "My Backend";
    setLoading(true);

    try {
      const result = await createProject(name);
      setProject(result.project);
      setProjectName(result.project.name);
      setProjectKey(result.projectKey);
      setConnection({
        status: result.project.status,
        toolCount: result.project.toolCount,
        lastSeenAt: result.project.lastSeenAt,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!projectKey) return;
    await navigator.clipboard.writeText(projectKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const currentStatus = connection?.status ?? project?.status ?? "disconnected";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Card>
        <form onSubmit={handleCreate}>
          <CardHeader>
            <CardTitle>Connect a backend project</CardTitle>
            <CardDescription>
              Create a project in AgentKit to receive your SDK connection and
              register tools from your Node.js backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>
            {projectKey && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                <p className="text-xs text-muted-foreground">
                  Use this project key in your SDK init. It is shown once here.
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-md bg-background px-2.5 py-1.5 font-mono text-xs text-foreground">
                    {projectKey}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <Check className="size-4 text-success" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <RefreshCw className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              {loading ? "Creating..." : "Create project"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Backend connection</CardTitle>
          <CardDescription>
            The live connection status for the project your SDK is linked to.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {project ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {project.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Project ID {project.id}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${connectionClasses(currentStatus)}`}
                >
                  <PlugZap className="mr-1 inline size-3.5" />
                  {connectionLabel(currentStatus)}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-card/60 p-3">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Framework
                  </p>
                  <p className="mt-1 font-mono text-sm text-foreground">
                    {project.framework ?? "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card/60 p-3">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Runtime
                  </p>
                  <p className="mt-1 font-mono text-sm text-foreground">
                    {project.nodeVersion ?? "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card/60 p-3">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    SDK
                  </p>
                  <p className="mt-1 font-mono text-sm text-foreground">
                    {project.sdkVersion ?? "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card/60 p-3">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Registered tools
                  </p>
                  <p className="mt-1 font-mono text-sm text-foreground">
                    {connection?.toolCount ?? project.toolCount}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                <p>
                  Last seen: {project.lastSeenAt ? new Date(project.lastSeenAt).toLocaleString() : "Not connected yet"}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No project exists yet. Create one to connect your backend.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SDK setup</CardTitle>
          <CardDescription>
            The Node SDK connects outbound-only and registers tools over WebSocket.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs text-foreground">
{`import { agentkit } from "@rutvikmakvana/agentkit-node";

agentkit.init({
  projectKey: "${projectKey ?? "pk_live_your_project_key"}",
});

agentkit.connect();`}
          </pre>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Advanced</CardTitle>
          <CardDescription>
            Not needed until there&apos;s an external caller of the public agent API — kept here
            rather than removed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/api-keys"
            className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm text-foreground hover:bg-accent/40"
          >
            <span className="flex items-center gap-2">
              <KeyRound className="size-4 text-muted-foreground" />
              API Keys
            </span>
            <ArrowRight className="size-3.5 text-muted-foreground" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
