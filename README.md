# 💰 Expense Tracker with Reports

A comprehensive personal finance application built with **React** and **Express**. Log income and expenses, categorize transactions, set budgets, track spending patterns, and generate visual reports with interactive charts - all in a polished dashboard interface.

## 🛠️ Technologies

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-433E38?style=for-the-badge&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-8-880000?style=for-the-badge&logo=mongoose&logoColor=white)

---
![](screenshots/01.png)
![](screenshots/02.png)
![](screenshots/03.png)
![](screenshots/04.png)
![](screenshots/05.png)
![](screenshots/06.png)
![](screenshots/07.png)
---

## ✨ Features

### 📊 Dashboard
- Total income, expenses, net balance, and all-time balance cards
- Month-over-month change percentages
- Expense breakdown doughnut chart by category
- Monthly income vs expenses bar chart (6-month trend)
- Daily spending line chart for current month
- Top spending categories
- Budget alerts for overspending
- Recent transactions list

### 💳 Transaction Management
- Full CRUD for income and expense transactions
- Filter by type, category, date range, and search text
- Sort by date or amount
- Pagination
- Tags support on transactions
- Recurring transaction markers
- CSV export with filters

### 📁 Categories
- 13 default categories (4 income, 9 expense) with emoji icons and colors
- Create custom categories
- Edit and delete categories (protected if transactions exist)
- Grouped view by income/expense

### 💰 Budget Tracking
- Set budgets per expense category (weekly/monthly/yearly)
- Visual progress bars (green → yellow → red based on spending %)
- Spent vs. budgeted amounts
- Remaining budget display
- Budget alerts when spending exceeds 80%

### 📈 Reports
- **Monthly Report**: Income, expenses, net, savings rate, daily breakdown, top expenses, comparison with previous month
- **Yearly Report**: Annual totals, averages, 12-month breakdown chart, category distribution
- **Category Report**: Per-category deep dive with trend chart, transaction list, statistics (total, avg, min, max)

### 🔐 Authentication
- JWT-based authentication (HS256, 7-day expiry)
- User registration and login
- Profile settings (name, currency)
- Password requirements: minimum 8 characters, must include uppercase, lowercase, and a number

### 🛡️ Security
- **Helmet** security headers (X-Content-Type-Options, X-Frame-Options, Strict-Transport-Security, etc.)
- **Rate limiting**: 100 requests per 15 minutes globally, 10 requests per 15 minutes for authentication endpoints
- **CORS**: restricted to localhost origins
- **Body size limit**: 10KB max request payload
- **Regex injection protection**: user search input is escaped before use in MongoDB queries
- **Mass assignment protection**: explicit field whitelisting on profile updates
- **JWT_SECRET**: required environment variable (no fallback — app will not start without it)

## 📋 Prerequisites

- **Docker** and **Docker Compose** installed on your machine
- Ports **3004**, **8013**, and **27020** available

## 🚀 Getting Started

### 1. Navigate to the project folder

```bash
cd expense-tracker
```

### 2. Install dependencies

```bash
# Backend
cd backend && npm install && cd ..

# Frontend
cd frontend && npm install && cd ..
```

### 3. Build and start with Docker

```bash
docker compose build
docker compose up -d
```

This will:
- Start MongoDB 7 database
- Build and start the Express API
- Build the React frontend and serve via Nginx
- Seed demo data automatically (1 user, 13 categories, 115+ transactions, 5 budgets)

### 4. Access the application

| Service  | URL                        |
| -------- | -------------------------- |
| Frontend | http://localhost:3004      |
| API      | http://localhost:8013/api  |
| MongoDB  | localhost:27020            |

### 5. Demo Account

| Email             | Password    |
| ----------------- | ----------- |
| demo@example.com  | password123 |

> **Note**: New user registrations require passwords with at least 8 characters, including uppercase, lowercase, and a number.

## 🏗️ Architecture

```
expense-tracker/
├── docker-compose.yml
├── docker/
│   ├── api/
│   │   └── Dockerfile          # Node 24 Alpine, TypeScript build
│   └── frontend/
│       ├── Dockerfile          # Multi-stage: Vite build → Nginx
│       └── nginx.conf          # SPA routing + /api proxy
├── backend/
│   ├── src/
│   │   ├── index.ts            # Express bootstrap + seed
│   │   ├── config/             # Database & environment config
│   │   ├── models/             # 4 Mongoose models
│   │   ├── middleware/         # Auth, validation, error handler
│   │   ├── routes/             # 5 route modules
│   │   ├── services/           # 5 service classes
│   │   └── seed/               # Demo data seeder
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx             # Router setup
│   │   ├── api/                # REST API client
│   │   ├── store/              # Zustand stores (auth, transactions)
│   │   ├── components/
│   │   │   ├── dashboard/      # StatCard, Charts, BudgetAlerts
│   │   │   ├── transactions/   # TransactionList, TransactionForm
│   │   │   ├── budgets/        # BudgetCard, BudgetForm
│   │   │   ├── reports/        # Monthly, Yearly, Category reports
│   │   │   └── ui/             # Button, Input, Modal, Card, Badge
│   │   └── pages/              # Dashboard, Transactions, Budgets, Reports, etc.
│   ├── package.json
│   └── vite.config.ts
├── README.md
└── LICENSE
```

### Design Patterns
- **Service Layer**: Business logic separated from route handlers
- **Repository Pattern**: Mongoose models with custom methods
- **Adapter Pattern**: API client transforms backend responses to frontend types
- **Observer Pattern**: Zustand stores for reactive state management

### API Endpoints

| Method | Endpoint                          | Description              |
| ------ | --------------------------------- | ------------------------ |
| POST   | `/api/auth/register`              | Register user            |
| POST   | `/api/auth/login`                 | Login (returns JWT)      |
| GET    | `/api/auth/me`                    | Current user profile     |
| PUT    | `/api/auth/profile`               | Update profile           |
| GET    | `/api/categories`                 | List categories          |
| POST   | `/api/categories`                 | Create category          |
| PUT    | `/api/categories/:id`             | Update category          |
| DELETE | `/api/categories/:id`             | Delete category          |
| GET    | `/api/transactions`               | List (filtered/paginated)|
| POST   | `/api/transactions`               | Create transaction       |
| GET    | `/api/transactions/:id`           | Transaction detail       |
| PUT    | `/api/transactions/:id`           | Update transaction       |
| DELETE | `/api/transactions/:id`           | Delete transaction       |
| GET    | `/api/transactions/export/csv`    | Export CSV               |
| GET    | `/api/budgets`                    | List with progress       |
| POST   | `/api/budgets`                    | Create budget            |
| PUT    | `/api/budgets/:id`                | Update budget            |
| DELETE | `/api/budgets/:id`                | Delete budget            |
| GET    | `/api/budgets/alerts`             | Budget alerts            |
| GET    | `/api/reports/dashboard`          | Dashboard data           |
| GET    | `/api/reports/monthly`            | Monthly report           |
| GET    | `/api/reports/yearly`             | Yearly report            |
| GET    | `/api/reports/category/:id`       | Category report          |

## 🐳 Docker Services

| Service  | Image             | Port  | Description                    |
| -------- | ----------------- | ----- | ------------------------------ |
| db       | MongoDB 7         | 27020 | Database                       |
| api      | Node.js 24 Alpine | 8013  | Express API                    |
| frontend | Nginx Alpine      | 3004  | React SPA + API reverse proxy  |

## 🛑 Stopping the Application

```bash
docker compose down
```

To remove all data:
```bash
docker compose down -v
```

## 📝 License

MIT License with Attribution Clause

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

1. The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

2. **Attribution Clause for Commercial Use**: If this software, or any derivative work based on it, is used for commercial purposes, the following conditions must be met:
   - A visible link to [https://aaweb.tech](https://aaweb.tech) must be included in the product, website, or application (e.g., in the footer, about page, or credits section).
   - The link must be accompanied by the text: **"Built upon an original idea and codebase from [aaweb.tech](https://aaweb.tech)"** or similar attribution that clearly credits the original source.
   - This attribution is greatly appreciated and helps support the continued development of open-source projects.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
