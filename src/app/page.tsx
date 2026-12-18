import {
  ArrowRightIcon,
  FileCheck2Icon,
  HandshakeIcon,
  MessageSquareIcon,
  PenLineIcon,
  ShieldCheckIcon,
  StarIcon,
} from "lucide-react"
import Link from "next/link"

import { Logo } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"

const steps = [
  {
    icon: PenLineIcon,
    title: "Post a task",
    text: "Describe what you need, set a budget and a deadline. Save it as a draft until you are ready.",
  },
  {
    icon: HandshakeIcon,
    title: "Pick a proposal",
    text: "People who can help send offers at their own price. Chat with them, then accept the one you like.",
  },
  {
    icon: FileCheck2Icon,
    title: "Approve the work",
    text: "The work and its files arrive on the contract. Ask for changes, or approve it and leave a review.",
  },
]

const features = [
  {
    icon: MessageSquareIcon,
    title: "One conversation per deal",
    text: "Every proposal has its own chat that carries on into the contract.",
  },
  {
    icon: StarIcon,
    title: "Two-way reviews",
    text: "Requesters and workers rate each other, kept apart on every profile.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Moderated marketplace",
    text: "Report anything that looks wrong; disputes go to a real person.",
  },
]

export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Get started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-4 pt-16 pb-20 text-center sm:pt-24">
          <p className="mb-4 inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
            A marketplace for study tasks
          </p>
          <h1 className="text-4xl font-semibold text-balance sm:text-5xl">
            Get help with your work, or get paid to help others.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg">
            Post a task and choose from offers, or find tasks you can do. One account does both.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" asChild className="h-10 px-5">
              <Link href="/register">
                Create a free account <ArrowRightIcon />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-10 px-5">
              <Link href="/login">I have an account</Link>
            </Button>
          </div>
        </section>

        <section className="border-y bg-muted/40">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-lg border bg-background">
                    <step.icon className="size-4" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">Step {index + 1}</span>
                </div>
                <h2 className="text-lg font-semibold">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-xl border p-5">
              <feature.icon className="mb-3 size-5 text-primary" />
              <h3 className="font-medium">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <Logo className="text-foreground" />
          <p>Post tasks. Send proposals. Get it done.</p>
        </div>
      </footer>
    </div>
  )
}
