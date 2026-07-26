"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Power, Trash2, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { toggleAgentStatus, deleteAgent } from "@/lib/mock-data";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AgentActions({ agent }: { agent: Agent }) {
  const router = useRouter();
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleToggle() {
    setIsToggling(true);
    await toggleAgentStatus(agent.id);
    setIsToggling(false);
    router.refresh();
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${agent.name}"? This can't be undone.`,
    );
    if (!confirmed) return;

    setIsDeleting(true);
    await deleteAgent(agent.id);
    router.push("/agents");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={`/agents/${agent.id}/edit`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        <Pencil className="size-3.5" />
        Edit
      </Link>
      <Button
        variant="outline"
        size="sm"
        onClick={handleToggle}
        disabled={isToggling}
      >
        {isToggling ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Power className="size-3.5" />
        )}
        {agent.status === "active" ? "Deactivate" : "Activate"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDelete}
        disabled={isDeleting}
        className="border-destructive/40 text-destructive hover:bg-destructive/10"
      >
        {isDeleting ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Trash2 className="size-3.5" />
        )}
        Delete
      </Button>
    </div>
  );
}
