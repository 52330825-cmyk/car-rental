import bcrypt from 'bcryptjs'
import pool from './db.js'

const tables = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS cars (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price_per_day DECIMAL(8, 2) NOT NULL,
    image VARCHAR(255) NOT NULL,
    seats INT NOT NULL,
    transmission VARCHAR(30) NOT NULL,
    fuel VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    car_id INT NOT NULL,
    pickup_date DATE NOT NULL,
    return_date DATE NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
]

const starterCars = [
  ['Kia Picanto', 'Economy', 25, '/images/car-1.jpg', 4, 'Automatic', 'Petrol', 'A small, efficient car that is easy to drive and park in the city.'],
  ['Toyota Corolla', 'Sedan', 40, '/images/car-2.jpg', 5, 'Automatic', 'Petrol', 'A comfortable and reliable sedan for daily trips and longer drives.'],
  ['Mercedes-Benz Coupe', 'Luxury', 95, '/images/car-3.jpg', 4, 'Automatic', 'Petrol', 'A stylish coupe for special occasions and comfortable city drives.'],
  ['Hyundai Tucson', 'SUV', 65, '/images/car-4.jpg', 5, 'Automatic', 'Petrol', 'A spacious SUV that suits family trips and mountain roads.'],
  ['BMW 3 Series', 'Luxury', 110, '/images/car-5.jpg', 5, 'Automatic', 'Petrol', 'A premium sedan for business travel and special occasions.'],
  ['Toyota Land Cruiser', 'SUV', 150, '/images/car-6.jpg', 7, 'Automatic', 'Diesel', 'A large and powerful SUV with room for the whole group.'],
]

export async function initDatabase() {
  for (const sql of tables) {
    await pool.query(sql)
  }

  const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM cars')
  if (count === 0) {
    await pool.query(
      'INSERT INTO cars (name, category, price_per_day, image, seats, transmission, fuel, description) VALUES ?',
      [starterCars],
    )
    console.log('Added the starter cars')
  }

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const email = ADMIN_EMAIL.toLowerCase()
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email])
    if (existing.length === 0) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10)
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [ADMIN_NAME || 'Admin', email, passwordHash, 'admin'],
      )
      console.log(`Created admin account for ${email}`)
    }
  }
}
