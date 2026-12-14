# GrandStay - Hotel Room Booking Management System

GrandStay is a MERN hotel booking application. Guests can explore available rooms, create an account, reserve a stay, and manage their reservations. Administrators can review booking activity and manage the room collection.

## 1. Project overview

GrandStay provides a simple online workflow for discovering hotel rooms and booking a stay, with an administrator dashboard for room and booking overview.

## 2. Problem statement

Managing room availability and customer reservations manually can be time-consuming. GrandStay centralizes room listings, customer accounts, and bookings in one web application backed by MongoDB.

## 3. Features

### Guest features

- Register and sign in.
- Browse, search, and filter available rooms.
- View room capacity and nightly prices.
- Book a room with date, guest-count, and total-price validation.
- View and cancel reservations.

### Administrator features

- Sign in through the admin-only login route.
- View room, guest, and booking counts and paid-revenue totals.
- Add and remove rooms.
- Review recent bookings.

### Other functionality

- REST API with Express.js.
- JWT authentication and bcrypt password hashing.
- Form validation, API error messages, and responsive layouts.

## 4. Technologies

| Technology | Purpose |
| --- | --- |
| React, React Router | Frontend and client-side routes |
| Vite | Frontend development server and production build |
| Node.js, Express.js | Backend runtime and REST API |
| MongoDB, Mongoose | Database and object modeling |
| JWT, bcryptjs | Authentication and password hashing |
| GitHub Actions | Dependency install, backend tests, and frontend build |

## 5. Architecture and project structure

```text
Browser
  React / Vite
     | /api requests
     v
Express / Node.js
     | Mongoose
     v
MongoDB
```

In development, Vite proxies `/api` requests to Express on port 5000.

```text
.
|-- backend/
|   |-- middleware/auth.js
|   |-- models/Booking.js
|   |-- models/Room.js
|   |-- models/User.js
|   |-- routes/
|   |-- tests/api.test.js
|   |-- .env.example
|   `-- server.js
|-- frontend/
|   |-- src/App.jsx
|   |-- src/api.js
|   |-- src/main.jsx
|   |-- src/styles.css
|   `-- vite.config.js
|-- screenshots/rooms.png
|-- .github/workflows/ci.yml
|-- package.json
`-- README.md
```

## 6. Setup and installation

### Requirements

- Node.js 20.19 or newer and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection.

From the repository root, install dependencies:

```powershell
cd C:\hotel-room-booking-management
npm ci
```

Create `backend/.env` from the example only if you do not already have one:

```powershell
if (-not (Test-Path .\backend\.env)) { Copy-Item .\backend\.env.example .\backend\.env }
```

Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`. The local MongoDB example URI is:

```text
mongodb://127.0.0.1:27017/hotel_booking
```

For Atlas, use your Atlas URI instead. Do not commit `backend/.env`.

### Run the application

Start the backend in one terminal:

```powershell
cd C:\hotel-room-booking-management
npm run dev:backend
```

Start the React frontend in a second terminal:

```powershell
cd C:\hotel-room-booking-management
npm run dev:frontend
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`. The API runs at `http://localhost:5000`. Admin sign-in is at `/admin/login`; the administrator account is created from the values in `backend/.env`.

### MongoDB Compass

Connect Compass to `mongodb://127.0.0.1:27017`, then open the `hotel_booking` database and its `users`, `rooms`, and `bookings` collections. Account passwords are stored as bcrypt hashes, not plaintext. Add rooms from the admin dashboard before testing a guest booking.

## 7. Screenshot and demonstration

Screenshots captured from the running application:

### Room catalogue
![GrandStay room catalogue](./screenshots/rooms.png)

### Guest sign-in
![GrandStay guest sign-in](./screenshots/login.png)

### Administrator sign-in
![GrandStay administrator sign-in](./screenshots/admin-login.png)

### Local demonstration walkthrough

Start the backend and frontend using the commands in [Setup and installation](#6-setup-and-installation), then open `http://localhost:5173`.

1. Open `/rooms` and search or filter the available rooms.
2. Create a guest account at `/register`, then sign in and choose a room to book.
3. Confirm the booking, then open `/bookings` to review or cancel the reservation.
4. Open `/admin/login` and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.
5. From `/admin`, review the dashboard and try adding or removing a room.

There is no hosted demo; these steps demonstrate the application locally.

## 8. Testing and validation

Verified during development:

- `npm ci` completes from the repository root.
- `npm test` passes the backend API health test.
- `npm run build` successfully builds the React frontend.
- `npm audit` reports zero vulnerabilities.
- Manual integration checks confirmed MongoDB connectivity, room listing, account registration and login, hashed-password storage, and admin-only access.

## 9. AI development tool - Code0
9. AI Development Experience – Code0

Code0, a Visual Studio Code AI extension, was used as an AI-assisted development tool during application development.

It supported code understanding, component development, API implementation, database integration and debugging.

Development Activities Using Code0

 Project Architecture Understanding

Used Code0 to help understand the frontend and backend structure.

Reviewed the existing project organization.

Independently verified the source files and application flow.
. Debugging and Testing

Used Code0 to assist in identifying and resolving development issues.

Reviewed suggested fixes before applying them.

Tested the affected functionality after changes

## 10. Known limitations

- Application workflows require a reachable MongoDB database and valid backend environment variables.
- The React booking flow does not collect payment.
- Room photographs are loaded from external Unsplash URLs.
- Room editing and a detailed user-management view are not included in the admin interface.
