import { GraduationCapIcon } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-brand-gradient text-white shadow-glow">
        <GraduationCapIcon className="size-4.5" aria-hidden />
      </span>
      <span>StudyConnect</span>
    </Link>
  )
}
