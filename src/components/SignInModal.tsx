
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import PhoneInput from 'react-phone-number-input'
import 'react-phone-number-input/style.css'

import { isValidPhoneNumber } from 'libphonenumber-js'

const DEMO_OTP = '123456'

interface SignInModalProps {
  onClose: () => void
  onVerified: (phoneNumber: string) => void
}

export default function SignInModal({
  onClose,
  onVerified,
}: SignInModalProps) {
  const [phoneNumber, setPhoneNumber] = useState<string | undefined>('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [otpError, setOtpError] = useState('')
  const [phoneError, setPhoneError] = useState('')

  const continueWithPhone = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!phoneNumber || !isValidPhoneNumber(phoneNumber)) {
      setPhoneError('Please enter a valid phone number.')
      return
    }

    setPhoneError('')
    setStep('otp')
  }

  const verifyOtp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!phoneNumber) {
      setOtpError('Enter your phone number again.')
      return
    }

    if (otp !== DEMO_OTP) {
      setOtpError('That code is incorrect. Use the demo OTP shown above.')
      return
    }

    onVerified(phoneNumber)
  }

  return (
    <div
      className="overlay"
      onMouseDown={(event) =>
        event.target === event.currentTarget && onClose()
      }
    >
      <div
        className="modal account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={
          step === 'phone' ? 'account-title' : 'otp-title'
        }
      >
        <button
          className="modal-close icon-button"
          onClick={onClose}
          aria-label="Close account popup"
          type="button"
        >
          <X />
        </button>

        <div className="account-icon">👋</div>

        <div className="eyebrow dark-eyebrow">
          WELCOME TO QUICKBASKET
        </div>

        {step === 'phone' ? (
          <>
            <h2 id="account-title">
              Sign in to
              <br />
              <em>your account</em>
            </h2>

            <form onSubmit={continueWithPhone}>
              <label className="field-label" htmlFor="account-phone">
                Mobile number
              </label>

              <div className="phone-input-wrapper">
                <PhoneInput
                  international
                  defaultCountry="IN"
                  countryCallingCodeEditable={false}
                  id="account-phone"
                  aria-label="Mobile number"
                  value={phoneNumber}
                  onChange={(value) => {
                    setPhoneNumber(value)
                    setPhoneError('')
                  }}
                  placeholder="Enter mobile number"
                  className="quickbasket-phone-input"
                />
              </div>

              {phoneError && (
                <p className="phone-error" role="alert">
                  {phoneError}
                </p>
              )}

              <button
                className="checkout-btn account-continue"
                type="submit"
                disabled={!phoneNumber}
              >
                Continue
                <ArrowRight size={17} />
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 id="otp-title">
              Verify your
              <br />
              <em>phone number</em>
            </h2>

            <p className="otp-destination">
              Enter the 6-digit code for{' '}
              {phoneNumber
                ? `${phoneNumber.slice(0, -4)}••••`
                : ''}
            </p>

            <div className="otp-demo-code">
              Demo OTP: <b>{DEMO_OTP}</b>
              <span>(no SMS is sent)</span>
            </div>

            <form onSubmit={verifyOtp}>
              <label
                className="field-label"
                htmlFor="account-otp"
              >
                One-time passcode
              </label>

              <input
                id="account-otp"
                className="field otp-field"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) => {
                  setOtp(
                    event.target.value
                      .replace(/\D/g, '')
                      .slice(0, 6)
                  )
                  setOtpError('')
                }}
                placeholder="Enter 6-digit OTP"
              />

              {otpError && (
                <p className="otp-error" role="alert">
                  {otpError}
                </p>
              )}

              <button
                className="checkout-btn account-continue"
                type="submit"
                disabled={otp.length !== 6}
              >
                Verify OTP
                <ArrowRight size={17} />
              </button>
            </form>

            <button
              className="otp-back"
              type="button"
              onClick={() => {
                setStep('phone')
                setOtp('')
                setOtpError('')
              }}
            >
              <ArrowLeft size={14} />
              Change phone number
            </button>
          </>
        )}

        <small className="demo-disclaimer">
          Demo sign-in only. No credentials are sent or stored.
        </small>
      </div>
    </div>
  )
}
