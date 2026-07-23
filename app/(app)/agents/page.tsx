import { Bot } from "lucide-react";
import { ComingNext } from "@/components/layout/coming-next";

export default function AgentsPage() {
  return (
    <ComingNext
      icon={Bot}
      title="Agent list & builder"
      description="Create, configure, and manage agents here — next up after the layout shell."
    />
  );
}
