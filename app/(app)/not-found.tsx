import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function AppNotFound() {
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
      <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-card">
        <SearchX className="size-4.5 text-muted-foreground" />
      </div>
      <h2 className="mt-4 text-sm font-medium text-foreground">Not found</h2>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        This agent or execution doesn&apos;t exist — it may have been deleted.
      </p>
      <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm" }) + " mt-4"}>
        Back to dashboard
      </Link>
    </div>
  );
}
