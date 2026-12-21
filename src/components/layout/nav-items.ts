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

/** The main tabs, left of the header. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/tasks", label: "Find work", icon: SearchIcon },
  { href: "/my-tasks", label: "My tasks", icon: ClipboardListIcon },
  { href: "/proposals", label: "Proposals", icon: BriefcaseIcon },
  { href: "/contracts", label: "Contracts", icon: FileSignatureIcon },
]

/** Messages sits on the right of the header, beside the notifications; the mobile menu lists it last. */
export const MESSAGES_ITEM: NavItem = {
  href: "/messages",
  label: "Messages",
  icon: MessageSquareIcon,
  badge: "messages",
}

export function isActive(pathname: string, href: string) {
  if (href === "/tasks") return pathname === "/tasks" || (pathname.startsWith("/tasks/") && pathname !== "/tasks/new")
  return pathname === href || pathname.startsWith(`${href}/`)
}
