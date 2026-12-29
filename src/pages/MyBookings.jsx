import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, imageUrl } from '../api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'

function MyBookings() {
  const { user, token } = useAuth()
  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/bookings/my', { token })
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [token])

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH', token })
      setBookings(bookings.map((booking) => (booking.id === id ? { ...booking, status: 'cancelled' } : booking)))
    } catch (err) {
      setError(err.message)
    }
  }

  const active = bookings.filter((booking) => booking.status !== 'cancelled')
  const totalSpent = bookings
    .filter((booking) => booking.status === 'confirmed')
    .reduce((sum, booking) => sum + booking.total_price, 0)

  const stats = [
    { label: 'All bookings', value: bookings.length },
    { label: 'Active bookings', value: active.length },
    { label: 'Confirmed total', value: `$${totalSpent}` },
  ]

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold text-primary">My Bookings</h1>
      <p className="mt-2 text-slate-600">Welcome, {user.name}. Here are all your rentals.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold text-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      {error && <p className="mt-6 font-medium text-red-600">{error}</p>}
      {isLoading && <p className="mt-8 text-slate-600">Loading bookings...</p>}

      {!isLoading && bookings.length === 0 && (
        <div className="mt-8 rounded-xl bg-white p-8 text-center shadow">
          <p className="text-slate-600">You have no bookings yet.</p>
          <Link to="/" className="mt-4 inline-block rounded-lg bg-secondary px-6 py-3 font-bold text-primary hover:bg-amber-300">
            Browse Cars
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {bookings.map((booking) => (
          <article key={booking.id} className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow sm:flex-row sm:items-center">
            <img src={imageUrl(booking.car_image)} alt={booking.car_name} className="h-28 w-full rounded-lg bg-slate-200 object-cover sm:w-44" />

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-primary">{booking.car_name}</h2>
                <StatusBadge status={booking.status} />
              </div>
              <p className="mt-1 text-slate-600">
                {booking.pickup_date} → {booking.return_date}
              </p>
              <p className="mt-1 font-semibold text-primary">Total: ${booking.total_price}</p>
            </div>

            {booking.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => handleCancel(booking.id)}
                className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-50"
              >
                Cancel
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default MyBookings
