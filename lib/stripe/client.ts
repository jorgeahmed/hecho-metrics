// ============================================================
// HECHO METRICS — Stripe Integration
// ============================================================

import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
})

export async function createPaymentLink(params: {
  clientName: string
  clientEmail: string
  services: Array<{ name: string; price_usd: number; quantity: number }>
  dealId: string
  successUrl: string
}): Promise<string> {
  const lineItems = await Promise.all(
    params.services.map(async (service) => {
      const product = await stripe.products.create({
        name: service.name,
        metadata: { deal_id: params.dealId },
      })
      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: Math.round(service.price_usd * 100),
        currency: 'usd',
      })
      return { price: price.id, quantity: service.quantity }
    })
  )

  const paymentLink = await stripe.paymentLinks.create({
    line_items: lineItems,
    after_completion: {
      type: 'redirect',
      redirect: { url: params.successUrl },
    },
    metadata: {
      deal_id: params.dealId,
      client_name: params.clientName,
      client_email: params.clientEmail,
    },
  })

  return paymentLink.url
}

export async function createMonthlySubscription(params: {
  customerId: string
  priceMonthlyUsd: number
  productName: string
  dealId: string
}): Promise<string> {
  const product = await stripe.products.create({ name: params.productName })
  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: Math.round(params.priceMonthlyUsd * 100),
    currency: 'usd',
    recurring: { interval: 'month' },
  })

  const session = await stripe.checkout.sessions.create({
    customer: params.customerId,
    mode: 'subscription',
    line_items: [{ price: price.id, quantity: 1 }],
    metadata: { deal_id: params.dealId },
    success_url: `${process.env.NEXT_PUBLIC_URL}/gracias?session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_URL}/cancelado`,
  })

  return session.url!
}

export async function createOrGetCustomer(params: {
  email: string
  name: string
}): Promise<string> {
  const existing = await stripe.customers.list({ email: params.email, limit: 1 })
  if (existing.data.length > 0) return existing.data[0].id

  const customer = await stripe.customers.create({
    email: params.email,
    name: params.name,
  })
  return customer.id
}
