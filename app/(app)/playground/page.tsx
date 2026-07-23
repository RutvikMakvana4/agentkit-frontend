import { PlaygroundView } from "@/components/playground/playground-view";
import { getAgents } from "@/lib/mock-data";

export default async function PlaygroundPage() {
  const agents = await getAgents();

  return <PlaygroundView agents={agents} />;
}
