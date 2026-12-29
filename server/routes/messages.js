import { Router } from 'express'
import pool from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

router.post('/', async (req, res, next) => {
  try {
    const body = req.body || {}
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const message = String(body.message || '').trim()

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ message: 'Name must be between 2 and 100 characters.' })
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' })
    }
    if (message.length < 10 || message.length > 2000) {
      return res.status(400).json({ message: 'Your message must be between 10 and 2000 characters.' })
    }

    const [result] = await pool.query(
      'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
      [name, email, message],
    )
    res.status(201).json({ id: result.insertId, message: 'Your message has been received.' })
  } catch (error) {
    next(error)
  }
})

router.get('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const [messages] = await pool.query('SELECT * FROM messages ORDER BY created_at DESC')
    res.json(messages)
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM messages WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Message not found.' })
    }
    res.json({ message: 'Message deleted.' })
  } catch (error) {
    next(error)
  }
})

export default router
