import { useEffect, useState } from 'react'
import { apiRequest } from '../api'
import { useAuth } from '../context/AuthContext'
import CarsPanel from '../components/admin/CarsPanel'
import BookingsPanel from '../components/admin/BookingsPanel'
import MessagesPanel from '../components/admin/MessagesPanel'

const tabs = ['Overview', 'Cars', 'Bookings', 'Messages']

function AdminDashboard() {
  const { user, token } = useAuth()
  const [activeTab, setActiveTab] = useState('Overview')
  const [cars, setCars] = useState([])
  const [bookings, setBookings] = useState([])
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      apiRequest('/cars'),
      apiRequest('/bookings', { token }),
      apiRequest('/messages', { token }),
    ])
      .then(([carsData, bookingsData, messagesData]) => {
        setCars(carsData)
        setBookings(bookingsData)
        setMessages(messagesData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [token])

  const revenue = bookings
    .filter((booking) => booking.status === 'confirmed')
    .reduce((sum, booking) => sum + booking.total_price, 0)

  const stats = [
    { label: 'Cars', value: cars.length },
    { label: 'Bookings', value: bookings.length },
    { label: 'Pending', value: bookings.filter((booking) => booking.status === 'pending').length },
    { label: 'Confirmed revenue', value: `$${revenue}` },
    { label: 'Messages', value: messages.length },
  ]

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
      <p className="mt-2 text-slate-600">Logged in as {user.name}.</p>

      <div className="mt-8 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 font-semibold transition ${
              activeTab === tab ? 'bg-primary text-accent' : 'bg-white text-primary shadow hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 font-medium text-red-600">{error}</p>}
      {isLoading && <p className="mt-8 text-slate-600">Loading...</p>}

      {!isLoading && (
        <div className="mt-8">
          {activeTab === 'Overview' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl bg-white p-5 shadow">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-3xl font-bold text-primary">{stat.value}</p>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'Cars' && <CarsPanel cars={cars} setCars={setCars} token={token} />}
          {activeTab === 'Bookings' && <BookingsPanel bookings={bookings} setBookings={setBookings} token={token} />}
          {activeTab === 'Messages' && <MessagesPanel messages={messages} setMessages={setMessages} token={token} />}
        </div>
      )}
    </section>
  )
}

export default AdminDashboard
