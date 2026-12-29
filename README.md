# Cedar Drive – Car Rental Web Application

Cedar Drive is a full-stack car rental web application built for the CSCI426 Advanced Web Programming course. Customers can create an account, browse the available cars, book a car for their chosen dates, and manage their bookings. Admins can manage the cars, the bookings, and the messages sent from the Contact page.

- **Phase 1:** responsive React frontend
- **Phase 2:** Node.js and Express backend with a MySQL database, authentication, and role-based access control

## Live Links

| Part | Link |
|---|---|
| Frontend (GitHub Pages) | https://52330825-cmyk.github.io/car-rental/ |
| Backend API (Railway) | https://car-rental-production-042c3a59.up.railway.app/api |

The backend runs on Railway's free plan, so the first request after a period of inactivity can take a few seconds.

## Features

### Customers
- Sign up and log in with an email and password
- Browse the cars and open a details page for each car (`/cars/:id`)
- Book a car: the total price is calculated from the selected dates
- See all their bookings on the **My Bookings** dashboard and cancel a booking
- Send a message from the Contact page

### Admins
- **Admin Dashboard** with an overview of cars, bookings, pending bookings, confirmed revenue, and messages
- Add, edit, and delete cars
- View all bookings, change a booking's status (pending, confirmed, cancelled), and delete bookings
- Read and delete Contact messages

### Security and validation
- Passwords are hashed with bcrypt and never stored as plain text
- Login returns a JSON Web Token (JWT) that is sent with every protected request
- Role-based access control: admin routes reject customer accounts with `403 Forbidden`
- Server-side validation for every form, with clear error messages
- Parameterized SQL queries to prevent SQL injection
- Double bookings are blocked: a car cannot be booked twice for overlapping dates
- The booking price is calculated on the server, not trusted from the browser

## Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express |
| Database | MySQL (mysql2) |
| Authentication | bcryptjs, jsonwebtoken (JWT) |
| Deployment | GitHub Pages (frontend), Railway (backend and MySQL) |
| Tools | Git, GitHub, VS Code, XAMPP (local MySQL) |

## Database Design

| Table | Main columns | Relationships |
|---|---|---|
| `users` | id, name, email (unique), password_hash, role (`admin` or `customer`) | One user has many bookings |
| `cars` | id, name, category, price_per_day, image, seats, transmission, fuel, description | One car has many bookings |
| `bookings` | id, user_id, car_id, pickup_date, return_date, total_price, status | Belongs to one user and one car (foreign keys) |
| `messages` | id, name, email, message | – |

The server creates these tables automatically on its first start (`server/initDb.js`) and adds six starter cars.

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Create a customer account |
| POST | `/api/auth/login` | Public | Log in and receive a token |
| GET | `/api/auth/me` | Logged in | Current user's details |
| GET | `/api/cars` | Public | List all cars |
| GET | `/api/cars/:id` | Public | One car |
| POST | `/api/cars` | Admin | Add a car |
| PUT | `/api/cars/:id` | Admin | Update a car |
| DELETE | `/api/cars/:id` | Admin | Delete a car |
| POST | `/api/bookings` | Customer | Book a car |
| GET | `/api/bookings/my` | Logged in | Current user's bookings |
| PATCH | `/api/bookings/:id/cancel` | Owner or admin | Cancel a booking |
| GET | `/api/bookings` | Admin | All bookings |
| PATCH | `/api/bookings/:id/status` | Admin | Change a booking's status |
| DELETE | `/api/bookings/:id` | Admin | Delete a booking |
| POST | `/api/messages` | Public | Send a Contact message |
| GET | `/api/messages` | Admin | All messages |
| DELETE | `/api/messages/:id` | Admin | Delete a message |

## Setup Instructions

### Requirements
- [Node.js](https://nodejs.org) 20 or newer
- MySQL, for example through [XAMPP](https://www.apachefriends.org)

### 1. Clone the repository

```bash
git clone https://github.com/52330825-cmyk/car-rental.git
cd car-rental
```

### 2. Set up the backend

1. Start MySQL and create an empty database called `cedar_drive`.
2. Install the backend packages:

   ```bash
   cd server
   npm install
   ```

3. Copy `.env.example` to `.env` and fill in your values:

   ```text
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=cedar_drive
   JWT_SECRET=a-long-random-string
   CLIENT_URL=http://localhost:5173
   ADMIN_NAME=Admin
   ADMIN_EMAIL=admin@cedardrive.com
   ADMIN_PASSWORD=choose-a-password
   ```

4. Start the server:

   ```bash
   npm run dev
   ```

   On the first start, the server creates the tables, adds the starter cars, and creates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Another admin can be added with `npm run create-admin -- "Name" email@example.com password`.

### 3. Set up the frontend

In a second terminal, from the `car-rental` folder:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. In development, the frontend connects to `http://localhost:5000/api`.

### 4. Deployment

- **Backend:** Railway service with the root directory set to `/server`, connected to a Railway MySQL database. The environment variables are the same as in `.env`, with `CLIENT_URL` listing the allowed frontend addresses separated by commas.
- **Frontend:** `.env.production` sets `VITE_API_URL` to the Railway API. `npm run deploy` builds the site and publishes the `dist` folder to the `gh-pages` branch.

## Project Structure

```text
car-rental/
├── public/images/          Car and hero images
├── screenshots/            UI screenshots used in this README
├── src/
│   ├── api.js              Helper for requests to the backend
│   ├── context/            Login state (AuthProvider, useAuth)
│   ├── components/         Navbar, Footer, CarCard, ProtectedRoute, StatusBadge
│   │   └── admin/          CarsPanel, BookingsPanel, MessagesPanel
│   ├── pages/              Home, About, Services, Contact, CarDetails,
│   │                       Login, Signup, MyBookings, AdminDashboard
│   ├── App.jsx             Page routes
│   └── main.jsx            App entry point
└── server/
    ├── server.js           Express app and route setup
    ├── db.js               MySQL connection pool
    ├── initDb.js           Creates tables, starter cars, and the admin account
    ├── createAdmin.js      Script to add an admin
    ├── middleware/auth.js  requireAuth and requireRole (RBAC)
    └── routes/             auth, cars, bookings, messages
```

## Screenshots

### Login and Sign Up
![Login page](screenshots/login.png)
![Sign up page](screenshots/signup.png)

### Home
![Home page](screenshots/home.png)

### Featured Cars
![Featured cars](screenshots/cars.png)

### Car Details and Booking
![Car details page](screenshots/car-details.png)

### My Bookings (customer dashboard)
![My bookings page](screenshots/my-bookings.png)

### Admin Dashboard
![Admin overview](screenshots/admin-overview.png)
![Admin cars](screenshots/admin-cars.png)
![Admin bookings](screenshots/admin-bookings.png)
![Admin messages](screenshots/admin-messages.png)

### About
![About page](screenshots/about.png)
![About page](screenshots/about1.png)

### Services
![Services page](screenshots/services.png)

### Contact
![Contact page](screenshots/contact.png)

### Mobile View
![Mobile view](screenshots/mobile.png)

## Notes

Cedar Drive is a fictional company created for this project. The car prices, company statistics, and contact details are sample data.

## Image Credits

All car images are from [Unsplash](https://unsplash.com) and are used under the Unsplash License.

| Image | Photographer | Source |
|---|---|---|
| hero.jpg | Erik Mclean | [Unsplash](https://unsplash.com/photos/silver-sports-coupe-on-asphalt-road-ZRns2R5azu0) |
| car-1.jpg | Michail Dementiev | [Unsplash](https://unsplash.com/photos/yellow-honda-sedan-on-road-during-daytime-6YzbCQw8Lsw) |
| car-2.jpg | Bestami Sarikaya | [Unsplash](https://unsplash.com/photos/a-white-car-parked-on-the-side-of-a-road-DwNmXuRb1Tk) |
| car-3.jpg | Kevin Woblick | [Unsplash](https://unsplash.com/photos/black-mercedes-benz-coupe-on-gray-concrete-pavement-njwcDPhR0wQ) |
| car-4.jpg | Duncan Winslow | [Unsplash](https://unsplash.com/photos/black-hyundai-vehicle-beside-beige-wooden-house-at-daytime-Xs69Y3k1ru4) |
| car-5.jpg | Arteum.ro | [Unsplash](https://unsplash.com/photos/black-bmw-sedan-KiTalJFRkcg) |
| car-6.jpg | Abolfazl Raghebi | [Unsplash](https://unsplash.com/photos/a-white-suv-parked-in-a-parking-garage-qdq1ptUnYaw) |

## Author

Chaker – CSCI426 Advanced Web Programming, Fall 2026
