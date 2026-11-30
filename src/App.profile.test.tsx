import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./components/SignInModal', () => ({
  default: ({ onVerified }: { onVerified: (phoneNumber: string) => void }) =>
    <button onClick={() => onVerified('+919876543210')}>Verify demo account</button>,
}))

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('App profile navigation', () => {
  it('opens the signed-in profile with account details and logs out', async () => {
    const user = userEvent.setup()
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success: PositionCallback) => success({
          coords: {
            latitude: 12.9716,
            longitude: 77.5946,
            accuracy: 10,
            altitude: null,
            altitudeAccuracy: null,
            heading: null,
            speed: null,
            toJSON: () => ({}),
          },
          timestamp: Date.now(),
          toJSON: () => ({}),
        })),
      },
    })
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    await user.click(screen.getByRole('button', { name: 'Verify demo account' }))
    const storedProfile = JSON.parse(localStorage.getItem('quick-commerce-profile') ?? '{}')
    expect(storedProfile.phoneNumber).toBe('+919876543210')
    expect(storedProfile.isSignedIn).toBe(true)
    expect(storedProfile.savedAddresses).toContain('Indiranagar, Bengaluru')
    await user.click(screen.getByRole('button', { name: /Profile/ }))

    expect(screen.getByRole('heading', { name: /My profile/ })).toBeInTheDocument()
    expect(screen.getByText('+919876543210')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Profile details' })).toBeInTheDocument()
    expect(screen.getByLabelText('Mobile number')).toBeDisabled()
    await user.type(screen.getByLabelText('Name'), 'Ashish Kumar')
    await user.type(screen.getByLabelText('Email ID'), 'ashish@example.com')
    const updatedDetails = JSON.parse(localStorage.getItem('quick-commerce-profile') ?? '{}')
    expect(updatedDetails.name).toBe('Ashish Kumar')
    expect(updatedDetails.email).toBe('ashish@example.com')

    await user.click(screen.getByRole('tab', { name: /Order details/ }))
    expect(screen.getByRole('heading', { name: 'Order details' })).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Customer support/ }))
    expect(screen.getByRole('heading', { name: 'Customer support' })).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Saved addresses/ }))
    expect(screen.getByRole('heading', { name: 'Saved addresses' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit Indiranagar, Bengaluru' }))
    await user.click(screen.getByRole('button', { name: /Use my current location/ }))
    await user.type(screen.getByPlaceholderText('Search for area or address'), 'Koramangala')
    await user.click(screen.getByRole('button', { name: /Koramangala, Bengaluru/ }))
    await user.click(screen.getByRole('button', { name: /Deliver here/ }))
    const updatedProfile = JSON.parse(localStorage.getItem('quick-commerce-profile') ?? '{}')
    expect(updatedProfile.deliveryLocation).toBe('Koramangala, Bengaluru')
    expect(updatedProfile.savedAddresses).toContain('Koramangala, Bengaluru')

    await user.click(screen.getByRole('button', { name: /Log out/ }))
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /My profile/ })).not.toBeInTheDocument()
  })

  it('restores persisted profile details and order history after reload', async () => {
    localStorage.setItem('quick-commerce-profile', JSON.stringify({
      isSignedIn: true,
      name: 'Ashish Kumar',
      phoneNumber: '+919876543210',
      email: 'ashish@example.com',
      orders: [{
        orderId: 'QB1234',
        paymentId: 'demo-payment',
        method: 'upi',
        methodLabel: 'UPI',
        amount: 105,
        status: 'success',
        createdAt: '2026-11-30T09:00:00.000Z',
      }],
      savedAddresses: ['Koramangala, Bengaluru', 'Indiranagar, Bengaluru'],
      deliveryLocation: 'Koramangala, Bengaluru',
    }))
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('button', { name: /Profile/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Koramangala, Bengaluru/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Profile/ }))

    expect(screen.getByText('+919876543210')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('Ashish Kumar')
    expect(screen.getByLabelText('Email ID')).toHaveValue('ashish@example.com')
    await user.click(screen.getByRole('tab', { name: /Order details/ }))
    expect(screen.getByText('Order #QB1234')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Saved addresses/ }))
    expect(screen.getAllByText('Koramangala, Bengaluru')).toHaveLength(2)
    expect(screen.getByText('Indiranagar, Bengaluru')).toBeInTheDocument()
  })

  it('removes saved profile data and signs out after account deletion is confirmed', async () => {
    localStorage.setItem('quick-commerce-profile', JSON.stringify({
      isSignedIn: true,
      name: 'Ashish Kumar',
      phoneNumber: '+919876543210',
      email: 'ashish@example.com',
      orders: [],
      savedAddresses: ['Koramangala, Bengaluru'],
      deliveryLocation: 'Koramangala, Bengaluru',
    }))
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Profile/ }))
    await user.click(screen.getByRole('button', { name: /^Delete account$/ }))
    await user.click(screen.getByRole('button', { name: /Delete account permanently/ }))

    expect(localStorage.getItem('quick-commerce-profile')).toBeNull()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /My profile/ })).not.toBeInTheDocument()
  })

  it('saves a successful order to the profile in local storage', async () => {
    localStorage.setItem('quick-commerce-cart', '{"1":1}')
    const user = userEvent.setup()
    const app = render(<App />)

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    await user.click(screen.getByRole('button', { name: 'Verify demo account' }))
    await user.click(screen.getByRole('button', { name: /My cart/ }))
    await user.click(screen.getByRole('button', { name: /Proceed to checkout/ }))
    await user.click(screen.getByRole('button', { name: /Continue to payment/ }))
    await user.type(screen.getByPlaceholderText('name@bank'), 'ashish@upi')
    await user.click(screen.getByRole('button', { name: /Pay ₹67.00/ }))
    await screen.findByText('Payment successful')
    await user.click(screen.getByRole('button', { name: /Confirm order/ }))

    const storedProfile = JSON.parse(localStorage.getItem('quick-commerce-profile') ?? '{}')
    expect(storedProfile.orders).toHaveLength(1)
    expect(storedProfile.orders[0]).toEqual(expect.objectContaining({
      paymentId: expect.any(String),
      amount: 67,
      status: 'success',
    }))

    app.unmount()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Profile/ }))
    await user.click(screen.getByRole('tab', { name: /Order details/ }))
    expect(screen.getByText(`Order #${storedProfile.orders[0].orderId}`)).toBeInTheDocument()
  }, 10000)
})
