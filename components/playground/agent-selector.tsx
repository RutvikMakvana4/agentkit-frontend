"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusDot } from "@/components/agents/status-dot";
import type { Agent } from "@/lib/types";

export function AgentSelector({
  agents,
  value,
  onChange,
}: {
  agents: Agent[];
  value: string;
  onChange: (agentId: string) => void;
}) {
  const selected = agents.find((a) => a.id === value);

  return (
    <div className="flex items-center gap-3">
      <Select value={value} onValueChange={(v) => onChange(v as string)}>
        <SelectTrigger className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {agents.map((agent) => (
            <SelectItem key={agent.id} value={agent.id}>
              {agent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selected && <StatusDot status={selected.status} />}
    </div>
  );
}
