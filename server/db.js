import mysql from 'mysql2/promise'
import 'dotenv/config'

// A pool keeps a few connections open and reuses them for every request
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  // Return DECIMAL columns (like prices) as numbers instead of text
  decimalNumbers: true,
  // Return DATE columns as "YYYY-MM-DD" text, the same format the date inputs use
  dateStrings: true,
})

export default pool
