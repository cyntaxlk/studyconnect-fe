"use client"

import { SettingsIcon } from "lucide-react"
import { AddPasswordCard } from "@/components/settings/add-password-card"
import { EmailSettings } from "@/components/settings/email-settings"
import { PasswordForm } from "@/components/settings/password-form"
import { ProfileForm } from "@/components/settings/profile-form"
import { PageHeader } from "@/components/shared/page-header"
import { ErrorState, PageSkeleton } from "@/components/shared/states"
import { useCurrentUser } from "@/hooks/use-current-user"
import { formatDate } from "@/lib/format"

export function SettingsView() {
  const { data: user, error, refetch, isPending } = useCurrentUser()

  if (isPending) return <PageSkeleton />
  if (error || !user) return <ErrorState error={error} onRetry={refetch} />

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader icon={SettingsIcon} title="Settings" description={`Member since ${formatDate(user.createdAt)}`} />
      <ProfileForm key={user.id} user={user} />
      <EmailSettings user={user} />
      {user.hasPassword ? (
        <PasswordForm signsInWithGoogle={user.signsInWithGoogle} />
      ) : (
        <AddPasswordCard email={user.email} />
      )}
    </div>
  )
}
