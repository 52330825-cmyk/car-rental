import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function createToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' },
  )
}

router.post('/signup', async (req, res, next) => {
  try {
    const name = ((req.body || {}).name || '').trim()
    const email = ((req.body || {}).email || '').trim().toLowerCase()
    const password = (req.body || {}).password || ''

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ message: 'Name must be between 2 and 100 characters.' })
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' })
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email])
    if (existing.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, 'customer'],
    )

    const user = { id: result.insertId, name, email, role: 'customer' }
    res.status(201).json({ token: createToken(user), user })
  } catch (error) {
    next(error)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const email = ((req.body || {}).email || '').trim().toLowerCase()
    const password = (req.body || {}).password || ''

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter your email and password.' })
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email])
    const user = rows[0]

    const isMatch = user ? await bcrypt.compare(password, user.password_hash) : false

    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect email or password.' })
    }

    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role }
    res.json({ token: createToken(safeUser), user: safeUser })
  } catch (error) {
    next(error)
  }
})

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id],
    )
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' })
    }
    res.json(rows[0])
  } catch (error) {
    next(error)
  }
})

export default router
