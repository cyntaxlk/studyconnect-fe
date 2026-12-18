import { Logo } from "@/components/shared/logo"

/** Sign-in and account-link pages: a narrow centred column. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col items-center bg-muted/40 px-4 py-10 sm:justify-center">
      <Logo className="mb-6" />
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
