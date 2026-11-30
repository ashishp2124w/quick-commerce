import type { PaymentMethod, PaymentOutcome, PaymentResult } from '../types/checkout'

/**
 * Payment adapter boundary.
 * Replace this simulator with HTTP calls to your Node API later:
 * POST /api/payments/create -> { orderId, amount, currency, keyId }
 * POST /api/payments/verify -> server verifies Razorpay signature.
 * Never put the Razorpay key secret in a browser bundle.
 */
export interface PaymentGateway {
  pay(input: { amount: number; method: PaymentMethod; outcome: PaymentOutcome }): Promise<PaymentResult>
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const razorpaySimulation: PaymentGateway = {
  async pay({ method, outcome }) {
    await wait(850)
    const paymentId = `pay_demo_${Date.now().toString(36)}`
    if (outcome === 'cancel') {
      return { paymentId, status: 'cancelled', message: 'Payment was cancelled. You have not been charged.' }
    }
    if (outcome === 'failure') {
      return { paymentId, status: 'failed', message: 'The bank declined this demo payment. Please try again.' }
    }
    return { paymentId, status: 'success', message: `Demo ${method} payment completed successfully.` }
  }
}

export const createDemoOrderId = () => `QB${Date.now().toString().slice(-8)}`
