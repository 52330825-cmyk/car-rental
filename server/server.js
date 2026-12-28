import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import pool from './db.js'

const app = express()
const PORT = process.env.PORT || 5000

// Only the frontend's address is allowed to call this API from a browser
app.use(cors({ origin: process.env.CLIENT_URL }))

// Reads JSON request bodies into req.body
app.use(express.json())

// Quick check that the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Returns every car from the database
app.get('/api/cars', async (req, res, next) => {
  try {
    const [cars] = await pool.query('SELECT * FROM cars ORDER BY id')
    res.json(cars)
  } catch (error) {
    // Passes the error to the error handler at the bottom of this file
    next(error)
  }
})

// Any URL that no route above matched
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

// Catches errors so the server answers with a clear message instead of crashing
app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ message: 'Something went wrong on the server.' })
})

// Check the database connection first, then start listening for requests
pool
  .query('SELECT 1')
  .then(() => {
    console.log('Connected to MySQL')
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
  })
  .catch((error) => {
    console.error('Could not connect to MySQL:', error.message)
    process.exit(1)
  })
