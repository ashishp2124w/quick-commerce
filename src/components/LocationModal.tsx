import { CheckCircle2, LocateFixed, MapPin, Navigation, Search, X } from 'lucide-react'
import { useState } from 'react'

interface LocationModalProps {
  initialLocation: string
  onClose: () => void
  onSave: (location: string) => void
}

export default function LocationModal({ initialLocation, onClose, onSave }: LocationModalProps) {
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [location, setLocation] = useState(initialLocation)
  const [search, setSearch] = useState('')

  const suggestions = [
    'Indiranagar, Bengaluru',
    'Koramangala, Bengaluru',
    'Whitefield, Bengaluru',
    'HSR Layout, Bengaluru',
  ].filter(address => address.toLowerCase().includes(search.toLowerCase()))

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('error')
      return
    }

    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      position => {
        const currentLocation = `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`
        setLocation(currentLocation)
        setLocationStatus('success')
      },
      () => setLocationStatus('error'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    )
  }

  return <div className="overlay" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <div className="modal location-modal" role="dialog" aria-modal="true" aria-labelledby="location-title">
      <button className="modal-close icon-button" onClick={onClose} aria-label="Close location popup"><X /></button>
      <div className="eyebrow dark-eyebrow">DELIVERY LOCATION</div>
      {locationStatus !== 'success' ? <>
        <h2 id="location-title">Enable your<br/><em>current location</em></h2>
        <p className="location-helper">Allow location access for faster delivery and more accurate service.</p>
        <button className="location-primary-action" type="button" onClick={useCurrentLocation} disabled={locationStatus === 'loading'}>
          <span className="location-action-icon"><LocateFixed size={20}/></span>
          <span>
            <b>{locationStatus === 'loading' ? 'Finding your location...' : 'Use my current location'}</b>
            <small>Use precise GPS location</small>
          </span>
          <Navigation size={18}/>
        </button>
        {locationStatus === 'error' && <p className="location-error" role="alert">Location access was unavailable. You can add an address manually.</p>}
      </> : <>
        <label className="address-search" htmlFor="address-search">
          <Search size={18}/>
          <input id="address-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search for area or address" autoFocus />
        </label>
        {search && <div className="address-suggestions">
          {suggestions.length > 0 ? suggestions.map(address =>
            <button key={address} type="button" onClick={() => setLocation(address)}>
              <MapPin size={16}/>
              <span><b>{address}</b><small>Bengaluru, Karnataka</small></span>
            </button>
          ) : <p>No matching address found.</p>}
        </div>}
        <button className="location-primary-action current-location-selected" type="button" onClick={useCurrentLocation}>
          <span className="location-action-icon"><LocateFixed size={20}/></span>
          <span>
            <b>Use my current location</b>
            <small>{location}</small>
          </span>
          <CheckCircle2 size={19}/>
        </button>
        <button className="checkout-btn location-save" type="button" disabled={!location.trim()} onClick={() => onSave(location)}>
          Deliver here <CheckCircle2 size={17}/>
        </button>
      </>}
    </div>
  </div>
}
