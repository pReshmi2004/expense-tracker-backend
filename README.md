# Expense Tracker — React + MERN Stack

A full-stack expense tracking application built with MongoDB, Express, React, and Node.js.

## Features

- **JWT Authentication** — register, login, protected routes
- **Full CRUD** — create, read, update, delete transactions
- **Filters** — by category, type, date range, and keyword search
- **Pagination** — server-side, 20 records per page
- **Charts** — monthly bar chart, category doughnut, balance trend line
- **CSV Export** — download all filtered transactions
- **Aggregation API** — MongoDB pipelines for summary stats

---

## Project Structure

```
expense-tracker/
├── server/
│   ├── index.js              # Express app + MongoDB connection
│   ├── models/
│   │   ├── User.js           # Mongoose user schema (bcrypt hashing)
│   │   └── Expense.js        # Mongoose expense schema + indexes
│   ├── routes/
│   │   ├── auth.js           # POST /register, POST /login, GET /me
│   │   ├── expenses.js       # Full CRUD + bulk delete
│   │   └── summary.js        # Aggregation routes for charts
│   └── middleware/
│       └── auth.js           # JWT protect middleware
├── client/
│   ├── public/index.html
│   └── src/
│       ├── App.js            # Router + AuthProvider
│       ├── context/
│       │   └── AuthContext.js
│       ├── hooks/
│       │   └── useExpenses.js
│       ├── pages/
│       │   ├── Dashboard.js
│       │   ├── Login.js
│       │   └── Register.js
│       ├── components/
│       │   ├── ExpenseForm.js
│       │   ├── ExpenseTable.js
│       │   ├── Charts.js
│       │   ├── MetricCards.js
│       │   └── PrivateRoute.js
│       └── utils/
│           ├── api.js         # Axios instance + all API calls
│           └── helpers.js     # formatINR, exportToCSV
├── .env.example
├── .gitignore
└── package.json
```

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo>
cd expense-tracker

# Install server dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
MONGO_URI=mongodb://localhost:27017/expense_tracker
JWT_SECRET=replace_with_a_strong_random_string
PORT=5000
NODE_ENV=development
```

> For MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

### 3. Run in development

```bash
npm run dev
```

This starts:
- **Backend** → http://localhost:5000
- **Frontend** → http://localhost:3000 (proxied to backend)

### 4. Build for production

```bash
npm run build   # builds React into client/build/
npm start       # serves everything from Express
```

---

## API Reference

### Auth

| Method | Endpoint            | Body                        | Auth |
|--------|---------------------|-----------------------------|------|
| POST   | /api/auth/register  | name, email, password       | No   |
| POST   | /api/auth/login     | email, password             | No   |
| GET    | /api/auth/me        | —                           | Yes  |

### Expenses

| Method | Endpoint              | Notes                                      | Auth |
|--------|-----------------------|--------------------------------------------|------|
| GET    | /api/expenses         | ?category, type, search, startDate, endDate, page, limit, sort | Yes |
| POST   | /api/expenses         | description, amount, date, category, type, notes | Yes |
| GET    | /api/expenses/:id     | —                                          | Yes  |
| PUT    | /api/expenses/:id     | Any expense fields                         | Yes  |
| DELETE | /api/expenses/:id     | —                                          | Yes  |
| DELETE | /api/expenses         | body: { ids: [...] }                       | Yes  |

### Summary (Charts)

| Method | Endpoint                    | Query Params            |
|--------|-----------------------------|-------------------------|
| GET    | /api/summary/overview       | —                       |
| GET    | /api/summary/monthly        | months (default: 6)     |
| GET    | /api/summary/by-category    | type, startDate, endDate|
| GET    | /api/summary/trend          | days (default: 30)      |

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6, Chart.js |
| State     | Context API + custom hooks          |
| HTTP      | Axios (with JWT interceptors)       |
| Backend   | Node.js, Express 4                  |
| Database  | MongoDB + Mongoose 8                |
| Auth      | JWT + bcryptjs                      |
| Validation| express-validator                   |
