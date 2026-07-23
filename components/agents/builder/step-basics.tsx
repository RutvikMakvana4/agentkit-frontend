import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { AgentDraft } from "@/components/agents/builder/types";

export function StepBasics({
  draft,
  onChange,
}: {
  draft: AgentDraft;
  onChange: (patch: Partial<AgentDraft>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="agent-name">Name</Label>
        <Input
          id="agent-name"
          placeholder="Customer Support Agent"
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          autoFocus
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="agent-description">Description</Label>
        <Textarea
          id="agent-description"
          placeholder="Handles customer support questions about orders and refunds."
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className="min-h-16"
        />
        <p className="text-xs text-muted-foreground">
          Shown on the agents list — keep it to one sentence.
        </p>
      </div>
    </div>
  );
}
