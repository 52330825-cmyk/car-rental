import { Router } from 'express'
import pool from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

const transmissions = ['Automatic', 'Manual']
const fuels = ['Petrol', 'Diesel', 'Hybrid', 'Electric']

function validateCar(body = {}) {
  const car = {
    name: String(body.name || '').trim(),
    category: String(body.category || '').trim(),
    price_per_day: Number(body.price_per_day),
    image: String(body.image || '').trim(),
    seats: Number(body.seats),
    transmission: String(body.transmission || '').trim(),
    fuel: String(body.fuel || '').trim(),
    description: String(body.description || '').trim(),
  }

  if (car.name.length < 2 || car.name.length > 100) {
    return { error: 'Name must be between 2 and 100 characters.' }
  }
  if (car.category.length < 2 || car.category.length > 50) {
    return { error: 'Category must be between 2 and 50 characters.' }
  }
  if (!Number.isFinite(car.price_per_day) || car.price_per_day <= 0 || car.price_per_day > 10000) {
    return { error: 'Price per day must be a number between 1 and 10000.' }
  }
  if (!car.image) {
    return { error: 'Image is required.' }
  }
  if (!Number.isInteger(car.seats) || car.seats < 1 || car.seats > 15) {
    return { error: 'Seats must be a whole number between 1 and 15.' }
  }
  if (!transmissions.includes(car.transmission)) {
    return { error: `Transmission must be one of: ${transmissions.join(', ')}.` }
  }
  if (!fuels.includes(car.fuel)) {
    return { error: `Fuel must be one of: ${fuels.join(', ')}.` }
  }
  if (car.description.length < 10) {
    return { error: 'Description must be at least 10 characters.' }
  }

  return { car }
}

router.get('/', async (req, res, next) => {
  try {
    const [cars] = await pool.query('SELECT * FROM cars ORDER BY id')
    res.json(cars)
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cars WHERE id = ?', [req.params.id])
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Car not found.' })
    }
    res.json(rows[0])
  } catch (error) {
    next(error)
  }
})

router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { car, error } = validateCar(req.body)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const [result] = await pool.query(
      `INSERT INTO cars (name, category, price_per_day, image, seats, transmission, fuel, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [car.name, car.category, car.price_per_day, car.image, car.seats, car.transmission, car.fuel, car.description],
    )

    const [rows] = await pool.query('SELECT * FROM cars WHERE id = ?', [result.insertId])
    res.status(201).json(rows[0])
  } catch (error) {
    next(error)
  }
})

router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { car, error } = validateCar(req.body)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const [result] = await pool.query(
      `UPDATE cars
       SET name = ?, category = ?, price_per_day = ?, image = ?, seats = ?, transmission = ?, fuel = ?, description = ?
       WHERE id = ?`,
      [car.name, car.category, car.price_per_day, car.image, car.seats, car.transmission, car.fuel, car.description, req.params.id],
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Car not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM cars WHERE id = ?', [req.params.id])
    res.json(rows[0])
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const [bookings] = await pool.query(
      "SELECT id FROM bookings WHERE car_id = ? AND status <> 'cancelled' LIMIT 1",
      [req.params.id],
    )
    if (bookings.length > 0) {
      return res.status(409).json({ message: 'This car has active bookings and cannot be deleted.' })
    }

    const [result] = await pool.query('DELETE FROM cars WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Car not found.' })
    }

    res.json({ message: 'Car deleted.' })
  } catch (error) {
    next(error)
  }
})

export default router
