import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ProfilePage from './ProfilePage'

describe('ProfilePage', () => {
  it('shows profile details and places delete account after the details', () => {
    const onLogout = vi.fn()
    const onDeleteAccount = vi.fn()
    render(
      <ProfilePage
        name="Ashish Kumar"
        phoneNumber="+911234567890"
        email="ashish@example.com"
        orders={[{
          orderId: 'QB1234',
          paymentId: 'demo-payment',
          method: 'upi',
          methodLabel: 'UPI',
          amount: 105,
          status: 'success',
          createdAt: '2026-11-30T09:00:00.000Z',
        }]}
        savedAddresses={['Indiranagar, Bengaluru']}
        onDetailsChange={vi.fn()}
        onBack={vi.fn()}
        onEditAddress={vi.fn()}
        onLogout={onLogout}
        onDeleteAccount={onDeleteAccount}
      />,
    )

    expect(screen.getByRole('tab', { name: /^Profile/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByLabelText('Name')).toHaveValue('Ashish Kumar')
    expect(screen.getByLabelText('Mobile number')).toHaveValue('+911234567890')
    expect(screen.getByLabelText('Mobile number')).toBeDisabled()
    expect(screen.getByLabelText('Email ID')).toHaveValue('ashish@example.com')

    const detailsPanel = screen.getByRole('tabpanel')
    expect(detailsPanel.lastElementChild).toHaveClass('profile-delete-account')
    fireEvent.click(screen.getByRole('button', { name: /^Delete account$/ }))
    expect(screen.getByRole('alertdialog', { name: /Delete your account/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Delete account permanently/ }))
    expect(onDeleteAccount).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('tab', { name: /Order details/ }))
    expect(screen.getByText('Order #QB1234')).toBeInTheDocument()
    expect(screen.getByText('₹105.00')).toBeInTheDocument()
    expect(screen.queryByText('Indiranagar, Bengaluru')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /support@quickbasket\.demo/ })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /Saved addresses/ }))
    expect(screen.getByRole('heading', { name: 'Saved addresses' })).toBeInTheDocument()
    expect(screen.getByText('Indiranagar, Bengaluru')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /Customer support/ }))
    expect(screen.getByRole('link', { name: /support@quickbasket\.demo/ })).toHaveAttribute('href', 'mailto:support@quickbasket.demo')
    const profileContent = screen.getByRole('tabpanel').parentElement
    expect(profileContent?.lastElementChild).toBe(screen.getByRole('button', { name: /Log out/ }))

    fireEvent.click(screen.getByRole('button', { name: /Log out/ }))
    expect(onLogout).toHaveBeenCalledOnce()
  })
})
