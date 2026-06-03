# Runnova

Runnova is a MERN-based fitness tracking and social engagement platform for runners, cyclists, and hybrid athletes. It combines real-time activity tracking, analytics, goals, streaks, leaderboards, challenges, and a connected community feed in one web app.

## Core product areas

- JWT authentication with secure registration and login
- Running, cycling, hiking, walking, mobility, swim, strength, and workout activity logging
- Browser geolocation live tracking for outdoor activities
- Performance analytics for distance, time, calories, streaks, status breakdowns, and personal records
- Goal setting with weekly and monthly target progress
- Challenge system and monthly leaderboard
- Social layer with follow/unfollow and activity likes
- Athlete profile with achievements and fitness focus

## Tech stack

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- BcryptJS
- Socket.io

### Frontend

- React
- Vite
- Axios
- Socket.io Client
- Custom responsive CSS UI

## Demo accounts after seeding

- `mia@runnova.app` / `DemoPass123!`
- `arjun@runnova.app` / `DemoPass123!`
- `sara@runnova.app` / `DemoPass123!`

## Project structure

```text
client/   React frontend
server/   Express + MongoDB API
```

## Setup

1. Install backend dependencies:

```bash
npm install --prefix server
```

2. Install frontend dependencies:

```bash
npm install --prefix client
```

3. Create the server environment file:

```bash
copy server\.env.example server\.env
```

4. Start MongoDB locally or set `MONGO_URI` to MongoDB Atlas.

5. Seed demo users, activities, goals, and challenges:

```bash
npm run seed
```

6. Start the backend and frontend in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

The client runs at `http://localhost:5173` and proxies both API and Socket.io requests to `http://localhost:5000`.

## Production-style preview

Build the client, then run the server. Express will serve the built React app from `client/dist`.

```bash
npm run build
npm run start --prefix server
```

## Main API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/activities`
- `POST /api/activities`
- `POST /api/activities/:id/like`
- `POST /api/goals`
- `PATCH /api/goals/:id`
- `POST /api/challenges/:id/join`
- `PUT /api/users/profile`
- `POST /api/users/:id/follow`

## Notes

- Live tracking uses the browser Geolocation API, so allow location access in the browser.
- Real-time updates are powered by Socket.io and refresh community actions like new activities, likes, follows, and challenge joins.
- Route visualization is provided with an inline route preview component so the app works without external map keys.
