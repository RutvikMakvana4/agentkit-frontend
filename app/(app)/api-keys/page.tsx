import { ApiKeysView } from "@/components/api-keys/api-keys-view";
import { getAgents, getApiKeys } from "@/lib/mock-data";

export default async function ApiKeysPage() {
  const [agents, keys] = await Promise.all([getAgents(), getApiKeys()]);

  return <ApiKeysView agents={agents} initialKeys={keys} />;
}
