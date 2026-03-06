# DylanBiotech | Full Stack E-Commerce Platform

A robust MERN stack application for biotechnology products, featuring a Customer Storefront, Admin Dashboard, and RESTful API.

## 🏗️ Architecture

- **Client (`/client`)**: React + Vite + TailwindCSS (Customer Store)
- **Admin (`/admin`)**: React + Vite + MUI (Management Dashboard)
- **Server (`/server`)**: Node.js + Express + MongoDB (API)

## 🚀 Getting Started (Docker)

The easiest way to run the entire stack is with Docker Compose. This starts Database, Backend, Client, and Admin services.

### Prerequisites
- Docker Desktop / Docker Engine
- Git

### Run Code
```bash
# Start all services
docker-compose up --build

# Stop all services
docker-compose down
```

### Access Points
- **Client Store**: [http://localhost:5173](http://localhost:5173)
- **Admin Panel**: [http://localhost:5174](http://localhost:5174)
- **API Backend**: [http://localhost:5001](http://localhost:5001)
- **MongoDB**: `mongodb://localhost:27017/dylan_biotech`

---

## 🛠️ Manual Setup (No Docker)

If you prefer running services individually:

### 1. Backend
```bash
cd server
npm install
# Create .env file (see .env.example)
npm run dev
```

### 2. Client
```bash
cd client
npm install
npm run dev
```

### 3. Admin
```bash
cd admin
npm install
npm run dev
```

## 🧪 Testing

```bash
# Run server tests
cd server && npm test

# Run client tests
cd client && npm test
```
