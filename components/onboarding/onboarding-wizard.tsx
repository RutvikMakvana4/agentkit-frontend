"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { createProject, getProjectConnectionStatus } from "@/lib/mock-data";
import type { Project } from "@/lib/types";

const POLL_INTERVAL_MS = 2000;
const TROUBLESHOOT_AFTER_MS = 60_000;

function CodeBlock({ code, onCopy, copied }: { code: string; onCopy: () => void; copied: boolean }) {
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-lg bg-muted p-3 pr-10 font-mono text-xs text-foreground">
        {code}
      </pre>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onCopy}
        className="absolute right-1.5 top-1.5 size-7"
        aria-label="Copy"
      >
        {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
      </Button>
    </div>
  );
}

function Step({
  number,
  title,
  children,
  done,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
  done?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div
        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium ${
          done
            ? "border-success/40 bg-success/15 text-success"
            : "border-border bg-card text-muted-foreground"
        }`}
      >
        {done ? <Check className="size-3.5" /> : number}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {children}
      </div>
    </div>
  );
}

export function OnboardingWizard() {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [projectKey, setProjectKey] = useState<string | null>(null);
  const [copiedStep, setCopiedStep] = useState<1 | 2 | null>(null);
  const [connected, setConnected] = useState(false);
  const [troubleshoot, setTroubleshoot] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const createdRef = useRef(false);

  // Every project gets a projectKey issued at creation (§8.1) — create it
  // once, on mount, so Step 1's install command has something real to
  // copy immediately without an extra click.
  useEffect(() => {
    if (createdRef.current) return;
    createdRef.current = true;

    createProject("My Backend")
      .then(({ project, projectKey }) => {
        setProject(project);
        setProjectKey(projectKey);
      })
      .catch((err: unknown) => {
        setCreateError(
          err instanceof Error ? err.message : "Couldn't reach the AgentKit backend.",
        );
      });
  }, []);

  // Polls connection-status every 2s once a project exists — flips to
  // "Connected ✓" the moment the SDK's first heartbeat lands, no manual
  // refresh actually required (§8.1).
  useEffect(() => {
    if (!project) return;

    const start = Date.now();
    const timer = window.setInterval(async () => {
      try {
        const snapshot = await getProjectConnectionStatus(project.id);
        if (snapshot.status === "connected") {
          setConnected(true);
          window.clearInterval(timer);
          router.refresh();
        } else if (Date.now() - start > TROUBLESHOOT_AFTER_MS) {
          setTroubleshoot(true);
        }
      } catch {
        // transient network hiccup — keep polling silently
      }
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [project, router]);

  function copy(text: string, step: 1 | 2) {
    void navigator.clipboard.writeText(text);
    setCopiedStep(step);
    setTimeout(() => setCopiedStep((s) => (s === step ? null : s)), 1500);
  }

  const installCommand = "npm install @rutvikmakvana/agentkit-node";
  const toolSnippet = projectKey
    ? `import { agentkit } from "@rutvikmakvana/agentkit-node";

agentkit.init({
  projectKey: "${projectKey}",
});

agentkit.tool({
  name: "getOrder",
  description: "Get order details by order ID",
  input: z.object({ orderId: z.string() }),
  handler: async ({ orderId }) => orderService.getOrder(orderId),
});

agentkit.connect();`
    : "// generating your project key...";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center">
      <div className="mb-6 text-center">
        <h1 className="text-lg font-semibold text-foreground">Connect Your Backend</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome to AgentKit — let&apos;s make your backend AI-ready.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-6 p-5">
          {createError && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
              <span>{createError}</span>
            </div>
          )}

          <Step number={1} title="Install the SDK">
            <CodeBlock
              code={installCommand}
              onCopy={() => copy(installCommand, 1)}
              copied={copiedStep === 1}
            />
          </Step>

          <Step number={2} title="Register your first tool">
            <CodeBlock
              code={toolSnippet}
              onCopy={() => copy(toolSnippet, 2)}
              copied={copiedStep === 2}
            />
          </Step>

          <Step number={3} title="Refresh this page" done={connected}>
            <p className="text-xs text-muted-foreground">
              This page is watching for your connection automatically — you don&apos;t
              actually need to refresh.
            </p>
          </Step>

          <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/40 py-3">
            {connected ? (
              <>
                <Check className="size-4 text-success" />
                <span className="text-sm font-medium text-success">Connected ✓</span>
              </>
            ) : (
              <>
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Waiting for connection...</span>
              </>
            )}
          </div>

          {troubleshoot && !connected && (
            <div className="space-y-1.5 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
              <p className="font-medium">Still not connected?</p>
              <ul className="ml-4 list-disc space-y-0.5 text-warning/90">
                <li>Double check the project key was pasted in exactly</li>
                <li>Make sure your process actually calls <code>agentkit.connect()</code></li>
                <li>Check that outbound WebSocket traffic isn&apos;t blocked on your network</li>
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-sm">Not ready yet?</CardTitle>
          <CardDescription>
            The Playground still works with the four built-in demo tools while you wire up
            your own backend.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
