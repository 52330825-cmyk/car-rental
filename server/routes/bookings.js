import { Router } from 'express'
import pool from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

const statuses = ['pending', 'confirmed', 'cancelled']
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const dayInMs = 1000 * 60 * 60 * 24

function toUtc(date) {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

function todayString() {
  return new Date().toISOString().slice(0, 10)
}

router.use(requireAuth)

router.post('/', requireRole('customer'), async (req, res, next) => {
  try {
    const body = req.body || {}
    const carId = Number(body.car_id)
    const pickupDate = String(body.pickup_date || '')
    const returnDate = String(body.return_date || '')

    if (!Number.isInteger(carId) || carId < 1) {
      return res.status(400).json({ message: 'Please choose a valid car.' })
    }
    if (!datePattern.test(pickupDate) || !datePattern.test(returnDate)) {
      return res.status(400).json({ message: 'Dates must be in the format YYYY-MM-DD.' })
    }
    if (pickupDate < todayString()) {
      return res.status(400).json({ message: 'The pickup date cannot be in the past.' })
    }

    const days = Math.round((toUtc(returnDate) - toUtc(pickupDate)) / dayInMs)
    if (days < 1) {
      return res.status(400).json({ message: 'The return date must be after the pickup date.' })
    }
    if (days > 60) {
      return res.status(400).json({ message: 'A booking cannot be longer than 60 days.' })
    }

    const [cars] = await pool.query('SELECT id, price_per_day FROM cars WHERE id = ?', [carId])
    if (cars.length === 0) {
      return res.status(404).json({ message: 'Car not found.' })
    }

    const [overlaps] = await pool.query(
      `SELECT id FROM bookings
       WHERE car_id = ? AND status <> 'cancelled' AND pickup_date < ? AND return_date > ?
       LIMIT 1`,
      [carId, returnDate, pickupDate],
    )
    if (overlaps.length > 0) {
      return res.status(409).json({ message: 'This car is already booked for some of these dates.' })
    }

    const totalPrice = days * cars[0].price_per_day

    const [result] = await pool.query(
      'INSERT INTO bookings (user_id, car_id, pickup_date, return_date, total_price) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, carId, pickupDate, returnDate, totalPrice],
    )

    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [result.insertId])
    res.status(201).json(rows[0])
  } catch (error) {
    next(error)
  }
})

router.get('/my', async (req, res, next) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, c.name AS car_name, c.image AS car_image
       FROM bookings b
       JOIN cars c ON c.id = b.car_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id],
    )
    res.json(bookings)
  } catch (error) {
    next(error)
  }
})

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [req.params.id])
    const booking = rows[0]

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' })
    }
    if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only cancel your own bookings.' })
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'This booking is already cancelled.' })
    }

    await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [booking.id])
    res.json({ ...booking, status: 'cancelled' })
  } catch (error) {
    next(error)
  }
})

router.get('/', requireRole('admin'), async (req, res, next) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, c.name AS car_name, u.name AS user_name, u.email AS user_email
       FROM bookings b
       JOIN cars c ON c.id = b.car_id
       JOIN users u ON u.id = b.user_id
       ORDER BY b.created_at DESC`,
    )
    res.json(bookings)
  } catch (error) {
    next(error)
  }
})

router.patch('/:id/status', requireRole('admin'), async (req, res, next) => {
  try {
    const status = String((req.body || {}).status || '')
    if (!statuses.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${statuses.join(', ')}.` })
    }

    const [result] = await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Booking not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [req.params.id])
    res.json(rows[0])
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM bookings WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Booking not found.' })
    }
    res.json({ message: 'Booking deleted.' })
  } catch (error) {
    next(error)
  }
})

export default router
