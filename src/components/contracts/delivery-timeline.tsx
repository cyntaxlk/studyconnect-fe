import { CheckCircle2Icon, MessageSquareWarningIcon, PackageIcon } from "lucide-react"

import { FileDownloadList } from "@/components/shared/files"
import { contractsApi } from "@/lib/api/contracts"
import type { Contract } from "@/lib/api/types"
import { formatDateTime, formatRelative, fullName } from "@/lib/format"

/** Every delivery, oldest first, each with the requester's answer under it. */
export function DeliveryTimeline({ contract }: { contract: Contract }) {
  if (contract.deliveries.length === 0) return null
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Deliveries</h2>
      <ol className="space-y-4">
        {contract.deliveries.map((delivery, index) => (
          <li key={delivery.id} className="rounded-xl border bg-card">
            <div className="space-y-3 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <PackageIcon className="size-4 text-muted-foreground" />
                  Delivery {index + 1} from {fullName(contract.worker)}
                </p>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={delivery.submittedAt}
                  title={formatDateTime(delivery.submittedAt)}
                >
                  {formatRelative(delivery.submittedAt)}
                </time>
              </div>
              <p className="text-sm break-words whitespace-pre-wrap">{delivery.message}</p>
              <FileDownloadList
                files={delivery.files}
                download={(fileId) => contractsApi.downloadFile(contract.id, fileId)}
                expiredHint="Delivered files are kept for 180 days after the contract ends."
              />
            </div>
            {delivery.response && (
              <div className="space-y-1 border-t bg-muted/40 px-4 py-3 sm:px-5">
                {delivery.response === "Approved" ? (
                  <p className="flex items-center gap-2 text-sm font-medium text-success">
                    <CheckCircle2Icon className="size-4" /> Approved by {fullName(contract.requester)}
                  </p>
                ) : (
                  <>
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <MessageSquareWarningIcon className="size-4 text-warning" /> {fullName(contract.requester)} asked
                      for changes
                    </p>
                    {delivery.feedback && (
                      <p className="text-sm break-words whitespace-pre-wrap text-muted-foreground">
                        {delivery.feedback}
                      </p>
                    )}
                  </>
                )}
                {delivery.respondedAt && (
                  <p className="text-xs text-muted-foreground">{formatDateTime(delivery.respondedAt)}</p>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
