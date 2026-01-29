# Sera - Beauty Parlour Management System

A complete Beauty Parlour Management System with Web and Mobile apps, designed for non-technical beauticians with premium UX and real-world salon business logic.

## Features

- **Dashboard** - Today's revenue, profit, cash received, low stock alerts, pending dues
- **Billing** - Quick service selection, client search, partial payments, discounts
- **Inventory** - Dynamic usage tracking, restock, wastage management, low stock alerts
- **Services** - Link products, track profitability, combos & packages
- **Clients** - Visit history, outstanding dues, advance payments, notes
- **Expenses** - Fixed/variable expenses, owner withdrawals (tracked separately)
- **Analytics** - Daily/weekly/monthly/yearly reports, service profitability, product ROI

## Tech Stack

### Backend
- Node.js + Express
- MongoDB Atlas (free tier)
- JWT + PIN authentication
- Vercel serverless deployment

### Web App
- React + TypeScript
- Tailwind CSS
- Vite
- Vercel deployment

### Mobile App
- React Native + Expo
- NativeWind (Tailwind for RN)
- Android-first (iOS compatible)

## Project Structure

```
sera/
├── backend/           # Express API (Vercel serverless)
│   ├── api/           # Entry point
│   └── src/
│       ├── models/    # Mongoose schemas
│       ├── services/  # Business logic
│       ├── routes/    # API routes
│       ├── middleware/
│       └── utils/
├── web/               # React web app
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── api/
│       └── types/
├── mobile/            # React Native app
│   ├── app/           # Expo Router screens
│   └── src/
│       ├── components/
│       ├── context/
│       └── api/
└── shared/            # Shared TypeScript types
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier)
- Vercel account (free tier)

### 1. Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

**Environment Variables:**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sera?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this
NODE_ENV=development
PORT=5000
```

**Run locally:**
```bash
npm run dev
```

### 2. Web App Setup

```bash
cd web
npm install
npm run dev
```

The web app will run on `http://localhost:3000` and proxy API requests to the backend.

### 3. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
```

**Configure API URL:**
Create `.env` file:
```
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:5000/api
```

For production, set this to your Vercel backend URL.

## Deployment

### Deploy Backend to Vercel

```bash
cd backend
vercel
```

Set environment variables in Vercel dashboard:
- `MONGODB_URI`
- `JWT_SECRET`
- `NODE_ENV=production`

### Deploy Web App to Vercel

```bash
cd web
vercel
```

Set environment variable:
- `VITE_API_URL=https://your-backend.vercel.app/api`

### Build Mobile App

```bash
cd mobile
npx expo build:android
# or
eas build -p android --profile preview
```

## API Endpoints

### Authentication
- `POST /api/auth/setup` - Initial admin setup
- `POST /api/auth/login` - PIN login
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create product
- `POST /api/products/:id/restock` - Add stock
- `POST /api/products/:id/adjust` - Adjust stock (wastage/correction)

### Services
- `GET /api/services` - List all services
- `POST /api/services` - Create service with product links
- `GET /api/services/profitability` - Service profitability report

### Clients
- `GET /api/clients` - List clients
- `POST /api/clients` - Create client
- `GET /api/clients/with-dues` - Clients with pending dues

### Sales
- `POST /api/sales` - Create bill (auto-deducts inventory)
- `POST /api/sales/:id/payment` - Record payment
- `POST /api/sales/:id/refund` - Process refund

### Expenses
- `GET /api/expenses` - List expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses/summary/monthly` - Monthly summary

### Analytics
- `GET /api/analytics/dashboard` - Dashboard data
- `GET /api/analytics/revenue` - Revenue report
- `GET /api/analytics/services` - Service analytics
- `GET /api/analytics/products` - Product ROI

## Business Logic

### Profit Calculation
```
Net Profit = Revenue - Inventory Cost - Fixed Expenses - Variable Expenses
(Owner withdrawals tracked separately)
```

### Dynamic Inventory
- Products stored by total quantity (ml/grams/units)
- Usage per service is tracked dynamically
- Average usage calculated from actual data
- Real cost per service recalculated

### Payment Handling
- Multiple payments per sale
- Partial payments supported
- Advance payments from clients
- Month-to-month dues tracking

## Color Palette

- **Primary (Rose):** `#E8B4B8`
- **Secondary (Nude):** `#D4A574`
- **Accent:** `#8B7355`
- **Background:** `#FDF8F5`
- **Success (Sage):** `#7CB69D`
- **Warning (Gold):** `#E5C07B`
- **Error:** `#D88888`

## License

MIT
