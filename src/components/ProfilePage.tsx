import { ArrowLeft, ArrowRight, Headset, LogOut, Mail, MapPin, PackageCheck, Phone, Trash2, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import type { CheckoutOrder } from '../types/checkout'
import SavedAddresses from './SavedAddresses'

type ProfileSection = 'profile' | 'orders' | 'addresses' | 'support'

interface ProfilePageProps {
  name: string
  phoneNumber: string
  email: string
  orders: CheckoutOrder[]
  savedAddresses: string[]
  onDetailsChange: (name: string, email: string) => void
  onBack: () => void
  onEditAddress: () => void
  onLogout: () => void
  onDeleteAccount: () => void
}

export default function ProfilePage({
  name,
  phoneNumber,
  email,
  orders,
  savedAddresses,
  onDetailsChange,
  onBack,
  onEditAddress,
  onLogout,
  onDeleteAccount,
}: ProfilePageProps) {
  const [activeSection, setActiveSection] = useState<ProfileSection>('profile')
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false)
  const sectionContent = {
    profile: {
      icon: <UserRound size={19}/>,
      title: 'Profile details',
      description: 'Your personal and contact information',
    },
    orders: {
      icon: <PackageCheck size={19}/>,
      title: 'Order details',
      description: 'Your recent orders and payment details',
    },
    addresses: {
      icon: <MapPin size={19}/>,
      title: 'Saved addresses',
      description: 'Your preferred delivery locations',
    },
    support: {
      icon: <Headset size={19}/>,
      title: 'Customer support',
      description: 'We’re here to help with your orders',
    },
  }[activeSection]

  return <main className="profile-page">
    <button className="profile-back" onClick={onBack}><ArrowLeft size={16}/> Back to shopping</button>
    <div className="profile-page-heading">
      <div>
        <span className="eyebrow dark-eyebrow">YOUR ACCOUNT</span>
        <h1>My <em>profile</em></h1>
        <p>Manage your account, orders, and delivery addresses.</p>
      </div>
    </div>

    <div className="profile-layout">
      <aside className="profile-sidebar">
        <div className="profile-card">
          <div className="profile-avatar"><UserRound size={30}/></div>
          <h2>{name || 'QuickBasket customer'}</h2>
          <p className="profile-phone"><Phone size={15}/>{phoneNumber}</p>
          <span className="profile-verified"><PackageCheck size={14}/> Verified account</span>
        </div>
        <nav className="profile-nav" role="tablist" aria-label="Profile sections">
          <button id="profile-tab-profile" type="button" role="tab" aria-controls="profile-section-panel" aria-selected={activeSection === 'profile'} onClick={() => setActiveSection('profile')}>
            <UserRound size={18}/> Profile <ArrowRight size={15}/>
          </button>
          <button id="profile-tab-orders" type="button" role="tab" aria-controls="profile-section-panel" aria-selected={activeSection === 'orders'} onClick={() => setActiveSection('orders')}>
            <PackageCheck size={18}/> Order details <ArrowRight size={15}/>
          </button>
          <button id="profile-tab-addresses" type="button" role="tab" aria-controls="profile-section-panel" aria-selected={activeSection === 'addresses'} onClick={() => setActiveSection('addresses')}>
            <MapPin size={18}/> Saved addresses <ArrowRight size={15}/>
          </button>
          <button id="profile-tab-support" type="button" role="tab" aria-controls="profile-section-panel" aria-selected={activeSection === 'support'} onClick={() => setActiveSection('support')}>
            <Headset size={18}/> Customer support <ArrowRight size={15}/>
          </button>
        </nav>
      </aside>
      

      <div className="profile-content">
        <section className="profile-section" id="profile-section-panel" role="tabpanel" aria-labelledby={`profile-tab-${activeSection}`}>
          <div className="profile-section-heading">
            <span className="profile-section-icon">{sectionContent.icon}</span>
            <div><h2>{sectionContent.title}</h2><p>{sectionContent.description}</p></div>
          </div>
          {activeSection === 'profile' && <>
            <div className="profile-details-form">
              <label htmlFor="profile-name">Name<input id="profile-name" autoComplete="name" value={name} onChange={event => onDetailsChange(event.target.value, email)} placeholder="Enter your name"/></label>
              <label htmlFor="profile-mobile">Mobile number<input id="profile-mobile" type="tel" value={phoneNumber} disabled aria-describedby="profile-mobile-note"/></label>
              <small id="profile-mobile-note" className="profile-field-note">Verified phone number</small>
              <label htmlFor="profile-email">Email ID<input id="profile-email" type="email" autoComplete="email" value={email} onChange={event => onDetailsChange(name, event.target.value)} placeholder="Enter your email address"/></label>
            </div>
            <div className="profile-delete-account">
              <div><b>Delete account</b><p>This permanently removes your profile, saved addresses, and order history from this device.</p></div>
              <button type="button" onClick={() => setDeleteConfirmationOpen(true)}><Trash2 size={15}/> Delete account</button>
            </div>
          </>}
          {activeSection === 'orders' && (orders.length ? <div className="profile-orders">
            {orders.map(order => <article className="profile-order" key={order.orderId}>
              <div className="profile-order-main">
                <b>Order #{order.orderId}</b>
                <small>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(order.createdAt))}</small>
              </div>
              <div className="profile-order-meta">
                <span>{order.methodLabel}</span>
                <b>₹{order.amount.toFixed(2)}</b>
                <small className="profile-order-status">Paid · simulated</small>
              </div>
            </article>)}
          </div> : <div className="profile-empty">No orders yet. Your completed orders will appear here.</div>)}
          {activeSection === 'addresses' && (savedAddresses.length > 0
            ? <SavedAddresses addresses={savedAddresses} onEdit={onEditAddress}/>
            : <div className="profile-empty">No saved addresses yet.</div>)}
          {activeSection === 'support' && <div className="profile-support">
            <a href="mailto:support@quickbasket.demo"><Mail size={16}/> support@quickbasket.demo <ArrowRight size={14}/></a>
            <a href="tel:+911800123456"><Phone size={16}/> +91 1800 123 456 <ArrowRight size={14}/></a>
          </div>}
        </section>
        <button className="profile-logout" onClick={onLogout}><LogOut size={16}/> Log out</button>
      </div>
    </div>
    {deleteConfirmationOpen && <div className="overlay profile-delete-overlay" onMouseDown={event => event.target === event.currentTarget && setDeleteConfirmationOpen(false)}>
      <div className="modal profile-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-profile-title">
        <button className="modal-close icon-button" type="button" aria-label="Close delete account confirmation" onClick={() => setDeleteConfirmationOpen(false)}><X/></button>
        <div className="profile-delete-icon"><Trash2 size={22}/></div>
        <h2 id="delete-profile-title">Delete your account?</h2>
        <p>Your profile details, saved addresses, and order history will be removed from this device. This can’t be undone.</p>
        <div className="profile-delete-actions">
          <button type="button" onClick={() => setDeleteConfirmationOpen(false)}>Keep account</button>
          <button type="button" onClick={() => {
            setDeleteConfirmationOpen(false)
            onDeleteAccount()
          }}>Delete account permanently</button>
        </div>
      </div>
    </div>}
  </main>
}
