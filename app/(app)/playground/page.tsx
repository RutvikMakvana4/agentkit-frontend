import { PlaySquare } from "lucide-react";
import { ComingNext } from "@/components/layout/coming-next";

export default function PlaygroundPage() {
  return (
    <ComingNext
      icon={PlaySquare}
      title="Agent playground"
      description="Chat with an agent and watch its tool calls stream in, side by side."
    />
  );
}
