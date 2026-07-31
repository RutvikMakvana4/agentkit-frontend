"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleX,
  Loader2,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { setToolEnabled, testTool } from "@/lib/mock-data";
import type { ProjectTool, ToolTestResult } from "@/lib/types";

function ms(value?: number) {
  return value === undefined ? "—" : `${value}ms`;
}

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
        checked ? "bg-success" : "bg-muted-foreground/30"
      }`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-white transition-transform ${
          checked ? "translate-x-4.5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function ToolRow({
  tool,
  onToggled,
}: {
  tool: ProjectTool;
  onToggled: (tool: ProjectTool) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [argsText, setArgsText] = useState(() =>
    JSON.stringify(
      Object.fromEntries(
        Object.keys(tool.inputSchema.properties ?? {}).map((key) => [key, ""]),
      ),
      null,
      2,
    ),
  );
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ToolTestResult | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  async function handleToggle() {
    setToggling(true);
    try {
      const updated = await setToolEnabled(tool.id, !tool.enabled);
      onToggled(updated);
    } catch {
      // leave the switch as-is — the row's `enabled` prop won't change,
      // which itself communicates the toggle didn't take effect
    } finally {
      setToggling(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setTestError(null);
    setTestResult(null);
    try {
      let args: Record<string, unknown> = {};
      if (argsText.trim()) {
        args = JSON.parse(argsText) as Record<string, unknown>;
      }
      const result = await testTool(tool.id, args);
      setTestResult(result);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : "Test call failed");
    } finally {
      setTesting(false);
    }
  }

  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setExpanded((v) => !v)}>
        <TableCell className="w-6">
          {expanded ? (
            <ChevronDown className="size-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-3.5 text-muted-foreground" />
          )}
        </TableCell>
        <TableCell className="font-mono font-medium">{tool.name}</TableCell>
        <TableCell className="max-w-xs truncate text-muted-foreground">
          {tool.description}
        </TableCell>
        <TableCell className="font-mono text-xs text-muted-foreground">
          p50 {ms(tool.latencyP50Ms)} / p95 {ms(tool.latencyP95Ms)}
        </TableCell>
        <TableCell>
          {tool.lastStatus === "success" && (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <CircleCheck className="size-3.5" /> success
            </span>
          )}
          {tool.lastStatus === "error" && (
            <span className="inline-flex items-center gap-1 text-xs text-destructive">
              <CircleX className="size-3.5" /> error
            </span>
          )}
          {!tool.lastStatus && <span className="text-xs text-muted-foreground">—</span>}
        </TableCell>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2">
            {toggling && <Loader2 className="size-3 animate-spin text-muted-foreground" />}
            <ToggleSwitch checked={tool.enabled} onChange={handleToggle} disabled={toggling} />
          </div>
        </TableCell>
      </TableRow>

      {expanded && (
        <TableRow className="bg-muted/20 hover:bg-muted/20">
          <TableCell colSpan={6} className="space-y-4 py-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">Input schema</p>
                <pre className="max-h-48 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs text-foreground">
                  {JSON.stringify(tool.inputSchema, null, 2)}
                </pre>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                  Output example
                </p>
                <pre className="max-h-48 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs text-foreground">
                  {tool.outputExample
                    ? JSON.stringify(tool.outputExample, null, 2)
                    : "No successful execution yet"}
                </pre>
              </div>
            </div>

            {tool.lastError && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 font-mono text-xs whitespace-pre-wrap text-destructive">
                {tool.lastError}
              </div>
            )}

            <div className="rounded-lg border border-border bg-card p-3">
              <p className="mb-2 text-xs font-medium text-foreground">Run test call</p>
              <Textarea
                value={argsText}
                onChange={(e) => setArgsText(e.target.value)}
                spellCheck={false}
                className="font-mono text-xs"
                rows={4}
              />
              <div className="mt-2 flex items-center gap-2">
                <Button type="button" size="sm" onClick={handleTest} disabled={testing}>
                  {testing ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Play className="size-3.5" />
                  )}
                  {testing ? "Running..." : "Run test call"}
                </Button>
              </div>

              {testError && (
                <p className="mt-2 font-mono text-xs whitespace-pre-wrap text-destructive">
                  {testError}
                </p>
              )}

              {testResult && (
                <pre
                  className={`mt-2 max-h-48 overflow-auto rounded-lg p-3 font-mono text-xs whitespace-pre-wrap ${
                    testResult.status === "success"
                      ? "bg-success/10 text-success"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {testResult.status === "success"
                    ? JSON.stringify(testResult.result, null, 2)
                    : testResult.error}
                  {"\n"}({testResult.durationMs}ms)
                </pre>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

export function ToolsTable({ initialTools }: { initialTools: ProjectTool[] }) {
  const [tools, setTools] = useState(initialTools);

  function handleToggled(updated: ProjectTool) {
    setTools((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  if (tools.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        No tools registered yet. Call{" "}
        <code className="font-mono text-xs text-foreground">agentkit.tool(...)</code> in your
        backend and it&apos;ll show up here automatically — nothing here is ever created by hand.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead />
          <TableHead>Tool</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Latency</TableHead>
          <TableHead>Last status</TableHead>
          <TableHead>Enabled</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tools.map((tool) => (
          <ToolRow key={tool.id} tool={tool} onToggled={handleToggled} />
        ))}
      </TableBody>
    </Table>
  );
}
