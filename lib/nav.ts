import {
  Server,
  Wrench,
  Bot,
  PlaySquare,
  LayoutDashboard,
  ListTree,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

// Order and labels per PRD §7.2 — Backend is the new default landing page;
// API Keys is intentionally not listed here (moved to Settings → Advanced,
// §7.1) since there's no external caller of the public agent API yet.
export const NAV_ITEMS: NavItem[] = [
  {
    label: "Backend",
    href: "/backend",
    icon: Server,
    description: "Your connected backend and its live status",
  },
  {
    label: "Tools",
    href: "/tools",
    icon: Wrench,
    description: "Every tool your backend has registered",
  },
  {
    label: "Agents",
    href: "/agents",
    icon: Bot,
    description: "Create and manage AI agents",
  },
  {
    label: "Playground",
    href: "/playground",
    icon: PlaySquare,
    description: "Chat with an agent and inspect tool calls",
  },
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Analytics summary across agents and runs",
  },
  {
    label: "Logs",
    href: "/executions",
    icon: ListTree,
    description: "History of every agent run",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Account, workspace, and advanced settings",
  },
];
