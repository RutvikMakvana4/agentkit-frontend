import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AVAILABLE_MODELS } from "@/lib/types";
import type { AgentDraft } from "@/components/agents/builder/types";

export function StepBehavior({
  draft,
  onChange,
}: {
  draft: AgentDraft;
  onChange: (patch: Partial<AgentDraft>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="agent-instructions">System instructions</Label>
        <Textarea
          id="agent-instructions"
          value={draft.instructions}
          onChange={(e) => onChange({ instructions: e.target.value })}
          className="min-h-28 font-mono text-xs"
        />
        <p className="text-xs text-muted-foreground">
          Sent as the system message on every run.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Model</Label>
          <Select
            value={draft.model}
            onValueChange={(value) => onChange({ model: value as string })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_MODELS.map((model) => (
                <SelectItem key={model.value} value={model.value}>
                  {model.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label>Temperature</Label>
            <span className="font-mono text-xs text-muted-foreground">
              {draft.temperature.toFixed(1)}
            </span>
          </div>
          <Slider
            min={0}
            max={1}
            step={0.1}
            value={[draft.temperature]}
            onValueChange={(value) =>
              onChange({ temperature: (value as number[])[0] })
            }
            className="pt-2.5"
          />
        </div>
      </div>
    </div>
  );
}
