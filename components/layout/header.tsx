"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/layout/back-button";

export function Header({
  onMenuClick,
  actions,
}: {
  onMenuClick?: () => void;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const current =
    NAV_ITEMS.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? NAV_ITEMS[0];
  const isSubPage = pathname !== current.href;

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Menu className="size-4" />
      </Button>

      {isSubPage && <BackButton fallbackHref={current.href} />}

      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold text-foreground">
          {current.label}
        </h1>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">
          {current.description}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </header>
  );
}
