import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

export function DashboardSection({
  title,
  href,
  children,
}: {
  title: string
  href: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          View all <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>
      {children}
    </section>
  )
}
