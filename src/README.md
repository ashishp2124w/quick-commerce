# QuickBasket checkout – Razorpay-style simulation

## Files
- `src/App.tsx`: your supplied storefront/cart/sign-in/location code, with the old COD-only checkout replaced by the new checkout component.
- `src/components/checkout/CheckoutModal.tsx`: responsive delivery, payment-method, simulated processing, result, retry and cancellation UI.
- `src/services/paymentGateway.ts`: gateway adapter contract + deterministic outcome simulator.
- `src/types/checkout.ts`: shared checkout/payment types.
- `src/App.css`: your supplied stylesheet plus the responsive checkout styles.
- Tests: gateway unit tests and checkout component tests.

## Integration
1. Copy `src/App.tsx` over your existing App component.
2. Keep your existing `CartSummaryCard`, `SignInModal`, `LocationModal`, catalog and their imports.
3. Merge `src/App.css` with the stylesheet currently imported by your app (or copy only the appended `QuickBasket checkout + Razorpay simulation` section).
4. Ensure the app entry imports `./App.css`.
5. Install test dependencies if missing: `npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom`.
6. Run tests with `npx vitest run`.

## Simulation behaviour
- Success: payment result appears; user confirms order; only then cart clears and order confirmation opens.
- Failure: cart is preserved; user can change method or retry.
- Cancellation: cart is preserved; user can return to payment.
- UPI/card/netbanking/wallet/COD options are UI simulations. Card form intentionally does not request or store CVV or real card credentials.

## Backend-ready Razorpay boundary
Replace `razorpaySimulation` with an implementation of `PaymentGateway` that calls your Node.js API. Suggested server flow:
- `POST /api/orders` creates a pending order from server-validated cart/product prices.
- `POST /api/payments/razorpay/order` creates a Razorpay order using the server-side key secret and returns `order_id`, amount, currency and public key ID.
- Browser opens Razorpay Checkout using the public key ID and returned order ID.
- `POST /api/payments/razorpay/verify` sends `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`; backend verifies the signature using the secret.
- Webhook endpoint verifies webhook signature and reconciles final payment status idempotently.
- Only the backend marks the order paid. Never ship `key_secret` to the frontend, trust client totals, or mark an order paid based only on the browser callback.

The current first version intentionally does not load the Razorpay SDK, contact Razorpay, or collect real money.
