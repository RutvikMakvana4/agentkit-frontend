import {
  LayoutDashboard,
  Bot,
  PlaySquare,
  ListTree,
  KeyRound,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Overview of your agents and runs",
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
    label: "Executions",
    href: "/executions",
    icon: ListTree,
    description: "History of every agent run",
  },
  {
    label: "API Keys",
    href: "/api-keys",
    icon: KeyRound,
    description: "Credentials for the public agent API",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Account and workspace settings",
  },
];
