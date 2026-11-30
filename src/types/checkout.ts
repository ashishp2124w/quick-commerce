export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod'
export type PaymentOutcome = 'success' | 'failure' | 'cancel'
export type PaymentStatus = 'created' | 'processing' | 'success' | 'failed' | 'cancelled'

export interface CheckoutItem {
  id: number
  name: string
  unit: string
  price: number
  quantity: number
  emoji: string
  color: string
}

export interface DeliveryDetails {
  fullName: string
  phone: string
  address: string
  landmark: string
  instructions: string
}

export interface CheckoutOrder {
  orderId: string
  paymentId: string
  method: PaymentMethod
  methodLabel: string
  amount: number
  status: 'success'
  createdAt: string
}

export interface PaymentResult {
  paymentId: string
  status: PaymentStatus
  message: string
}
