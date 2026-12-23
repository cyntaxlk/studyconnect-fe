import type { CheckoutForm } from "@/lib/api/types"

/**
 * Sends the browser to PayHere's checkout with a real form post: the requester has to land on PayHere's page, so
 * `fetch` will not do. Every field goes exactly as the API gave it; PayHere refuses a changed amount, currency or order.
 */
export function postToPayHere({ url, fields }: CheckoutForm) {
  const form = document.createElement("form")
  form.method = "POST"
  form.action = url
  form.hidden = true
  for (const { name, value } of fields) {
    const input = document.createElement("input")
    input.type = "hidden"
    input.name = name
    input.value = value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
}
