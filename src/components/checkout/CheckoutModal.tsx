import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, LockKeyhole, ShieldCheck, Smartphone, X } from 'lucide-react'
import '../../checkout.css'
import SavedAddresses from '../SavedAddresses'
import type { CheckoutItem, CheckoutOrder, PaymentMethod, PaymentOutcome } from '../../types/checkout'
import { createDemoOrderId, razorpaySimulation } from '../../services/paymentGateway'

type Props = {
  items: CheckoutItem[]
  subtotal: number
  deliveryFee: number
  total: number
  initialAddress: string
  savedAddresses: string[]
  onClose: () => void
  onSuccess: (order: CheckoutOrder) => void
}

const methodLabels: Record<PaymentMethod, string> = {
  upi: 'UPI', card: 'Credit / Debit card', netbanking: 'Net banking', wallet: 'Wallet', cod: 'Cash on delivery'
}

export default function CheckoutModal({ items, subtotal, deliveryFee, total, initialAddress, savedAddresses, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<'delivery' | 'payment' | 'processing' | 'result'>('delivery')
  const [selectedAddress, setSelectedAddress] = useState(initialAddress)
  const [method, setMethod] = useState<PaymentMethod>('upi')
  const [upiId, setUpiId] = useState('')
  const [upiError, setUpiError] = useState('');
  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [outcome, setOutcome] = useState<PaymentOutcome>('success')
  const [result, setResult] = useState<{ status: string; message: string; paymentId: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const canContinue = savedAddresses.includes(selectedAddress)
  const canPayCard = method !== 'card' || (cardName.trim().length > 1 && cardNumber.replace(/\D/g, '').length >= 12 && /^\d{2}\/\d{2}$/.test(expiry))
  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])

  function validateUpiId(upiId: string): string {
    const value = upiId.trim()

    if (!value) {
      return 'UPI ID is required.'
    }

    // Reject email addresses explicitly
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Email addresses are not accepted. Enter a valid UPI ID.'
    }

    // UPI ID format validation
    const upiRegex = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,98}@[a-zA-Z][a-zA-Z0-9]{1,48}$/

    if (!upiRegex.test(value)) {
      return 'Invalid UPI ID. Enter a valid ID, such as ashish@upi.'
    }

    return ''
  }

  function handleUpiChange(event: ChangeEvent<HTMLInputElement>) {
    setUpiId(event.target.value)
    setUpiError('')
  }

  function handleUpiBlur() {
    setUpiError(validateUpiId(upiId))
  }

  function handlePayment(): boolean {
    const validationError = validateUpiId(upiId)

    if (validationError) {
      setUpiError(validationError)
      return false
    }

    setUpiError('')
    return true
  }

  async function startPayment() {
    setError('')
    if (method === 'upi' && !handlePayment()) return
    if (method === 'card' && !canPayCard) {
      setError('Enter demo cardholder, card number and expiry details.')
      return
    }
    setBusy(true)
    setStep('processing')
    const payment = await razorpaySimulation.pay({ amount: total, method, outcome })
    setResult({ status: payment.status, message: payment.message, paymentId: payment.paymentId })
    setBusy(false)
    setStep('result')
    if (payment.status === 'success') {
      // Give the result panel a moment to render; user confirms from the result action.
    }
  }

  function finishSuccess() {
    if (!result || result.status !== 'success') return
    onSuccess({
      orderId: createDemoOrderId(),
      paymentId: result.paymentId,
      method,
      methodLabel: methodLabels[method],
      amount: total,
      status: 'success',
      createdAt: new Date().toISOString()
    })
  }

  function retry() {
    setResult(null)
    setStep('payment')
  }

  return <div className="overlay checkout-overlay" role="presentation" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}>
    <section className="qb-checkout" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <header className="qb-checkout-header">
        <div><span className="qb-checkout-kicker">QUICKBASKET CHECKOUT</span><h2 id="checkout-title">{step === 'delivery' ? 'Delivery details' : step === 'payment' ? 'Choose payment' : step === 'processing' ? 'Processing payment' : 'Payment result'}</h2></div>
        <button className="icon-button" onClick={onClose} aria-label="Close checkout" disabled={busy}><X /></button>
      </header>
      <div className="qb-checkout-progress"><span className={step !== 'delivery' ? 'complete' : 'current'}>1 <b>Delivery</b></span><i /><span className={['payment', 'processing', 'result'].includes(step) ? 'current' : ''}>2 <b>Payment</b></span><i /><span className={step === 'result' ? 'current' : ''}>3 <b>Done</b></span></div>

      {step === 'delivery' && <div className="qb-checkout-body">
        {savedAddresses.length > 0 && <div className="qb-saved-address-section">
          <div className="qb-saved-address-heading"><h3>Saved addresses</h3><span>Select one or enter another address below.</span></div>
          <SavedAddresses
            addresses={savedAddresses}
            selectedAddress={selectedAddress}
            onSelect={setSelectedAddress}
            className="qb-saved-addresses"
          />
        </div>}
        <div className="qb-secure-note"><ShieldCheck size={17} /> Your selected saved address will be used for this demo order.</div>
        <button className="checkout-btn" disabled={!canContinue} onClick={() => setStep('payment')}>Continue to payment <ArrowRight size={17} /></button>
        {!canContinue && <small className="qb-validation-hint">Select a saved address to continue.</small>}
      </div>}

      {step === 'payment' && <div className="qb-checkout-body qb-payment-layout">
        <div className="qb-methods" role="radiogroup" aria-label="Payment method">
          {(['upi', 'card', 'netbanking', 'wallet', 'cod'] as PaymentMethod[]).map(value => <button type="button" key={value} className={`qb-method ${method === value ? 'selected' : ''}`} onClick={() => { setMethod(value); setError(''); setUpiError('') }} role="radio" aria-checked={method === value}>
            <span className="qb-method-icon">{value === 'upi' ? <Smartphone /> : value === 'card' ? <CreditCard /> : value === 'cod' ? '₹' : '▣'}</span><span><b>{methodLabels[value]}</b><small>{value === 'upi' ? 'GPay, PhonePe, Paytm' : value === 'card' ? 'Visa, Mastercard, RuPay' : value === 'netbanking' ? 'All major banks' : value === 'wallet' ? 'Popular wallets' : 'Pay when delivered'}</small></span>{method === value && <CheckCircle2 size={18} />}
          </button>)}
        </div>
        {method === 'upi' && <label className={`qb-payment-field${upiError ? ' invalid' : ''}`}>UPI ID
          <input
            type="text"
            placeholder="name@bank"
            value={upiId}
            onChange={handleUpiChange}
            onBlur={handleUpiBlur}
            aria-invalid={Boolean(upiError)}
            aria-describedby="upi-id-hint"
          />
          <small id="upi-id-hint" className={upiError ? 'qb-field-error' : 'qb-field-note'} role={upiError ? 'alert' : undefined}>
            {upiError || 'Enter your UPI ID in name@bank format.'}
          </small>
        </label>}
        {method === 'card' && <div className="qb-form-grid card-fields">
          <label className="wide">Cardholder name<input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="Name on card" /></label>
          <label className="wide">Card number<input value={cardNumber} onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 19))} placeholder="Demo card number" inputMode="numeric" /></label>
          <label>Expiry<input value={expiry} onChange={e => setExpiry(e.target.value.slice(0, 5))} placeholder="MM/YY" /></label>
          <p className="qb-demo-card-note">Use any 12–19 digit demo number. No CVV is requested or stored.</p>
        </div>}
        {method === 'netbanking' && <label className="qb-payment-field">Select bank<select defaultValue="HDFC Bank"><option>HDFC Bank</option><option>ICICI Bank</option><option>State Bank of India</option><option>Axis Bank</option></select></label>}
        {method === 'wallet' && <label className="qb-payment-field">Select wallet<select defaultValue="Paytm"><option>Paytm</option><option>Amazon Pay</option><option>Mobikwik</option></select></label>}
        {method === 'cod' && <div className="qb-cod-note">Pay ₹{total.toFixed(2)} in cash when your order arrives. This is a simulated COD order.</div>}
        <div className="qb-simulation-panel">
          <b>Demo payment outcome</b><small>Choose what the simulated Razorpay checkout should return.</small>
          <div className="qb-outcome-options">
            {(['success', 'failure', 'cancel'] as PaymentOutcome[]).map(value => <button key={value} type="button" className={outcome === value ? 'active' : ''} onClick={() => setOutcome(value)}>{value === 'success' ? '✓ Success' : value === 'failure' ? '✕ Failure' : '↩ Cancel'}</button>)}
          </div>
        </div>
        {error && <p className="qb-error" role="alert">{error}</p>}
        <div className="qb-checkout-actions"><button className="qb-back-btn" onClick={() => setStep('delivery')}><ArrowLeft size={16} /> Back</button><button className="checkout-btn" onClick={startPayment} disabled={busy}>Pay ₹{total.toFixed(2)} <LockKeyhole size={16} /></button></div>
      </div>}

      {step === 'processing' && <div className="qb-state-panel"><div className="qb-spinner" /><h3>Connecting to Razorpay demo…</h3><p>Keep this window open while we simulate the payment response.</p></div>}

      {step === 'result' && result && <div className="qb-state-panel">
        <div className={`qb-result-icon ${result.status}`} aria-hidden="true">{result.status === 'success' ? '✓' : result.status === 'failed' ? '!' : '↩'}</div>
        <h3>{result.status === 'success' ? 'Payment successful' : result.status === 'failed' ? 'Payment failed' : 'Payment cancelled'}</h3>
        <p>{result.message}</p><small className="qb-payment-id">Demo payment ID: {result.paymentId}</small>
        {result.status === 'success' ? <button className="checkout-btn" onClick={finishSuccess}>Confirm order <ArrowRight size={17} /></button> :
          <div className="qb-checkout-actions"><button className="qb-back-btn" onClick={() => setStep('payment')}>Change payment</button><button className="checkout-btn" onClick={retry}>Try again</button></div>}
        <small className="demo-disclaimer">Simulation only. No real Razorpay request or money transfer occurs.</small>
      </div>}

      <footer className="qb-checkout-footer">
        <div className="qb-mini-summary"><b>{itemCount} items</b><span>Subtotal ₹{subtotal.toFixed(2)}</span><span>Delivery {deliveryFee ? `₹${deliveryFee}` : 'FREE'}</span><strong>Total ₹{total.toFixed(2)}</strong></div>
        <span><LockKeyhole size={13} /> Razorpay-ready demo · Secure checkout layout</span>
      </footer>
    </section>
  </div>
}
