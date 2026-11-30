import { useEffect, useMemo, useState } from 'react'
import { Search, MapPin, ShoppingBag, Clock3, ChevronDown, Plus, Minus, X, ArrowRight, Bike, ShieldCheck, Sparkles, CheckCircle2, PackageCheck, Trash2, UserRound } from 'lucide-react'
<<<<<<< HEAD
import { categories, products } from './data/catalog'
=======
import { categories, products } from '@quick-commerce/shared/catalog.js'
>>>>>>> origin/main
import CartSummaryCard from './components/CartSummaryCard'
import SignInModal from './components/SignInModal'
import LocationModal from './components/LocationModal'
import CheckoutModal from './components/checkout/CheckoutModal'
import ProfilePage from './components/ProfilePage'
import type { CheckoutOrder } from './types/checkout'

type Product = typeof products[number]
type Cart = Record<number, number>
const CART_STORAGE_KEY = 'quick-commerce-cart'
const PROFILE_STORAGE_KEY = 'quick-commerce-profile'
const DEFAULT_DELIVERY_LOCATION = 'Indiranagar, Bengaluru'

interface ProfileData {
  isSignedIn: boolean
  name: string
  phoneNumber: string
  email: string
  orders: CheckoutOrder[]
  savedAddresses: string[]
  deliveryLocation: string
}

function isCheckoutOrder(value: unknown): value is CheckoutOrder {
  if (!isCartRecord(value)) return false
  const methods: string[] = ['upi', 'card', 'netbanking', 'wallet', 'cod']
  return typeof value.orderId === 'string' &&
    typeof value.paymentId === 'string' &&
    typeof value.method === 'string' && methods.includes(value.method) &&
    typeof value.methodLabel === 'string' &&
    typeof value.amount === 'number' && Number.isFinite(value.amount) && value.amount >= 0 &&
    value.status === 'success' &&
    typeof value.createdAt === 'string' && !Number.isNaN(Date.parse(value.createdAt))
}

function readStoredProfile(): ProfileData {
  const storedProfile = localStorage.getItem(PROFILE_STORAGE_KEY)
  if (!storedProfile) {
    return {
      isSignedIn: false,
      name: '',
      phoneNumber: '',
      email: '',
      orders: [],
      savedAddresses: [DEFAULT_DELIVERY_LOCATION],
      deliveryLocation: DEFAULT_DELIVERY_LOCATION,
    }
  }

  let parsedProfile: unknown
  try {
    parsedProfile = JSON.parse(storedProfile)
  } catch (error) {
    console.error('Unable to parse the saved profile.', error)
    return {
      isSignedIn: false,
      name: '',
      phoneNumber: '',
      email: '',
      orders: [],
      savedAddresses: [DEFAULT_DELIVERY_LOCATION],
      deliveryLocation: DEFAULT_DELIVERY_LOCATION,
    }
  }

  if (!isCartRecord(parsedProfile)) {
    console.error('Ignoring saved profile because it is not a profile record.')
    return {
      isSignedIn: false,
      name: '',
      phoneNumber: '',
      email: '',
      orders: [],
      savedAddresses: [DEFAULT_DELIVERY_LOCATION],
      deliveryLocation: DEFAULT_DELIVERY_LOCATION,
    }
  }

  const phoneNumber = typeof parsedProfile.phoneNumber === 'string' && /^\+\d{7,15}$/.test(parsedProfile.phoneNumber)
    ? parsedProfile.phoneNumber
    : ''
  if (parsedProfile.phoneNumber && !phoneNumber) {
    console.warn('Ignoring invalid saved profile phone number.')
  }
  const name = typeof parsedProfile.name === 'string' ? parsedProfile.name : ''
  const email = typeof parsedProfile.email === 'string' ? parsedProfile.email : ''
  if (parsedProfile.name !== undefined && typeof parsedProfile.name !== 'string') {
    console.warn('Ignoring invalid saved profile name.')
  }
  if (parsedProfile.email !== undefined && typeof parsedProfile.email !== 'string') {
    console.warn('Ignoring invalid saved profile email.')
  }

  if (parsedProfile.orders !== undefined && !Array.isArray(parsedProfile.orders)) {
    console.warn('Ignoring saved profile orders because they are not an order list.')
  }
  const orders = Array.isArray(parsedProfile.orders)
    ? parsedProfile.orders.filter(isCheckoutOrder)
    : []
  if (Array.isArray(parsedProfile.orders) && orders.length !== parsedProfile.orders.length) {
    console.warn('Ignoring invalid saved profile orders.')
  }

  if (parsedProfile.savedAddresses !== undefined && !Array.isArray(parsedProfile.savedAddresses)) {
    console.warn('Ignoring saved profile addresses because they are not an address list.')
  }
  const savedAddresses = Array.isArray(parsedProfile.savedAddresses)
    ? parsedProfile.savedAddresses.filter((address): address is string => typeof address === 'string' && address.trim().length > 0)
    : []
  if (Array.isArray(parsedProfile.savedAddresses) && savedAddresses.length !== parsedProfile.savedAddresses.length) {
    console.warn('Ignoring invalid saved profile addresses.')
  }

  const hasValidDeliveryLocation = typeof parsedProfile.deliveryLocation === 'string' && Boolean(parsedProfile.deliveryLocation.trim())
  const deliveryLocation = typeof parsedProfile.deliveryLocation === 'string' && parsedProfile.deliveryLocation.trim()
    ? parsedProfile.deliveryLocation
    : savedAddresses[0] || DEFAULT_DELIVERY_LOCATION
  if (parsedProfile.deliveryLocation !== undefined && !hasValidDeliveryLocation) {
    console.warn('Ignoring invalid saved profile delivery location.')
  }
  const addresses = savedAddresses.includes(deliveryLocation)
    ? savedAddresses
    : [deliveryLocation, ...savedAddresses]

  return {
    isSignedIn: parsedProfile.isSignedIn === true && phoneNumber.length > 0,
    name,
    phoneNumber,
    email,
    orders,
    savedAddresses: addresses,
    deliveryLocation,
  }
}

function isCartRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readStoredCart(): Cart {
  const storedCart = localStorage.getItem(CART_STORAGE_KEY)
  if (!storedCart) return {}

  let parsedCart: unknown
  try {
    parsedCart = JSON.parse(storedCart)
  } catch (error) {
    console.error('Unable to parse the saved cart.', error)
    return {}
  }

  if (!isCartRecord(parsedCart)) {
    console.error('Ignoring saved cart because it is not a product quantity map.')
    return {}
  }

  const cart: Cart = {}
  for (const [id, quantity] of Object.entries(parsedCart)) {
    const productId = Number(id)
    if (products.some(product => product.id === productId) &&
      typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0) {
      cart[productId] = quantity
    } else {
      console.warn(`Ignoring invalid saved cart item "${id}".`)
    }
  }
  return cart
}

export default function App() {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<Cart>(readStoredCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<CheckoutOrder | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [profileData, setProfileData] = useState<ProfileData>(readStoredProfile)
  const signedIn = profileData.isSignedIn
  const deliveryLocation = profileData.deliveryLocation
  const [profileOpen, setProfileOpen] = useState(false)
  const [cartSummaryOpen, setCartSummaryOpen] = useState(() => Object.keys(cart).length > 0)
  const [locationOpen, setLocationOpen] = useState(false)

  const visible = useMemo(() => products.filter(p =>
    (category === 'all' || p.category === category) &&
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  ), [category, query])
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const subtotal = products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0)
  const delivery = subtotal === 0 || subtotal >= 199 ? 0 : 25
  const total = subtotal + delivery
  const cartItems = products.flatMap(product => {
    const quantity = cart[product.id] || 0
    return quantity > 0 ? [{ ...product, quantity }] : []
  })
  const setQty = (id: number, delta: number) => setCart(prev => {
    const next = { ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }
    if (!next[id]) delete next[id]
    return next
  })
  const removeFromCart = (id: number) => setCart(prev => {
    const next = { ...prev }
    delete next[id]
    return next
  })

  const searchProducts = (value: string) => {
    setQuery(value)
    if (value.trim()) {
      setCategory('all')
      const shopSection = document.getElementById('shop')
      if (shopSection && typeof shopSection.scrollIntoView === 'function') {
        shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    const hasProfileData = profileData.isSignedIn ||
      Boolean(profileData.name.trim() || profileData.phoneNumber || profileData.email.trim()) ||
      profileData.orders.length > 0 ||
      profileData.savedAddresses.some(address => address !== DEFAULT_DELIVERY_LOCATION) ||
      profileData.deliveryLocation !== DEFAULT_DELIVERY_LOCATION
    if (hasProfileData) {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData))
    } else {
      localStorage.removeItem(PROFILE_STORAGE_KEY)
    }
  }, [profileData])

  const handleCheckoutComplete = (order: CheckoutOrder) => {
    // Only clear the cart after the simulated gateway reports success.
    setCompletedOrder(order)
    setProfileData(current => ({ ...current, orders: [order, ...current.orders] }))
    setCheckoutOpen(false)
    setCart({})
    setCartSummaryOpen(false)
  }

  return <div className="app-shell">
    <div className="top-strip"><span>✨ Fresh finds. Fair prices. Fast delivery.</span><span className="top-right"><ShieldCheck size={14} /> Safe & secure checkout <span className="top-dot">•</span> Demo experience</span></div>
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark">q</span><span>quick<span className="brand-accent">basket</span><small>GROCERIES IN A FLASH</small></span></a>
      <button className="location" onClick={() => setLocationOpen(true)}><MapPin size={18} /><span><small>DELIVERING TO</small><b>{deliveryLocation}</b></span><ChevronDown size={15} /></button>
      <div className="searchbox"><Search size={19} /><input value={query} onChange={e => searchProducts(e.target.value)} placeholder="Search for milk, bread, fruits..." /><kbd>⌘ K</kbd></div>
      <button className="account-btn" onClick={() => signedIn ? setProfileOpen(true) : setAccountOpen(true)}>{signedIn ? <><UserRound size={16}/> Profile</> : 'Sign in'}</button>
      <button className="cart-btn" onClick={() => setCartOpen(true)}><ShoppingBag size={19} /><span>My cart</span>{count > 0 && <b>{count}</b>}</button>
    </header>

    {profileOpen ? <ProfilePage
      name={profileData.name}
      phoneNumber={profileData.phoneNumber}
      email={profileData.email}
      orders={profileData.orders}
      savedAddresses={profileData.savedAddresses}
      onDetailsChange={(name, email) => setProfileData(current => ({ ...current, name, email }))}
      onBack={() => setProfileOpen(false)}
      onEditAddress={() => setLocationOpen(true)}
      onLogout={() => {
        setProfileData(current => ({ ...current, isSignedIn: false }))
        setProfileOpen(false)
      }}
      onDeleteAccount={() => {
        setProfileData({
          isSignedIn: false,
          name: '',
          phoneNumber: '',
          email: '',
          orders: [],
          savedAddresses: [],
          deliveryLocation: DEFAULT_DELIVERY_LOCATION,
        })
        setProfileOpen(false)
      }}
    /> : <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR NEIGHBOURHOOD, DELIVERED</div>
          <h1>Good things.<br /><em>Great speed.</em></h1>
          <p>Your everyday essentials, little treats and fresh favourites — at your door before you know it.</p>
          <div className="hero-actions"><button className="primary-btn" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>Start shopping <ArrowRight size={17} /></button><span><Clock3 size={16} /> Delivery in 10–20 mins</span></div>
          <div className="hero-proof"><span><b>4.8/5</b> happy shoppers</span><i /><span><b>1,200+</b> everyday picks</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-bag"><span>🥑</span><span>🥖</span><span>🍓</span><span>🥛</span><span>🥐</span></div>
          <div className="float-card float-top"><span className="float-icon">⚡</span><span><b>Fast delivery</b><small>Right to your door</small></span></div>
          <div className="float-card float-bottom"><span className="float-icon">🥬</span><span><b>Fresh every day</b><small>Picked with care</small></span></div>
          <div className="hero-sparkle">✳</div>
        </div>
        <div className="hero-bottom"><span>01 / EVERYDAY MADE EASIER</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="benefits">
        <div><span className="benefit-icon purple"><Bike size={19} /></span><span><b>Fast at your door</b><small>Quick, reliable delivery</small></span></div>
        <div><span className="benefit-icon yellow">✳</span><span><b>Freshness first</b><small>Quality you can count on</small></span></div>
        <div><span className="benefit-icon green"><ShieldCheck size={19} /></span><span><b>Secure checkout</b><small>Easy and safe payments</small></span></div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><div className="eyebrow dark-eyebrow">THE GOOD STUFF</div><h2>What are you <em>craving?</em></h2><p>Little essentials, big happy moments.</p></div><span className="item-count">{visible.length} products to explore</span></div>
        <div className="category-row">{categories.map(c => <button key={c.id} className={`category-chip ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}><span>{c.emoji}</span>{c.name}</button>)}</div>
        <div className="product-grid">
          {visible.map(p => <ProductCard key={p.id} product={p} quantity={cart[p.id] || 0} onAdd={() => { setQty(p.id, 1); setCartSummaryOpen(true) }} onChange={d => setQty(p.id, d)} />)}
          {visible.length === 0 && <div className="empty-state">No products found. Try another search.</div>}
        </div>
      </section>

      <section className="promo-banner"><div><span className="eyebrow">A LITTLE SOMETHING EXTRA</span><h2>More in your basket.<br /><em>More reasons to smile.</em></h2><p>Get free delivery on orders above ₹199.</p><button className="light-btn" onClick={() => { setCategory('all'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }) }}>Explore the picks <ArrowRight size={16} /></button></div><div className="promo-emoji">🛍️<span>✦</span></div></section>
      <footer><a className="brand footer-brand" href="#"><span className="brand-mark">q</span><span>quick<span className="brand-accent">basket</span><small>GROCERIES IN A FLASH</small></span></a><span>Made for everyday moments. <b>Demo storefront · 2026</b></span><span className="footer-links">About&nbsp;&nbsp; Help&nbsp;&nbsp; Instagram</span></footer>
    </main>}

    {cartOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setCartOpen(false)}><aside className="drawer"><div className="drawer-head"><div><small>YOUR BAG</small><h2>My cart <span>({count})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X /></button></div>
      {count === 0 ? <div className="cart-empty"><div>🛍️</div><h3>Your basket is taking a nap</h3><p>Add a few everyday favourites to wake it up.</p><button className="primary-btn" onClick={() => setCartOpen(false)}>Explore products</button></div> :
        <><div className="delivery-note">🎉 {subtotal >= 199 ? 'You unlocked free delivery!' : `Add ₹${199 - subtotal} more for free delivery.`}</div><div className="cart-items">{products.filter(p => cart[p.id] > 0).map(p => <div className="cart-line" key={p.id}><div className="mini-product" style={{ background: p.color }} aria-hidden="true">{p.emoji}</div><div className="cart-product"><b>{p.name}</b><small>{p.unit} · ₹{p.price} each</small><strong>₹{p.price * cart[p.id]}</strong></div><Quantity quantity={cart[p.id]} onMinus={() => setQty(p.id, -1)} onPlus={() => setQty(p.id, 1)} /><button className="remove-item" onClick={() => removeFromCart(p.id)} aria-label={`Remove ${p.name} from cart`}><Trash2 size={16} /></button></div>)}</div>
          <div className="bill"><div><span>Item total</span><b>₹{subtotal}</b></div><div><span>Delivery fee</span><b>{delivery === 0 ? 'FREE' : `₹${delivery}`}</b></div><div className="bill-total"><span>To pay</span><b>₹{total}</b></div></div><button className="checkout-btn" onClick={() => { setCartOpen(false); setCheckoutOpen(true) }}>Proceed to checkout <span>₹{total}</span></button></>}
    </aside></div>}

    {checkoutOpen && <CheckoutModal
      items={cartItems}
      subtotal={subtotal}
      deliveryFee={delivery}
      total={total}
      initialAddress={deliveryLocation}
      savedAddresses={profileData.savedAddresses}
      onClose={() => setCheckoutOpen(false)}
      onSuccess={handleCheckoutComplete}
    />}

    {completedOrder && <div className="overlay" role="presentation">
      <div className="modal success-modal order-success" role="dialog" aria-modal="true" aria-labelledby="order-success-title">
        <button className="modal-close icon-button" aria-label="Close order confirmation" onClick={() => setCompletedOrder(null)}><X /></button>
        <div className="success-art"><PackageCheck size={42} /></div>
        <div className="eyebrow dark-eyebrow">ORDER CONFIRMED</div>
        <h2 id="order-success-title">Good things are<br /><em>on their way!</em></h2>
        <p>Your demo order <b>#{completedOrder.orderId}</b> has been placed.</p>
        <div className="payment-receipt">
          <div><span>Payment status</span><b className="receipt-success">Paid · simulated</b></div>
          <div><span>Payment ID</span><b>{completedOrder.paymentId}</b></div>
          <div><span>Payment method</span><b>{completedOrder.methodLabel}</b></div>
          <div><span>Amount</span><b>₹{completedOrder.amount.toFixed(2)}</b></div>
        </div>
        <div className="tracking-steps"><span className="done">✓</span><div><b>Order received</b><small>We have your order</small></div><span className="step-line" /><span className="next">2</span><div><b>Getting it ready</b><small>Your picks are being packed</small></div><span className="step-line" /><span className="next">3</span><div><b>On the way</b><small>Delivery in about 15 minutes</small></div></div>
        <button className="checkout-btn" onClick={() => setCompletedOrder(null)}>Continue shopping</button>
        <small className="demo-disclaimer">Razorpay-style payment is simulated. No money was collected.</small>
      </div>
    </div>}

    {accountOpen && <SignInModal onClose={() => setAccountOpen(false)} onVerified={phoneNumber => {
      setProfileData(current => current.phoneNumber === phoneNumber
        ? { ...current, isSignedIn: true }
        : {
            isSignedIn: true,
            name: '',
            phoneNumber,
            email: '',
            orders: [],
            savedAddresses: [DEFAULT_DELIVERY_LOCATION],
            deliveryLocation: DEFAULT_DELIVERY_LOCATION,
          })
      setProfileOpen(false)
      setAccountOpen(false)
    }} />}

    {locationOpen && <LocationModal
      initialLocation={deliveryLocation}
      onClose={() => setLocationOpen(false)}
      onSave={location => {
        setProfileData(current => ({
          ...current,
          deliveryLocation: location,
          savedAddresses: [location, ...current.savedAddresses.filter(address => address !== location)],
        }))
        setLocationOpen(false)
      }}
    />}

    {cartSummaryOpen && count > 0 && <CartSummaryCard items={cartItems} itemCount={count} subtotal={subtotal} delivery={delivery} total={total} onQuantityChange={setQty} onRemove={removeFromCart} onDismiss={() => setCartSummaryOpen(false)} onViewCart={() => { setCartSummaryOpen(false); setCartOpen(true) }} />}
  </div>
}

function ProductCard({ product: p, quantity, onAdd, onChange }: { product: Product, quantity: number, onAdd: () => void, onChange: (d: number) => void }) {
  return <article className="product-card"><div className="product-visual" style={{ background: p.color }}><span className="product-tag">{p.tag}</span><span className="product-emoji">{p.emoji}</span><span className="visual-shine" /></div><div className="product-info"><div className="product-name">{p.name}</div><div className="product-unit">{p.unit}</div><div className="product-bottom"><div><b>₹{p.price}</b><del>₹{p.mrp}</del></div>{quantity === 0 ? <button className="add-btn" onClick={onAdd}>ADD <Plus size={14} /></button> : <Quantity quantity={quantity} onMinus={() => onChange(-1)} onPlus={() => onChange(1)} />}</div></div></article>
}
function Quantity({ quantity, onMinus, onPlus }: { quantity: number, onMinus: () => void, onPlus: () => void }) {
  return <div className="quantity"><button onClick={onMinus} aria-label="Decrease quantity"><Minus size={13} /></button><b>{quantity}</b><button onClick={onPlus} aria-label="Increase quantity"><Plus size={13} /></button></div>
}
