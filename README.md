# Stock+ — Online Stock Trading Platform

A full-stack **MERN** stock-broking platform with a marketing site, an authenticated-style trading dashboard, a REST API, and an AI portfolio assistant.

> B.Tech CSE (AI/ML) major project — Manipal University Jaipur.

## Features

- **Landing site** — Home, About, Products, Pricing, Support, Signup & Login pages.
- **Trading dashboard** — holdings, positions, funds, orders, watchlist, and charts (Chart.js + Material UI).
- **Authentication** — register/login with bcrypt-hashed passwords stored in MongoDB.
- **AI portfolio assistant** — a chatbot that reads your live portfolio from MongoDB, fetches real-time quotes from Finnhub, and answers questions via Google Gemini.
- **REST API** — Express + Mongoose backend talking to MongoDB Atlas.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18 (CRA), React Router, Bootstrap |
| Dashboard | React 18, Material UI, Chart.js, Axios |
| Backend | Node.js, Express, Mongoose, bcryptjs |
| Database | MongoDB Atlas |
| AI / Data | Google Gemini, Finnhub |

## Project structure

```
.
├── frontend/    # Landing site        (port 3000)
├── dashboard/   # Trading dashboard   (port 3001)
└── backend/     # Express REST API    (port 3002)
```

## Getting started

Requires **Node.js 18.x**. Install dependencies in each app with `npm install --legacy-peer-deps`.

### 1. Backend

```bash
cd backend
npm install --legacy-peer-deps
cp .env.example .env   # then fill in your values
npm start              # http://localhost:3002
```

`.env` keys (see `backend/.env.example`):

```
MONGO_URL=          # MongoDB Atlas connection string
PORT=3002
GEMINI_API_KEY=     # https://aistudio.google.com/apikey
FINNHUB_API_KEY=    # https://finnhub.io/
```

### 2. Frontend (landing site)

```bash
cd frontend
npm install --legacy-peer-deps
npm start             # http://localhost:3000
```

### 3. Dashboard

```bash
cd dashboard
npm install --legacy-peer-deps
npm start             # http://localhost:3001
```

Start the **backend first** so the database connection is live before the dashboard requests data.

## API routes

| Method | Path | Description |
|---|---|---|
| GET | `/allHoldings` | List all holdings |
| GET | `/allPositions` | List all positions |
| POST | `/newOrder` | Place a new order |
| POST | `/register` | Create an account |
| POST | `/login` | Authenticate |
| POST | `/chatbot` | AI portfolio assistant |

## License

This project is for educational purposes.
