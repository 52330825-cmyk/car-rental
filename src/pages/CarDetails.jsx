import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { apiRequest, imageUrl } from '../api'
import { useAuth } from '../context/AuthContext'

function CarDetails() {
  const { id } = useParams()
  const location = useLocation()
  const { user, token } = useAuth()

  const [car, setCar] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [booking, setBooking] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    setIsLoading(true)
    setLoadError('')
    apiRequest(`/cars/${id}`)
      .then(setCar)
      .catch((err) => setLoadError(err.message))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) {
    return <p className="mx-auto max-w-6xl px-6 py-24 text-center text-slate-600">Loading car...</p>
  }

  if (!car) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-primary">{loadError || 'Car not found'}</h1>
        <Link to="/" className="mt-4 inline-block font-semibold text-primary underline">
          Back to Home
        </Link>
      </section>
    )
  }

  const today = new Date().toLocaleDateString('en-CA')

  const millisecondsPerDay = 1000 * 60 * 60 * 24
  const days =
    pickupDate && returnDate
      ? Math.round((new Date(returnDate) - new Date(pickupDate)) / millisecondsPerDay)
      : 0
  const total = days > 0 ? days * car.price_per_day : 0

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (days < 1) {
      setError('The return date must be after the pickup date.')
      return
    }

    setError('')
    setIsSaving(true)
    try {
      const saved = await apiRequest('/bookings', {
        method: 'POST',
        token,
        body: { car_id: car.id, pickup_date: pickupDate, return_date: returnDate },
      })
      setBooking(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const inputStyle = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-primary'
  const buttonStyle = 'mt-6 block w-full rounded-lg bg-secondary px-6 py-3 text-center font-bold text-primary transition hover:bg-amber-300'

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-2">
      <img
        src={imageUrl(car.image)}
        alt={car.name}
        className="h-80 w-full rounded-xl bg-slate-200 object-cover md:h-full"
      />

      <div>
        <Link to="/" className="text-sm text-slate-500 hover:text-primary">
          ← Back to Home
        </Link>

        <p className="mt-4 text-sm text-slate-500">{car.category}</p>
        <h1 className="mt-1 text-4xl font-bold text-primary">{car.name}</h1>
        <p className="mt-4 text-slate-600">{car.description}</p>

        <p className="mt-6 text-slate-600">
          <span className="text-4xl font-bold text-primary">${car.price_per_day}</span> / day
        </p>

        <dl className="mt-6 grid grid-cols-3 gap-4 rounded-xl bg-white p-5 shadow">
          <div>
            <dt className="text-sm text-slate-500">Seats</dt>
            <dd className="font-bold text-primary">{car.seats}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Gearbox</dt>
            <dd className="font-bold text-primary">{car.transmission}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Fuel</dt>
            <dd className="font-bold text-primary">{car.fuel}</dd>
          </div>
        </dl>

        {!user && (
          <Link to="/login" state={{ from: location.pathname }} className={buttonStyle}>
            Log in to Book
          </Link>
        )}

        {user?.role === 'admin' && (
          <p className="mt-6 rounded-xl bg-slate-100 p-4 text-slate-600">
            You are logged in as an admin. Bookings are made from customer accounts.
          </p>
        )}

        {user?.role === 'customer' && !showForm && (
          <button type="button" onClick={() => setShowForm(true)} className={buttonStyle}>
            Book Now
          </button>
        )}

        {user?.role === 'customer' && showForm && !booking && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-5 shadow">
            <p className="text-sm text-slate-600">
              Booking as <span className="font-semibold text-primary">{user.name}</span>
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-600">
                Pickup date
                <input
                  type="date"
                  min={today}
                  value={pickupDate}
                  onChange={(event) => setPickupDate(event.target.value)}
                  className={inputStyle}
                  required
                />
              </label>

              <label className="block text-sm font-medium text-slate-600">
                Return date
                <input
                  type="date"
                  min={pickupDate || today}
                  value={returnDate}
                  onChange={(event) => setReturnDate(event.target.value)}
                  className={inputStyle}
                  required
                />
              </label>
            </div>

            {total > 0 && (
              <p className="text-slate-600">
                {days} {days === 1 ? 'day' : 'days'} × ${car.price_per_day} ={' '}
                <span className="text-xl font-bold text-primary">${total}</span>
              </p>
            )}

            {error && <p className="text-sm font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-lg bg-primary px-6 py-3 font-bold text-accent transition hover:bg-slate-800 disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Confirm Booking'}
            </button>
          </form>
        )}

        {booking && (
          <div className="mt-6 rounded-xl bg-green-100 p-5 text-green-900">
            <p className="font-bold">Thanks, {user.name.split(' ')[0]}! Your booking has been saved.</p>
            <p className="mt-1">
              {car.name}, from {booking.pickup_date} to {booking.return_date}. Total: ${booking.total_price}
            </p>
            <p className="mt-1 text-sm">Status: {booking.status}</p>
            <Link to="/my-bookings" className="mt-3 inline-block font-semibold underline">
              View my bookings
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

export default CarDetails
