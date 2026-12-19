import { AppHeader } from "@/components/layout/app-header"
import { VerifyEmailBanner } from "@/components/layout/verify-email-banner"

/** Every signed-in page: the header, the verification reminder, and a centred column. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <VerifyEmailBanner />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>
    </>
  )
}
