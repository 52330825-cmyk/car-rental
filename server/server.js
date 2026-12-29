import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { initDatabase } from './initDb.js'
import authRoutes from './routes/auth.js'
import carRoutes from './routes/cars.js'
import bookingRoutes from './routes/bookings.js'
import messageRoutes from './routes/messages.js'

const app = express()
const PORT = process.env.PORT || 5000

const allowedOrigins = (process.env.CLIENT_URL || '').split(',').map((url) => url.trim())
app.use(cors({ origin: allowedOrigins }))

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/cars', carRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/messages', messageRoutes)

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ message: 'Something went wrong on the server.' })
})

initDatabase()
  .then(() => {
    console.log('Connected to MySQL')
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
  })
  .catch((error) => {
    console.error('Could not connect to MySQL:', error.message)
    process.exit(1)
  })
