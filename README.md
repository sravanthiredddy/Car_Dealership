# Apex Auto - Full-Stack Car Dealership Inventory System

A full-stack Car Dealership Inventory Management platform built with React, TypeScript, Tailwind CSS, Node.js/Express, and Prisma SQLite.

---

## Application Screenshots

### 1. Vehicle Inventory & Catalog

![Vehicle Inventory](screenshots/catalog.png)

### 2. Admin Inventory & Restock Control

![Admin Inventory](screenshots/admin_dashboard.png)

### 3. Customer Reservations Management

![Admin Reservations](screenshots/reservations.png)

---

## Test Suite Report

![Test Suite Report](screenshots/test_report.png)

---

## Features

* **User Authentication**: Secure token-based JWT authentication with role-based permissions (`USER` vs `ADMIN`).

* **Real-Time Inventory Management**: Admin capabilities to add new vehicles, update prices, restock quantities, and delete listings.

* **Purchase & Reservation Flow**: Real-time stock decrement upon booking, vehicle availability indicators, and instant order tracking.

* **Persistent Storage**: Robust data persistence powered by Prisma ORM and SQLite.

---

## Tech Stack

* **Frontend**: React (Vite), TypeScript, Tailwind CSS

* **Backend**: Node.js, Express, TypeScript, JWT, bcrypt

* **Database**: SQLite with Prisma ORM

* **Testing**: Jest, Supertest

---

## Local Setup & Installation

### Prerequisites

* Node.js (v18 or higher)
* npm or yarn

### 1. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Running the Automated Test Suite

To run the backend unit and integration test suite:

```bash
cd backend
npm test
```

---
## Demo Credentials

### Admin

- **Email:** admin@dealership.com
- **Password:** Admin@123


## My AI Usage

### Tools Used

Google Gemini: Architecture design, strict TypeScript debugging, Express middleware standardization, Prisma relational schema wiring, and TDD test design[cite: 1].

### How AI Was Used

**Repository Pattern & Persistence:** Assisted in structuring `IOrderRepository` and `ICarRepository` to support SQLite persistence via Prisma[cite: 1].

**Authentication Middleware:** Guided the implementation of role-based JWT validation to safeguard administrative endpoints[cite: 1].

**TypeScript Error Resolution:** Helped troubleshoot and resolve interface mismatches between the Prisma client and frontend component props.

**Test-Driven Refactoring:** Assisted in diagnosing assertion mismatches and updating test suites for stock synchronization[cite: 1].

### Workflow Reflection

Using an AI assistant accelerated debugging and eliminated blocking type mismatches, enabling rapid delivery of a full-stack CRUD application with database persistence[cite: 1].
