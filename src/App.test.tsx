import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('App', () => {
  it('changes the delivery location without using a browser alert', async () => {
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

    await user.click(screen.getByRole('button', { name: /Indiranagar, Bengaluru/ }))
    await user.click(screen.getByRole('button', { name: /Use my current location/ }))
    const searchInput = screen.getByPlaceholderText('Search for area or address')
    await user.type(searchInput, 'Koramangala')
    await user.click(screen.getByRole('button', { name: /Koramangala, Bengaluru/ }))
    await user.click(screen.getByRole('button', { name: /Deliver here/ }))

    expect(screen.queryByRole('dialog', { name: /Where should we/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Koramangala, Bengaluru/ })).toBeInTheDocument()
  })

  it('restores cart items after a page reload', async () => {
    const user = userEvent.setup()
    const firstRender = render(<App />)
    const bananaCard = screen.getByText('Farm fresh bananas').closest('article')

    await user.click(within(bananaCard as HTMLElement).getByRole('button', { name: 'ADD' }))
    expect(localStorage.getItem('quick-commerce-cart')).toContain('"1":1')

    firstRender.unmount()
    render(<App />)

    const summary = screen.getByRole('complementary', { name: 'Cart summary' })
    expect(within(summary).getByText('Farm fresh bananas')).toBeInTheDocument()
    expect(within(summary).getByText(/each/)).toHaveTextContent('6 pcs · ₹42 each')
  })

  it('validates a phone number and verifies the demo OTP', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('dialog', { name: /Sign in to/ })).toBeInTheDocument()
    const phoneInput = screen.getByLabelText('Mobile number')
    expect(screen.getByRole('button', { name: 'Country code: India' })).toBeInTheDocument()
    const continueButton = screen.getByRole('button', { name: /Continue/ })
    expect(continueButton).toBeDisabled()

    await user.type(phoneInput, '123abc456789')
    expect(phoneInput).toHaveValue('123456789')
    expect(continueButton).toBeDisabled()

    await user.type(phoneInput, '0')
    expect(phoneInput).toHaveValue('1234567890')
    expect(continueButton).toBeEnabled()
    await user.type(phoneInput, '1')
    expect(phoneInput).toHaveValue('1234567890')

    await user.click(continueButton)
    expect(screen.getByRole('dialog', { name: /Verify your/ })).toBeInTheDocument()
    expect(screen.getByText(/Demo OTP:/)).toHaveTextContent('123456')
    const otpInput = screen.getByLabelText('One-time passcode')
    const verifyButton = screen.getByRole('button', { name: 'Verify OTP' })
    expect(verifyButton).toBeDisabled()

    await user.type(otpInput, '12345a')
    expect(otpInput).toHaveValue('12345')
    expect(verifyButton).toBeDisabled()
    await user.type(otpInput, '0')
    expect(verifyButton).toBeEnabled()
    await user.click(verifyButton)
    expect(screen.getByRole('alert')).toHaveTextContent('incorrect')

    await user.clear(otpInput)
    await user.type(otpInput, '123456')
    await user.click(verifyButton)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Profile/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Profile/ }))
    expect(screen.getByRole('heading', { name: /My profile/ })).toBeInTheDocument()
    expect(screen.getByText('+911234567890')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Order details' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Saved addresses' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Customer support' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Log out' }))
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('renders the storefront and filters products by search', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText('What are you')).toBeInTheDocument()
    expect(screen.getByText('Farm fresh bananas')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '🥛 Dairy' }))
    expect(screen.queryByText('Farm fresh bananas')).not.toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('Search for milk, bread, fruits...'), 'milk')

    expect(screen.getByText('Amul Taaza milk')).toBeInTheDocument()
    expect(screen.queryByText('Farm fresh bananas')).not.toBeInTheDocument()
  })

  it('filters products by category', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '🥛 Dairy' }))

    expect(screen.getByText('Amul Taaza milk')).toBeInTheDocument()
    expect(screen.getByText('Farm eggs')).toBeInTheDocument()
    expect(screen.queryByText('Farm fresh bananas')).not.toBeInTheDocument()
  })

  it('adds items, updates quantity, and calculates delivery', async () => {
    const user = userEvent.setup()
    render(<App />)

    const bananaCard = screen.getByText('Farm fresh bananas').closest('article')
    expect(bananaCard).not.toBeNull()

    await user.click(within(bananaCard as HTMLElement).getByRole('button', { name: 'ADD' }))

    const summary = screen.getByRole('complementary', { name: 'Cart summary' })
    expect(within(summary).getByText('Farm fresh bananas')).toBeInTheDocument()
    expect(within(summary).queryByText('Farm eggs')).not.toBeInTheDocument()
    const summaryItem = within(summary).getByText('Farm fresh bananas').closest('.cart-summary-item') as HTMLElement
    const summaryFooter = summary.querySelector('.cart-summary-footer') as HTMLElement
    expect(within(summaryItem).getByText('₹42')).toBeInTheDocument()
    expect(within(summaryFooter).getByText('₹42')).toBeInTheDocument()
    expect(within(summaryFooter).getByText('₹67')).toBeInTheDocument()

    await user.click(within(summary).getByRole('button', { name: 'Increase Farm fresh bananas quantity' }))

    expect(within(summaryItem).getByText('₹84')).toBeInTheDocument()
    expect(within(summaryFooter).getByText('₹109')).toBeInTheDocument()

    const milkCard = screen.getByText('Amul Taaza milk').closest('article')
    await user.click(within(milkCard as HTMLElement).getByRole('button', { name: 'ADD' }))
    expect(within(summary).getByText('Amul Taaza milk')).toBeInTheDocument()
    expect(within(summaryFooter).getByText('₹138')).toBeInTheDocument()

    await user.click(within(summary).getByRole('button', { name: 'Remove Farm fresh bananas from cart' }))
    expect(within(summary).queryByText('Farm fresh bananas')).not.toBeInTheDocument()
    expect(within(summary).getByText('Amul Taaza milk')).toBeInTheDocument()

    await user.click(within(summary).getByRole('button', { name: 'Remove Amul Taaza milk from cart' }))
    expect(screen.queryByRole('complementary', { name: 'Cart summary' })).not.toBeInTheDocument()
  })

  it('completes the demo checkout and clears the cart', async () => {
    const user = userEvent.setup()
    render(<App />)

    const bananaCard = screen.getByText('Farm fresh bananas').closest('article')
    await user.click(within(bananaCard as HTMLElement).getByRole('button', { name: 'ADD' }))
    await user.click(screen.getByRole('button', { name: 'View cart' }))
    await user.click(screen.getByRole('button', { name: /Proceed to checkout/ }))
    await user.click(screen.getByRole('button', { name: /Place demo order/ }))

    expect(screen.getByText('ORDER CONFIRMED')).toBeInTheDocument()
    expect(screen.getByText('#QB2048')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Continue shopping' }))
    await user.click(screen.getByRole('button', { name: /My cart/ }))
    expect(screen.getByText('Your basket is taking a nap')).toBeInTheDocument()
  })
})
