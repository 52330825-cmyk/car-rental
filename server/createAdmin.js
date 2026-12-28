import bcrypt from 'bcryptjs'
import pool from './db.js'

const [name, email, password] = process.argv.slice(2)

if (!name || !email || !password || password.length < 8) {
  console.log('Usage: npm run create-admin -- "Name" email@example.com password (8+ characters)')
  process.exit(1)
}

try {
  const passwordHash = await bcrypt.hash(password, 10)
  await pool.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email.toLowerCase(), passwordHash, 'admin'],
  )
  console.log(`Admin account created for ${email}`)
} catch (error) {
  console.error(error.code === 'ER_DUP_ENTRY' ? 'This email already has an account.' : error.message)
} finally {
  await pool.end()
}
