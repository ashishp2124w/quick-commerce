import { describe, expect, it } from 'vitest'
import { razorpaySimulation } from './paymentGateway'

describe('razorpaySimulation', () => {
  it('returns a successful payment result', async () => {
    const result = await razorpaySimulation.pay({ amount: 499, method: 'upi', outcome: 'success' })
    expect(result.status).toBe('success')
    expect(result.paymentId).toMatch(/^pay_demo_/)
  })
  it('returns failure without creating a successful payment', async () => {
    const result = await razorpaySimulation.pay({ amount: 499, method: 'card', outcome: 'failure' })
    expect(result.status).toBe('failed')
  })
  it('returns cancellation distinctly', async () => {
    const result = await razorpaySimulation.pay({ amount: 499, method: 'wallet', outcome: 'cancel' })
    expect(result.status).toBe('cancelled')
  })
})
