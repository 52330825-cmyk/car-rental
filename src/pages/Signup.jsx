import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('The passwords do not match.')
      return
    }

    setIsLoading(true)
    try {
      await signup(form.name, form.email, form.password)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const inputStyle = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-primary'

  return (
    <section className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-3xl font-bold text-primary">Create an Account</h1>
      <p className="mt-2 text-slate-600">Sign up to book cars and keep track of your rentals.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow">
        <label className="block text-sm font-medium text-slate-600">
          Full name
          <input type="text" name="name" value={form.name} onChange={handleChange} className={inputStyle} required />
        </label>

        <label className="block text-sm font-medium text-slate-600">
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} className={inputStyle} required />
        </label>

        <label className="block text-sm font-medium text-slate-600">
          Password
          <input type="password" name="password" value={form.password} onChange={handleChange} className={inputStyle} required />
        </label>

        <label className="block text-sm font-medium text-slate-600">
          Confirm password
          <input type="password" name="confirm" value={form.confirm} onChange={handleChange} className={inputStyle} required />
        </label>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-secondary px-6 py-3 font-bold text-primary transition hover:bg-amber-300 disabled:opacity-60"
        >
          {isLoading ? 'Creating account...' : 'Sign Up'}
        </button>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-semibold text-primary underline">
            Log in
          </Link>
        </p>
      </form>
    </section>
  )
}

export default Signup
