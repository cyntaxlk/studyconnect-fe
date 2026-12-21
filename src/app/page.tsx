import {
  ArrowRightIcon,
  BellRingIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  FileCheck2Icon,
  HandshakeIcon,
  MessageSquareIcon,
  PenLineIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { IconTile } from "@/components/shared/icon-tile"
import { Logo } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site"

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: ${SITE_TAGLINE}` },
  alternates: { canonical: "/" },
}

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
  {
    icon: UsersIcon,
    title: "One account, both sides",
    text: "Post tasks when you need help and take on work when you can give it.",
  },
  {
    icon: FileCheck2Icon,
    title: "Files on the contract",
    text: "Deliveries and their files stay with the contract, ready to approve.",
  },
  {
    icon: BellRingIcon,
    title: "Never miss a reply",
    text: "Notifications for new proposals and deliveries, by email too if you like.",
  },
]

const highlights = ["One account for both sides", "Chat on every proposal", "Reviews both ways"]

/** Staggered entrance: each element fades up a little after the one before. */
const fadeUp = "motion-safe:animate-fade-up"
const delay = (ms: number) => ({ animationDelay: `${ms}ms` })

/** The hero's illustration: a task, a proposal on it, and the review that ends it. Decorative only. */
function HeroPreview() {
  return (
    <div aria-hidden className="relative mx-auto h-[26rem] w-full max-w-md select-none lg:max-w-none">
      <div
        className="absolute top-4 left-0 w-[85%] rounded-2xl border bg-card/90 p-5 shadow-2xl shadow-primary/10 backdrop-blur motion-safe:animate-float"
        style={{ animationDelay: "0s" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-medium">Proofread a 3,000-word essay</p>
            <div className="flex gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <TagIcon className="size-3" /> Writing
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarClockIcon className="size-3" /> Due in 3 days
              </span>
            </div>
          </div>
          <span className="font-semibold tabular-nums">$25.00</span>
        </div>
        <div className="mt-4 h-2 w-4/5 rounded-full bg-muted" />
        <div className="mt-2 h-2 w-3/5 rounded-full bg-muted" />
        <div className="mt-4 inline-flex items-center rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success">
          Open
        </div>
      </div>

      <div
        className="absolute top-40 right-0 z-10 w-[75%] rounded-2xl border bg-card/90 p-4 shadow-2xl shadow-brand-violet/15 backdrop-blur motion-safe:animate-float"
        style={{ animationDelay: "-2s" }}
      >
        <div className="flex items-center gap-3">
          <IconTile icon={SendIcon} className="size-9 [&_svg]:size-4" />
          <div className="min-w-0">
            <p className="text-sm font-medium">New proposal · $20.00</p>
            <p className="truncate text-xs text-muted-foreground">&ldquo;I can have it back to you by Friday.&rdquo;</p>
          </div>
        </div>
      </div>

      <div
        className="absolute bottom-2 left-6 w-[70%] rounded-2xl border bg-card/90 p-4 shadow-2xl shadow-brand-pink/15 backdrop-blur motion-safe:animate-float"
        style={{ animationDelay: "-4s" }}
      >
        <div className="flex gap-0.5 text-warning">
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className="size-4 fill-current" />
          ))}
        </div>
        <p className="mt-2 text-sm">&ldquo;Clear, careful and early. Would hire again.&rdquo;</p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b border-transparent bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/50">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl motion-safe:animate-blob" />
            <div className="absolute top-20 -left-32 size-[26rem] rounded-full bg-brand-violet/20 blur-3xl [animation-delay:-6s] motion-safe:animate-blob" />
            <div className="absolute -right-24 bottom-0 size-[28rem] rounded-full bg-brand-pink/20 blur-3xl [animation-delay:-12s] motion-safe:animate-blob" />
            {/* A faint grid that fades out towards the edges. */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] bg-[size:48px_48px] opacity-60" />
          </div>

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pt-24 lg:pb-28">
            <div className="text-center lg:text-left">
              <p
                className={`mb-5 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-background/60 px-3 py-1 text-xs font-medium text-primary shadow-sm backdrop-blur ${fadeUp}`}
              >
                <SparklesIcon className="size-3.5" /> A marketplace for study tasks
              </p>
              <h1 className={`text-4xl font-semibold text-balance sm:text-5xl lg:text-6xl ${fadeUp}`} style={delay(80)}>
                Get help with your work, or{" "}
                <span className="text-brand-gradient motion-safe:animate-gradient-pan">get paid to help others.</span>
              </h1>
              <p
                className={`mx-auto mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg lg:mx-0 ${fadeUp}`}
                style={delay(160)}
              >
                Post a task and choose from offers, or find tasks you can do. One account does both.
              </p>
              <div
                className={`mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start ${fadeUp}`}
                style={delay(240)}
              >
                <Button size="lg" asChild className="group h-11 px-6 text-base shadow-glow">
                  <Link href="/register">
                    Create a free account
                    <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-11 px-6 text-base backdrop-blur">
                  <Link href="/login">I have an account</Link>
                </Button>
              </div>
              <ul
                className={`mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start ${fadeUp}`}
                style={delay(320)}
              >
                {highlights.map((text) => (
                  <li key={text} className="inline-flex items-center gap-1.5">
                    <CheckCircle2Icon className="size-4 text-primary" /> {text}
                  </li>
                ))}
              </ul>
            </div>

            <div className={fadeUp} style={delay(300)}>
              <HeroPreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y bg-muted/40">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold text-primary">How it works</p>
              <h2 className="mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                From task to approved work in three steps
              </h2>
            </div>
            <div className="relative mt-14">
              {/* The line that joins the steps on wide screens. */}
              <div
                aria-hidden
                className="absolute top-1 right-[16%] left-[16%] hidden h-px bg-linear-to-r from-primary/0 via-primary/50 to-primary/0 md:block"
              />
              <ol className="grid gap-12 md:grid-cols-3 md:gap-6">
                {steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="relative flex flex-col items-center rounded-2xl border bg-card p-6 text-center shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 motion-safe:hover:-translate-y-1"
                  >
                    <span className="relative -mt-12 mb-4 grid size-14 place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
                      <step.icon className="size-6" aria-hidden />
                      <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border bg-background text-xs font-semibold text-foreground">
                        {index + 1}
                      </span>
                    </span>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-primary">Why StudyConnect</p>
            <h2 className="mt-2 text-3xl font-semibold text-balance sm:text-4xl">
              Everything a deal needs, in one place
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10 motion-safe:hover:-translate-y-1"
              >
                <div
                  aria-hidden
                  className="absolute -top-16 -right-16 size-40 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                />
                <IconTile icon={feature.icon} />
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(120deg,var(--primary),var(--brand-violet),var(--brand-pink),var(--brand-violet),var(--primary))] bg-[size:300%_300%] px-6 py-14 text-center text-white shadow-2xl shadow-primary/25 motion-safe:animate-gradient-pan sm:px-12 sm:py-16">
            <div aria-hidden className="absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-white/15 blur-3xl" />
            <div
              aria-hidden
              className="absolute -right-24 -bottom-24 -z-10 size-72 rounded-full bg-white/10 blur-3xl"
            />
            <h2 className="text-3xl font-semibold text-balance sm:text-4xl">Ready to get it done?</h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-white/85">
              Post your first task in minutes, or browse open tasks and send a proposal today.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                asChild
                className="h-11 bg-white bg-none px-6 text-base text-primary shadow-lg hover:bg-white/90 hover:brightness-100"
              >
                <Link href="/register">
                  Get started <ArrowRightIcon />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="h-11 border-white/40 bg-white/10 px-6 text-base text-white hover:bg-white/20 hover:text-white dark:border-white/40 dark:bg-white/10 dark:hover:bg-white/20"
              >
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <Logo className="text-foreground" />
          <p>Post tasks. Send proposals. Get it done.</p>
        </div>
      </footer>
    </div>
  )
}
