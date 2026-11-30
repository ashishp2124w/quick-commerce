import { CheckCircle2, MapPin } from 'lucide-react'

interface SavedAddressesProps {
  addresses: string[]
  selectedAddress?: string
  onSelect?: (address: string) => void
  onEdit?: () => void
  className?: string
}

export default function SavedAddresses({
  addresses,
  selectedAddress,
  onSelect,
  onEdit,
  className = '',
}: SavedAddressesProps) {
  return <div
    className={`profile-addresses ${className}`.trim()}
    role={onSelect ? 'radiogroup' : undefined}
    aria-label={onSelect ? 'Saved delivery addresses' : undefined}
  >
    {addresses.map((address, index) => {
      const selected = address === selectedAddress
      const details = <>
        <span className="profile-address-pin"><MapPin size={16}/></span>
        <span className="profile-address-copy">
          <b>{index === 0 ? 'Home' : `Saved address ${index + 1}`}</b>
          <span>{address}</span>
        </span>
      </>

      return <article className={`profile-address${selected ? ' selected' : ''}`} key={address}>
        {onSelect
          ? <button
              type="button"
              className="profile-address-select"
              role="radio"
              aria-checked={selected}
              aria-label={`Use ${address} for delivery`}
              onClick={() => onSelect(address)}
            >
              {details}
              {selected && <CheckCircle2 size={18} aria-hidden="true"/>}
            </button>
          : <div className="profile-address-info">{details}</div>}
        {onEdit && <button type="button" onClick={onEdit} aria-label={`Edit ${address}`}>Edit</button>}
      </article>
    })}
  </div>
}
