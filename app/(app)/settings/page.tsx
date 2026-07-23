import { Settings } from "lucide-react";
import { ComingNext } from "@/components/layout/coming-next";

export default function SettingsPage() {
  return (
    <ComingNext
      icon={Settings}
      title="Settings"
      description="Account and workspace preferences."
    />
  );
}
