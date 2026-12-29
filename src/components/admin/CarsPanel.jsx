import { useState } from 'react'
import { apiRequest, imageUrl } from '../../api'

const emptyCar = {
  name: '',
  category: '',
  price_per_day: '',
  image: '/images/car-1.jpg',
  seats: 5,
  transmission: 'Automatic',
  fuel: 'Petrol',
  description: '',
}

function CarsPanel({ cars, setCars, token }) {
  const [form, setForm] = useState(emptyCar)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const openNew = () => {
    setForm(emptyCar)
    setEditingId(null)
    setError('')
    setShowForm(true)
  }

  const openEdit = (car) => {
    setForm({ ...car })
    setEditingId(car.id)
    setError('')
    setShowForm(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    const body = { ...form, price_per_day: Number(form.price_per_day), seats: Number(form.seats) }
    try {
      if (editingId) {
        const updated = await apiRequest(`/cars/${editingId}`, { method: 'PUT', token, body })
        setCars(cars.map((car) => (car.id === editingId ? updated : car)))
      } else {
        const created = await apiRequest('/cars', { method: 'POST', token, body })
        setCars([...cars, created])
      }
      setShowForm(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (car) => {
    if (!window.confirm(`Delete ${car.name}?`)) return
    try {
      await apiRequest(`/cars/${car.id}`, { method: 'DELETE', token })
      setCars(cars.filter((item) => item.id !== car.id))
    } catch (err) {
      window.alert(err.message)
    }
  }

  const inputStyle = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-primary'
  const labelStyle = 'block text-sm font-medium text-slate-600'

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">Cars</h2>
        <button type="button" onClick={openNew} className="rounded-lg bg-secondary px-4 py-2 font-bold text-primary hover:bg-amber-300">
          + Add Car
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-xl bg-white p-5 shadow sm:grid-cols-2">
          <h3 className="text-lg font-bold text-primary sm:col-span-2">{editingId ? 'Edit Car' : 'New Car'}</h3>

          <label className={labelStyle}>
            Name
            <input name="name" value={form.name} onChange={handleChange} className={inputStyle} required />
          </label>
          <label className={labelStyle}>
            Category
            <input name="category" value={form.category} onChange={handleChange} className={inputStyle} placeholder="Economy, Sedan, SUV, Luxury" required />
          </label>
          <label className={labelStyle}>
            Price per day ($)
            <input type="number" min="1" name="price_per_day" value={form.price_per_day} onChange={handleChange} className={inputStyle} required />
          </label>
          <label className={labelStyle}>
            Seats
            <input type="number" min="1" max="15" name="seats" value={form.seats} onChange={handleChange} className={inputStyle} required />
          </label>
          <label className={labelStyle}>
            Transmission
            <select name="transmission" value={form.transmission} onChange={handleChange} className={inputStyle}>
              <option>Automatic</option>
              <option>Manual</option>
            </select>
          </label>
          <label className={labelStyle}>
            Fuel
            <select name="fuel" value={form.fuel} onChange={handleChange} className={inputStyle}>
              <option>Petrol</option>
              <option>Diesel</option>
              <option>Hybrid</option>
              <option>Electric</option>
            </select>
          </label>
          <label className={`${labelStyle} sm:col-span-2`}>
            Image path or URL
            <input name="image" value={form.image} onChange={handleChange} className={inputStyle} required />
          </label>
          <label className={`${labelStyle} sm:col-span-2`}>
            Description
            <textarea name="description" rows="3" value={form.description} onChange={handleChange} className={inputStyle} required />
          </label>

          {error && <p className="text-sm font-medium text-red-600 sm:col-span-2">{error}</p>}

          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" disabled={isSaving} className="rounded-lg bg-primary px-5 py-2 font-bold text-accent hover:bg-slate-800 disabled:opacity-60">
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-300 px-5 py-2 font-semibold text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Car</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price/day</th>
              <th className="p-3">Seats</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car.id} className="border-t border-slate-100">
                <td className="flex items-center gap-3 p-3">
                  <img src={imageUrl(car.image)} alt="" className="h-10 w-16 rounded bg-slate-200 object-cover" />
                  <span className="font-semibold text-primary">{car.name}</span>
                </td>
                <td className="p-3">{car.category}</td>
                <td className="p-3">${car.price_per_day}</td>
                <td className="p-3">{car.seats}</td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => openEdit(car)} className="mr-3 font-semibold text-primary hover:underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(car)} className="font-semibold text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default CarsPanel
