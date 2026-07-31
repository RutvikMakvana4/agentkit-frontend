"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Stepper, type Step } from "@/components/agents/builder/stepper";
import { StepBasics } from "@/components/agents/builder/step-basics";
import { StepBehavior } from "@/components/agents/builder/step-behavior";
import { StepTools } from "@/components/agents/builder/step-tools";
import { StepReview } from "@/components/agents/builder/step-review";
import { EMPTY_DRAFT, type AgentDraft } from "@/components/agents/builder/types";
import { createAgent, updateAgent } from "@/lib/mock-data";
import type { SelectableTool } from "@/lib/types";

const STEPS: Step[] = [
  { key: "basics", label: "Basics" },
  { key: "behavior", label: "Behavior" },
  { key: "tools", label: "Tools" },
  { key: "review", label: "Review" },
];

export function AgentBuilder({
  tools,
  mode = "create",
  agentId,
  initialDraft,
}: {
  tools: SelectableTool[];
  mode?: "create" | "edit";
  agentId?: string;
  initialDraft?: AgentDraft;
}) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<AgentDraft>(initialDraft ?? EMPTY_DRAFT);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLastStep = stepIndex === STEPS.length - 1;
  const isFirstStep = stepIndex === 0;
  const canContinue = stepIndex === 0 ? draft.name.trim().length > 0 : true;

  function patchDraft(patch: Partial<AgentDraft>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    const toolNames = tools
      .filter((t) => draft.toolIds.includes(t.id) && t.enabled)
      .map((t) => ({ toolId: t.id, toolName: t.name }));

    const payload = {
      name: draft.name,
      description: draft.description,
      instructions: draft.instructions,
      model: draft.model,
      temperature: draft.temperature,
      tools: toolNames,
    };

    if (mode === "edit" && agentId) {
      await updateAgent(agentId, payload);
      router.push(`/agents/${agentId}`);
      return;
    }

    const agent = await createAgent({ ...payload, status: "active" });
    router.push(`/agents/${agent.id}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Stepper steps={STEPS} currentIndex={stepIndex} />

      <Card>
        <CardContent className="pt-4">
          {stepIndex === 0 && (
            <StepBasics draft={draft} onChange={patchDraft} />
          )}
          {stepIndex === 1 && (
            <StepBehavior draft={draft} onChange={patchDraft} />
          )}
          {stepIndex === 2 && (
            <StepTools draft={draft} tools={tools} onChange={patchDraft} />
          )}
          {stepIndex === 3 && <StepReview draft={draft} tools={tools} />}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={isFirstStep || isSubmitting}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>

        {isLastStep ? (
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {mode === "edit" ? "Save changes" : "Create agent"}
          </Button>
        ) : (
          <Button
            onClick={() => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))}
            disabled={!canContinue}
          >
            Continue
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
