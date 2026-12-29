import { useState } from 'react'
import { AuthContext } from './AuthContext'
import { apiRequest } from '../api'

const storageKey = 'cedar-drive-auth'

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || { token: null, user: null }
  } catch {
    return { token: null, user: null }
  }
}

function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  const saveSession = (data) => {
    const next = { token: data.token, user: data.user }
    setSession(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      return
    }
  }

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } })
    saveSession(data)
    return data.user
  }

  const signup = async (name, email, password) => {
    const data = await apiRequest('/auth/signup', { method: 'POST', body: { name, email, password } })
    saveSession(data)
    return data.user
  }

  const logout = () => {
    setSession({ token: null, user: null })
    try {
      localStorage.removeItem(storageKey)
    } catch {
      return
    }
  }

  return (
    <AuthContext.Provider value={{ token: session.token, user: session.user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
