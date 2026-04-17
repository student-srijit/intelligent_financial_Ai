import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-04-10',
})

export interface CheckoutSessionConfig {
  userId: string
  amount: number // in paisa (100 paisa = 1 rupee)
  currency: 'inr'
  description: string
  successUrl: string
  cancelUrl: string
  customerEmail?: string
}

export async function createCheckoutSession(config: CheckoutSessionConfig): Promise<string> {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: config.currency,
            product_data: {
              name: config.description,
            },
            unit_amount: config.amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: config.successUrl,
      cancel_url: config.cancelUrl,
      customer_email: config.customerEmail,
      metadata: {
        userId: config.userId,
      },
    })

    return session.id
  } catch (error) {
    console.error('[Stripe] Session creation error:', error)
    throw new Error('Failed to create checkout session')
  }
}

export async function getCheckoutSessionStatus(sessionId: string): Promise<'open' | 'complete' | 'expired'> {
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    return session.payment_status === 'paid' ? 'complete' : session.status || 'open'
  } catch (error) {
    console.error('[Stripe] Session status error:', error)
    throw new Error('Failed to retrieve session status')
  }
}

export interface StripePaymentMethodConfig {
  type: 'card' | 'upi' // UPI might require custom integration
  userId: string
  description?: string
}

export async function createPaymentIntent(
  amount: number,
  currency: string = 'inr',
  userId: string,
  metadata?: Record<string, string>
): Promise<string> {
  try {
    const intent = await stripe.paymentIntents.create({
      amount,
      currency,
      metadata: {
        userId,
        ...metadata,
      },
    })

    return intent.client_secret || ''
  } catch (error) {
    console.error('[Stripe] Payment intent error:', error)
    throw new Error('Failed to create payment intent')
  }
}

export async function retrievePaymentIntent(clientSecret: string): Promise<{
  status: string
  amount: number
  currency: string
}> {
  try {
    // Extract payment intent ID from client secret
    const intentId = clientSecret.split('_secret_')[0]
    const intent = await stripe.paymentIntents.retrieve(intentId)

    return {
      status: intent.status,
      amount: intent.amount,
      currency: intent.currency,
    }
  } catch (error) {
    console.error('[Stripe] Intent retrieval error:', error)
    throw new Error('Failed to retrieve payment intent')
  }
}

export async function handleWebhook(
  body: string,
  signature: string
): Promise<{ success: boolean; event?: Stripe.Event }> {
  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    )

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        console.log('[Stripe] Payment succeeded:', event.data.object)
        break
      case 'payment_intent.payment_failed':
        console.log('[Stripe] Payment failed:', event.data.object)
        break
      case 'charge.dispute.created':
        console.log('[Stripe] Dispute created:', event.data.object)
        break
      default:
        console.log('[Stripe] Unhandled event:', event.type)
    }

    return { success: true, event }
  } catch (error) {
    console.error('[Stripe] Webhook error:', error)
    return { success: false }
  }
}

export async function getCustomer(customerId: string): Promise<Stripe.Customer | null> {
  try {
    return await stripe.customers.retrieve(customerId)
  } catch (error) {
    console.error('[Stripe] Customer retrieval error:', error)
    return null
  }
}
