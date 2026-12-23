"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ApiError } from "@/lib/api/client"
import { adminApi } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import type { Payment, ReportOutcome } from "@/lib/api/types"
import { pluralize } from "@/lib/format"

/**
 * Moderation actions. Each takes a reason that goes in the admin log, and each can change what several areas show, so
 * those areas refetch: taking a task down closes its proposals and cancels its contract, for instance.
 */
export function useAdminActions() {
  const queryClient = useQueryClient()
  const refresh = (...areas: (readonly string[])[]) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
    for (const area of areas) queryClient.invalidateQueries({ queryKey: area })
  }

  const suspendUser = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => adminApi.suspendUser(userId, reason),
    onSuccess: () => {
      refresh(queryKeys.users.all, queryKeys.tasks.all, queryKeys.proposals.all)
      toast.success("Account suspended. They have been signed out.")
    },
  })
  const restoreUser = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => adminApi.restoreUser(userId, reason),
    onSuccess: () => {
      refresh(queryKeys.users.all, queryKeys.tasks.all, queryKeys.proposals.all)
      toast.success("Account restored. They can sign in again.")
    },
  })
  const takeDownTask = useMutation({
    mutationFn: ({ taskId, reason }: { taskId: string; reason: string }) => adminApi.takeDownTask(taskId, reason),
    onSuccess: (task) => {
      queryClient.setQueryData(queryKeys.tasks.detail(task.id), task)
      refresh(queryKeys.tasks.all, queryKeys.proposals.all, queryKeys.contracts.all, queryKeys.conversations.all)
      toast.success("Task taken down. The requester has been told.")
    },
  })
  const restoreTask = useMutation({
    mutationFn: ({ taskId, reason }: { taskId: string; reason: string }) => adminApi.restoreTask(taskId, reason),
    onSuccess: (task) => {
      queryClient.setQueryData(queryKeys.tasks.detail(task.id), task)
      refresh(queryKeys.tasks.all)
      toast.success("Task restored. It stays closed.")
    },
  })
  const takeDownReview = useMutation({
    mutationFn: ({ reviewId, reason }: { reviewId: string; reason: string }) =>
      adminApi.takeDownReview(reviewId, reason),
    onSuccess: () => {
      refresh(queryKeys.reviews.all, queryKeys.users.all, queryKeys.contracts.all)
      toast.success("Review taken down. Its writer has been told.")
    },
  })
  const restoreReview = useMutation({
    mutationFn: ({ reviewId, reason }: { reviewId: string; reason: string }) =>
      adminApi.restoreReview(reviewId, reason),
    onSuccess: () => {
      refresh(queryKeys.reviews.all, queryKeys.users.all, queryKeys.contracts.all)
      toast.success("Review restored.")
    },
  })
  const cancelContract = useMutation({
    mutationFn: ({ contractId, reason }: { contractId: string; reason: string }) =>
      adminApi.cancelContract(contractId, reason),
    onSuccess: (contract) => {
      queryClient.setQueryData(queryKeys.contracts.detail(contract.id), contract)
      refresh(
        queryKeys.contracts.all,
        queryKeys.tasks.all,
        queryKeys.proposals.all,
        queryKeys.conversations.all,
        queryKeys.payments.all,
      )
      toast.success(
        contract.paidAt
          ? "Contract cancelled. Both sides have been told, and the payment is due back to the requester."
          : "Contract cancelled. Both sides have been told.",
      )
    },
  })
  /** A refund or payout changes the payment, its contract's page and both sides' payment lists. */
  const onPaymentChanged = (payment: Payment) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.contracts.detail(payment.contractId) })
    refresh(queryKeys.payments.all)
  }
  const refundPayment = useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) =>
      adminApi.refundPayment(paymentId, reason),
    onSuccess: (payment) => {
      onPaymentChanged(payment)
      toast.success(
        payment.status === "Refunded"
          ? "Refunded through PayHere. The requester has been told."
          : "Refund sent to PayHere. Check its portal, then record the refund.",
      )
    },
    // A 409 can mean PayHere took the refund but never answered: the payment may now be Refunding.
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) refresh(queryKeys.payments.all)
    },
  })
  const recordRefund = useMutation({
    mutationFn: ({ paymentId, reference, reason }: { paymentId: string; reference: string; reason: string }) =>
      adminApi.recordRefund(paymentId, { reference, reason }),
    onSuccess: (payment) => {
      onPaymentChanged(payment)
      toast.success("Refund recorded. The requester has been told.")
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) refresh(queryKeys.payments.all)
    },
  })
  const recordPayout = useMutation({
    mutationFn: ({ paymentId, reference, reason }: { paymentId: string; reference: string; reason: string }) =>
      adminApi.recordPayout(paymentId, { reference, reason }),
    onSuccess: (payment) => {
      onPaymentChanged(payment)
      toast.success("Payout recorded. The worker has been told.")
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) refresh(queryKeys.payments.all)
    },
  })
  const resolveReport = useMutation({
    mutationFn: ({ reportId, outcome, reason }: { reportId: string; outcome: ReportOutcome; reason: string }) =>
      adminApi.resolveReport(reportId, { outcome, reason }),
    meta: { toastError: false },
    onSuccess: (resolution) => {
      queryClient.setQueryData(queryKeys.admin.report(resolution.report.id), resolution.report)
      refresh()
      const others = resolution.reportsResolved - 1
      toast.success(
        others > 0
          ? `Resolved, with ${pluralize(others, "other report")} on the same target. The reporters have been told.`
          : "Resolved. The reporter has been told.",
      )
    },
  })

  return {
    suspendUser,
    restoreUser,
    takeDownTask,
    restoreTask,
    takeDownReview,
    restoreReview,
    cancelContract,
    refundPayment,
    recordRefund,
    recordPayout,
    resolveReport,
  }
}
