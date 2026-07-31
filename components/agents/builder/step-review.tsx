import { Badge } from "@/components/ui/badge";
import type { SelectableTool } from "@/lib/types";
import type { AgentDraft } from "@/components/agents/builder/types";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-right text-sm text-foreground">{value}</span>
    </div>
  );
}

export function StepReview({
  draft,
  tools,
}: {
  draft: AgentDraft;
  tools: SelectableTool[];
}) {
  const selectedTools = tools.filter((t) => draft.toolIds.includes(t.id));

  return (
    <div className="rounded-lg border border-border">
      <div className="px-3">
        <Row label="Name" value={draft.name || "—"} />
        <Row label="Description" value={draft.description || "—"} />
        <Row
          label="Model"
          value={<span className="font-mono text-xs">{draft.model}</span>}
        />
        <Row
          label="Temperature"
          value={
            <span className="font-mono text-xs">
              {draft.temperature.toFixed(1)}
            </span>
          }
        />
        <Row
          label="Tools"
          value={
            selectedTools.length === 0 ? (
              "None selected"
            ) : (
              <div className="flex flex-wrap justify-end gap-1">
                {selectedTools.map((tool) => (
                  <Badge key={tool.id} variant="outline">
                    {tool.name}
                  </Badge>
                ))}
              </div>
            )
          }
        />
      </div>
    </div>
  );
}
