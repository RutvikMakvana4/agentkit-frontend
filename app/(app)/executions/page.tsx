import { ListTree } from "lucide-react";
import { ComingNext } from "@/components/layout/coming-next";

export default function ExecutionsPage() {
  return (
    <ComingNext
      icon={ListTree}
      title="Execution history"
      description="Every agent run, with latency, tokens, and tool calls at a glance."
    />
  );
}
