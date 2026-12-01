
import { ArrowRight, ShoppingBag, X } from 'lucide-react'

export interface CartSummaryItem {
  id: number
  name: string
  unit: string
  price: number
  color: string
  emoji: string
  quantity: number
}

interface CartSummaryCardProps {
  items: CartSummaryItem[]
  itemCount: number
  subtotal: number
  delivery: number
  total: number
  onQuantityChange: (id: number, delta: number) => void
  onRemove: (id: number) => void
  onViewCart: () => void
  onDismiss: () => void
}

export default function CartSummaryCard({
  items,
  itemCount,
  subtotal,
  delivery,
  total,
  onViewCart,
  onDismiss,
}: CartSummaryCardProps) {
  return (
    <aside className="cart-summary-card" aria-label="Cart summary">

      <div className="cart-summary-header">
        <div className="cart-summary-title">
          <ShoppingBag size={18} />
          <b>Your basket</b>
          <span>{itemCount} items</span>
        </div>

        <button
          className="cart-summary-close"
          onClick={onDismiss}
          aria-label="Close cart summary"
        >
          <X size={17} />
        </button>
      </div>

      <div className="cart-summary-items">
        {items.map(item => (
          <article className="cart-summary-item" key={item.id}>
            <div
              className="cart-summary-image"
              style={{ background: item.color }}
              aria-hidden="true"
            >
              {item.emoji}
            </div>

            <div className="cart-summary-product">
              <b>{item.name}</b>
              <small>{item.unit} · ₹{item.price} each</small>
              <strong>₹{item.price * item.quantity}</strong>
            </div>
          </article>
        ))}
      </div>

      {/* Cart Summary Footer */}
      <div className="cart-summary-footer">
        <div className="cart-summary-total">
          <span>Total amount</span>
          <strong>₹{total}</strong>
        </div>

        <button
          className="add-to-cart-btn"
          onClick={onViewCart}
        >
          <ShoppingBag size={18} />
          Add to cart
          <ArrowRight size={18} />
        </button>
      </div>

    </aside>
  )
}
