import { Router } from 'express'
import pool from '../db.js'

const router = Router()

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

export default router
