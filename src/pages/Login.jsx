import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      const loggedIn = await login(email, password)
      const from = location.state?.from
      const target = from && from !== '/' ? from : loggedIn.role === 'admin' ? '/admin' : '/'
      navigate(target, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const inputStyle = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-primary'

  return (
    <section className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-3xl font-bold text-primary">Log In</h1>
      <p className="mt-2 text-slate-600">Welcome back! Log in to book a car and see your bookings.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow">
        <label className="block text-sm font-medium text-slate-600">
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputStyle} required />
        </label>

        <label className="block text-sm font-medium text-slate-600">
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputStyle} required />
        </label>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-primary px-6 py-3 font-bold text-accent transition hover:bg-slate-800 disabled:opacity-60"
        >
          {isLoading ? 'Logging in...' : 'Log In'}
        </button>

        <p className="text-center text-sm text-slate-600">
          No account yet?{' '}
          <Link to="/signup" state={location.state} className="font-semibold text-primary underline">
            Sign up
          </Link>
        </p>
      </form>
    </section>
  )
}

export default Login
