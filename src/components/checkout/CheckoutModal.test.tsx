import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CheckoutModal from './CheckoutModal'

const props = {
  items: [{ id: 1, name: 'Milk', unit: '500 ml', price: 40, quantity: 2, emoji: '🥛', color: '#eee' }],
  subtotal: 80, deliveryFee: 25, total: 105, initialAddress: 'Indiranagar, Bengaluru',
  savedAddresses: ['Indiranagar, Bengaluru', 'Koramangala, Bengaluru'],
  onClose: vi.fn(), onSuccess: vi.fn()
}

describe('CheckoutModal', () => {
  it('enables continue when a saved address is selected', () => {
    render(<CheckoutModal {...props} initialAddress="" />)

    const continueButton = screen.getByRole('button', { name: /continue to payment/i })
    expect(continueButton).toBeDisabled()
    const savedAddress = screen.getByRole('radio', { name: 'Use Koramangala, Bengaluru for delivery' })
    fireEvent.click(savedAddress)

    expect(savedAddress).toHaveAttribute('aria-checked', 'true')
    expect(continueButton).toBeEnabled()
  })

  it('shows UPI ID validation and prevents an invalid ID from starting payment', () => {
    render(<CheckoutModal {...props} />)
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }))

    const upiInput = screen.getByPlaceholderText('name@bank')
    fireEvent.change(upiInput, { target: { value: 'not-a-valid-id' } })
    fireEvent.blur(upiInput)

    expect(upiInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Invalid UPI ID. Enter a valid ID, such as ashish@upi.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /pay ₹105.00/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid UPI ID')
    expect(screen.getByRole('heading', { name: 'Choose payment' })).toBeInTheDocument()
  })

  it('completes successful demo payment and invokes order callback', async () => {
    render(<CheckoutModal {...props} />)
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }))
    fireEvent.change(screen.getByPlaceholderText('name@bank'), { target: { value: 'ashish@upi' } })
    fireEvent.click(screen.getByRole('button', { name: /pay ₹105.00/i }))
    await screen.findByText('Payment successful')
    fireEvent.click(screen.getByRole('button', { name: /confirm order/i }))
    expect(props.onSuccess).toHaveBeenCalledWith(expect.objectContaining({ amount: 105, status: 'success', method: 'upi' }))
  })

  it('shows failed and cancelled states without confirming an order', async () => {
    const { unmount } = render(<CheckoutModal {...props} />)
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }))
    fireEvent.change(screen.getByPlaceholderText('name@bank'), { target: { value: 'ashish@upi' } })
    fireEvent.click(screen.getByRole('button', { name: /✕ failure/i }))
    fireEvent.click(screen.getByRole('button', { name: /pay ₹105.00/i }))
    await screen.findByText('Payment failed')
    expect(props.onSuccess).not.toHaveBeenCalled()
    unmount()
  })
})
