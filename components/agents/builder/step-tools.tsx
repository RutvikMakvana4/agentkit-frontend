import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SelectableTool } from "@/lib/types";
import type { AgentDraft } from "@/components/agents/builder/types";

export function StepTools({
  draft,
  tools,
  onChange,
}: {
  draft: AgentDraft;
  tools: SelectableTool[];
  onChange: (patch: Partial<AgentDraft>) => void;
}) {
  function toggle(toolId: string) {
    const isSelected = draft.toolIds.includes(toolId);
    onChange({
      toolIds: isSelected
        ? draft.toolIds.filter((id) => id !== toolId)
        : [...draft.toolIds, toolId],
    });
  }

  if (tools.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No tools registered yet. Register a tool from your backend first,
        then come back here to enable it.
      </p>
    );
  }

  const usingDemoTools = tools[0]?.source === "demo";

  return (
    <div className="space-y-2">
      {usingDemoTools && (
        <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
          No backend connected yet — showing the four built-in demo tools. Connect your
          backend to select from your own registered tools instead.
        </p>
      )}

      {tools.map((tool) => {
        const isSelected = draft.toolIds.includes(tool.id);
        const isDisabled = !tool.enabled;

        return (
          <button
            key={tool.id}
            type="button"
            disabled={isDisabled}
            onClick={() => toggle(tool.id)}
            className={cn(
              "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              isSelected
                ? "border-primary/40 bg-primary/5"
                : "border-border hover:bg-accent/50",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input",
              )}
            >
              {isSelected && <Check className="size-3" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm text-foreground">
                  {tool.name}()
                </span>
                <Badge variant={tool.source === "project" ? "success" : "outline"}>
                  {tool.source === "project" ? "your backend" : "demo"}
                </Badge>
                {isDisabled && <Badge variant="destructive">disabled</Badge>}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {tool.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
