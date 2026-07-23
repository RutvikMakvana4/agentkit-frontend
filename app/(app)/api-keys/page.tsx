import { KeyRound } from "lucide-react";
import { ComingNext } from "@/components/layout/coming-next";

export default function ApiKeysPage() {
  return (
    <ComingNext
      icon={KeyRound}
      title="API keys"
      description="Generate and revoke keys for calling your deployed agents."
    />
  );
}
