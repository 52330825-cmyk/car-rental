import { apiRequest } from '../../api'
import StatusBadge from '../StatusBadge'

function BookingsPanel({ bookings, setBookings, token }) {
  const changeStatus = async (id, status) => {
    try {
      await apiRequest(`/bookings/${id}/status`, { method: 'PATCH', token, body: { status } })
      setBookings(bookings.map((booking) => (booking.id === id ? { ...booking, status } : booking)))
    } catch (err) {
      window.alert(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this booking?')) return
    try {
      await apiRequest(`/bookings/${id}`, { method: 'DELETE', token })
      setBookings(bookings.filter((booking) => booking.id !== id))
    } catch (err) {
      window.alert(err.message)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-primary">Bookings</h2>

      {bookings.length === 0 && <p className="mt-6 text-slate-600">No bookings yet.</p>}

      {bookings.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">Customer</th>
                <th className="p-3">Car</th>
                <th className="p-3">Dates</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t border-slate-100">
                  <td className="p-3">
                    <p className="font-semibold text-primary">{booking.user_name}</p>
                    <p className="text-slate-500">{booking.user_email}</p>
                  </td>
                  <td className="p-3">{booking.car_name}</td>
                  <td className="p-3">
                    {booking.pickup_date} → {booking.return_date}
                  </td>
                  <td className="p-3 font-semibold">${booking.total_price}</td>
                  <td className="p-3">
                    <StatusBadge status={booking.status} />
                  </td>
                  <td className="p-3 text-right">
                    <select
                      value={booking.status}
                      onChange={(event) => changeStatus(booking.id, event.target.value)}
                      className="mr-3 rounded-lg border border-slate-300 px-2 py-1"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button type="button" onClick={() => handleDelete(booking.id)} className="font-semibold text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default BookingsPanel
