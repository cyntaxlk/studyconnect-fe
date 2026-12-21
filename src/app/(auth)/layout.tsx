import { Logo } from "@/components/shared/logo"

/** Sign-in and account-link pages: a narrow centred column over soft brand-coloured blobs. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate flex flex-1 flex-col items-center overflow-hidden bg-muted/40 px-4 py-10 sm:justify-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 size-96 rounded-full bg-primary/20 blur-3xl motion-safe:animate-blob" />
        <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-brand-pink/15 blur-3xl [animation-delay:-9s] motion-safe:animate-blob" />
      </div>
      <Logo className="mb-6" />
      <div className="w-full max-w-sm [&_[data-slot=card]]:shadow-xl [&_[data-slot=card]]:shadow-primary/5">
        {children}
      </div>
    </div>
  )
}
