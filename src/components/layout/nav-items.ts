import {
  BriefcaseIcon,
  ClipboardListIcon,
  FileSignatureIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  SearchIcon,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  badge?: "messages"
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/tasks", label: "Find work", icon: SearchIcon },
  { href: "/my-tasks", label: "My tasks", icon: ClipboardListIcon },
  { href: "/proposals", label: "Proposals", icon: BriefcaseIcon },
  { href: "/contracts", label: "Contracts", icon: FileSignatureIcon },
  { href: "/messages", label: "Messages", icon: MessageSquareIcon, badge: "messages" },
]

export function isActive(pathname: string, href: string) {
  if (href === "/tasks") return pathname === "/tasks" || (pathname.startsWith("/tasks/") && pathname !== "/tasks/new")
  return pathname === href || pathname.startsWith(`${href}/`)
}
