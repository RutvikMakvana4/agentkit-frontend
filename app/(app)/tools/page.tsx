import Link from "next/link";
import { Wrench } from "lucide-react";
import { getCurrentProject, getProjectTools } from "@/lib/mock-data";
import { ToolsTable } from "@/components/tools/tools-table";
import { ComingNext } from "@/components/layout/coming-next";

export default async function ToolsPage() {
  const project = await getCurrentProject();

  if (!project) {
    return (
      <ComingNext
        icon={Wrench}
        title="No backend connected yet"
        description="Connect your backend first — every tool it registers shows up here automatically."
      />
    );
  }

  const tools = await getProjectTools(project.id);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Every tool <span className="font-mono text-foreground">{project.name}</span> has
        registered via the SDK. Nothing here is hand-authored —{" "}
        <Link href="/backend" className="text-foreground underline underline-offset-2">
          it&apos;s generated automatically
        </Link>{" "}
        from your own code.
      </p>
      <ToolsTable initialTools={tools} />
    </div>
  );
}
