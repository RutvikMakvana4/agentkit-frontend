"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";
import { AgentKitLogo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import { getCurrentProject, getProjectConnectionStatus } from "@/lib/mock-data";
import type { Project, ProjectConnectionStatus } from "@/lib/types";

function statusLabel(status: ProjectConnectionStatus) {
  return status === "connected"
    ? "connected"
    : status === "stale"
      ? "stale"
      : "offline";
}

function statusClasses(status: ProjectConnectionStatus) {
  return status === "connected"
    ? "bg-success"
    : status === "stale"
      ? "bg-warning"
      : "bg-muted-foreground";
}

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const [project, setProject] = useState<Project | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ProjectConnectionStatus>("disconnected");

  useEffect(() => {
    async function refresh() {
      try {
        const current = await getCurrentProject();
        setProject(current);
        if (current) {
          const snapshot = await getProjectConnectionStatus(current.id);
          setConnectionStatus(snapshot.status);
        } else {
          setConnectionStatus("disconnected");
        }
      } catch {
        setConnectionStatus("disconnected");
      }
    }

    void refresh();
    const timer = window.setInterval(() => {
      void refresh();
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <aside
      className={cn(
        "flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar",
        className,
      )}
    >
      <div className="flex h-14 items-center border-b border-sidebar-border px-4">
        <Link href="/dashboard">
          <AgentKitLogo />
        </Link>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  isActive
                    ? "text-primary"
                    : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground",
                )}
              />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-[11px] text-sidebar-foreground/50">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full opacity-75" />
            <span className={cn("relative inline-flex size-1.5 rounded-full", statusClasses(connectionStatus))} />
          </span>
          <span className="truncate">
            {project ? `${project.name} · ${statusLabel(connectionStatus)}` : "backend · offline"}
          </span>
        </div>
      </div>
    </aside>
  );
}
