import type { LucideIcon } from "lucide-react";

export function ComingNext({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
      <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-card">
        <Icon className="size-4.5 text-muted-foreground" />
      </div>
      <h2 className="mt-4 text-sm font-medium text-foreground">{title}</h2>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
