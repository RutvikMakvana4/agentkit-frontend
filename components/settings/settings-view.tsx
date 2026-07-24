"use client";

import { useState } from "react";
import { Save, Check } from "lucide-react";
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

export function SettingsView() {
  const [workspaceName, setWorkspaceName] = useState("My Workspace");
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    // real impl: PATCH /api/workspace
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card>
        <form onSubmit={handleSave}>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>
              Basic information about your AgentKit workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <Label htmlFor="workspace-name">Name</Label>
            <Input
              id="workspace-name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit">
              {saved ? (
                <Check className="size-4 text-success" />
              ) : (
                <Save className="size-4" />
              )}
              {saved ? "Saved" : "Save changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Backend connection</CardTitle>
          <CardDescription>
            The agentkit-backend instance this dashboard talks to.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1.5">
          <Label htmlFor="api-url">API URL</Label>
          <Input
            id="api-url"
            readOnly
            value={
              process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
            }
            className="font-mono text-xs text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground">
            Set via <code className="font-mono">NEXT_PUBLIC_API_URL</code> in
            your environment.
          </p>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger zone</CardTitle>
          <CardDescription>
            Deleting a workspace removes all agents, tools, and executions.
            This cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10">
            Delete workspace
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
