
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignInModal from './SignInModal'

// Mock the phone input UI so we can test the modal's
// validation and state handling independently.
vi.mock('react-phone-number-input', () => ({
  default: ({
    value,
    onChange,
    ...props
  }: {
    value?: string
    onChange: (value: string) => void
    [key: string]: unknown
  }) => (
    <input
      {...props}
      id="account-phone"
      aria-label="Mobile number"
      type="tel"
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}))

describe('SignInModal', () => {
  const onClose = vi.fn()
  const onVerified = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    cleanup()
  })

  const renderModal = () => {
    return render(
      <SignInModal
        onClose={onClose}
        onVerified={onVerified}
      />
    )
  }

  // ----------------------------------
  // 1. Initial rendering
  // ----------------------------------

  it('renders the sign-in modal', () => {
    renderModal()

    expect(
      screen.getByRole('heading', {
        name: /sign in to your account/i,
      })
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/mobile number/i)
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: /continue/i,
      })
    ).toBeInTheDocument()
  })

  it('disables Continue when phone number is empty', () => {
    renderModal()

    expect(
      screen.getByRole('button', {
        name: /continue/i,
      })
    ).toBeDisabled()
  })

  // ----------------------------------
  // 2. Phone number validation
  // ----------------------------------

  it('accepts a valid Indian phone number', async () => {
    const user = userEvent.setup()

    renderModal()

    const phoneInput = screen.getByLabelText(
      /mobile number/i
    )

    await user.type(phoneInput, '+919876543210')

    expect(phoneInput).toHaveValue('+919876543210')

    expect(
      screen.getByRole('button', {
        name: /continue/i,
      })
    ).toBeEnabled()
  })

  it('displays an error for an invalid phone number', async () => {
    const user = userEvent.setup()

    renderModal()

    const phoneInput = screen.getByLabelText(
      /mobile number/i
    )

    await user.type(phoneInput, '+911234')

    await user.click(
      screen.getByRole('button', {
        name: /continue/i,
      })
    )

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent(
      /please enter a valid phone number/i
    )

    expect(
      screen.queryByRole('heading', {
        name: /verify your phone number/i,
      })
    ).not.toBeInTheDocument()
  })

  it('clears the phone error when the user changes the number', async () => {
    const user = userEvent.setup()

    renderModal()

    const phoneInput = screen.getByLabelText(
      /mobile number/i
    )

    await user.type(phoneInput, '+911234')

    await user.click(
      screen.getByRole('button', {
        name: /continue/i,
      })
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.clear(phoneInput)
    await user.type(phoneInput, '+919876543210')

    expect(
      screen.queryByRole('alert')
    ).not.toBeInTheDocument()
  })

  it('moves to OTP screen with a valid phone number', async () => {
    const user = userEvent.setup()

    renderModal()

    await user.type(
      screen.getByLabelText(/mobile number/i),
      '+919876543210'
    )

    await user.click(
      screen.getByRole('button', {
        name: /continue/i,
      })
    )

    expect(
      screen.getByRole('heading', {
        name: /verify your phone number/i,
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText(/\+919876543210/)
    ).toBeInTheDocument()
  })

  // ----------------------------------
  // 3. OTP screen
  // ----------------------------------

  const goToOtpScreen = async () => {
    const user = userEvent.setup()

    renderModal()

    await user.type(
      screen.getByLabelText(/mobile number/i),
      '+919876543210'
    )

    await user.click(
      screen.getByRole('button', {
        name: /continue/i,
      })
    )

    return user
  }

  it('displays the demo OTP', async () => {
    await goToOtpScreen()

    expect(screen.getByText('123456')).toBeInTheDocument()

    expect(
      screen.getByText(/no sms is sent/i)
    ).toBeInTheDocument()
  })

  it('disables Verify OTP when fewer than six digits are entered', async () => {
    const user = await goToOtpScreen()

    const otpInput = screen.getByLabelText(
      /one-time passcode/i
    )

    await user.type(otpInput, '12345')

    expect(
      screen.getByRole('button', {
        name: /verify otp/i,
      })
    ).toBeDisabled()
  })

  it('accepts only numeric OTP characters', async () => {
    const user = await goToOtpScreen()

    const otpInput = screen.getByLabelText(
      /one-time passcode/i
    )

    await user.type(otpInput, '12ab34')

    expect(otpInput).toHaveValue('1234')
  })

  it('does not allow more than six OTP digits', async () => {
    const user = await goToOtpScreen()

    const otpInput = screen.getByLabelText(
      /one-time passcode/i
    )

    await user.type(otpInput, '123456789')

    expect(otpInput).toHaveValue('123456')
  })

  it('displays an error for incorrect OTP', async () => {
    const user = await goToOtpScreen()

    const otpInput = screen.getByLabelText(
      /one-time passcode/i
    )

    await user.type(otpInput, '654321')

    await user.click(
      screen.getByRole('button', {
        name: /verify otp/i,
      })
    )

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent(/code is incorrect/i)

    expect(onVerified).not.toHaveBeenCalled()
  })

  it('clears OTP error when the user changes the OTP', async () => {
    const user = await goToOtpScreen()

    const otpInput = screen.getByLabelText(
      /one-time passcode/i
    )

    await user.type(otpInput, '654321')

    await user.click(
      screen.getByRole('button', {
        name: /verify otp/i,
      })
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.clear(otpInput)
    await user.type(otpInput, '123456')

    expect(
      screen.queryByRole('alert')
    ).not.toBeInTheDocument()
  })

  it('calls onVerified when the correct OTP is entered', async () => {
    const user = await goToOtpScreen()

    const otpInput = screen.getByLabelText(
      /one-time passcode/i
    )

    await user.type(otpInput, '123456')

    await user.click(
      screen.getByRole('button', {
        name: /verify otp/i,
      })
    )

    expect(onVerified).toHaveBeenCalledTimes(1)
  })

  // ----------------------------------
  // 4. Change phone number
  // ----------------------------------

  it('returns to phone screen when Change phone number is clicked', async () => {
    const user = await goToOtpScreen()

    await user.click(
      screen.getByRole('button', {
        name: /change phone number/i,
      })
    )

    expect(
      screen.getByRole('heading', {
        name: /sign in to your account/i,
      })
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/mobile number/i)
    ).toHaveValue('')

    expect(
      screen.queryByLabelText(/one-time passcode/i)
    ).not.toBeInTheDocument()
  })

  // ----------------------------------
  // 5. Modal close interactions
  // ----------------------------------

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup()

    renderModal()

    await user.click(
      screen.getByRole('button', {
        name: /close account popup/i,
      })
    )

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when clicking outside the modal', () => {
    const { container } = renderModal()

    const overlay = container.querySelector('.overlay')

    expect(overlay).not.toBeNull()

    fireEvent.mouseDown(overlay!)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not close when clicking inside the modal', () => {
    renderModal()

    fireEvent.mouseDown(
      screen.getByRole('dialog')
    )

    expect(onClose).not.toHaveBeenCalled()
  })

  // ----------------------------------
  // 6. Accessibility
  // ----------------------------------

  it('has dialog accessibility attributes', () => {
    renderModal()

    const dialog = screen.getByRole('dialog')

    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute(
      'aria-labelledby',
      'account-title'
    )
  })

  it('updates the accessible heading when moving to OTP screen', async () => {
    const user = userEvent.setup()

    renderModal()

    await user.type(
      screen.getByLabelText(/mobile number/i),
      '+919876543210'
    )

    await user.click(
      screen.getByRole('button', {
        name: /continue/i,
      })
    )

    expect(screen.getByRole('dialog')).toHaveAttribute(
      'aria-labelledby',
      'otp-title'
    )
  })
})
