import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import Contact from './pages/Contact'
import CarDetails from './pages/CarDetails'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MyBookings from './pages/MyBookings'
import AdminDashboard from './pages/AdminDashboard'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'

function App() {
  const { user } = useAuth()
  const home = user?.role === 'admin' ? '/admin' : '/'

  return (
    
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      
      <main className="flex-1 pt-16">
        <Routes>
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
          <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          <Route path="/cars/:id" element={<ProtectedRoute><CarDetails /></ProtectedRoute>} />
          <Route path="/login" element={user ? <Navigate to={home} replace /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to={home} replace /> : <Signup />} />
          <Route path="*" element={<Navigate to={user ? home : '/login'} replace />} />
          <Route path="/my-bookings" element={<ProtectedRoute role="customer"><MyBookings /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

export default App