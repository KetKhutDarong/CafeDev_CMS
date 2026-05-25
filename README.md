# ☕ CafeDev: Point of Sale & Coffee Shop Management System

CafeDev is a state-of-the-art, beautifully polished full-stack Point of Sale (POS) and operations platform tailored for coffee shops. Built with React, TypeScript, Node.js, Socket.io, and MongoDB, it bridges the gap between active consumers, kitchen baristas, and administrative decision-makers.

---

## 🛠️ The Tech Stack

### Frontend (Client SPA)
*   **React 19 & TypeScript:** Scalable, declarative UI structured using custom React Context layers.
*   **Vite 6:** Extremely fast module bundler and hot developer framework.
*   **Tailwind CSS (v4):** Modern utility-first theme system for responsive rendering.
*   **Motion:** High-fidelity micro-interactions and animations.
*   **Recharts:** Interactive graphics displaying visual reports.
*   **Socket.io-Client:** Persistent real-time events to sync Order state with the kitchen dynamically.

### Backend (Server)
*   **Node.js & Express:** Lightweight REST API architecture.
*   **Socket.io:** Server-authoritative, real-time event routing.
*   **Mongoose & MongoDB:** NoSQL schema maps storing deep records of orders, inventory logs, feedback, and locations.
*   **JSON-Web-Token (JWT):** Secure role-based resource permissions.
*   **TOTP 2FA (`otplib` & `qrcode`):** Full cryptographic support for Two-Factor Authentication.

---

## 🚀 How to Run CafeDev Locally

Follow these instructions to run CafeDev on your computer.

### Prerequisites

Ensure you have the following installed:
1.  **Node.js v18 or newer:** [Download Node.js](https://nodejs.org/)
2.  **npm (Node Package Manager):** Comes pre-packaged with Node.js.
3.  **MongoDB Database:** 
    *   *Option A (Local):* Run a local MongoDB instance. [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)
    *   *Option B (Cloud):* Create a free cloud database cluster via [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database).

---

### Step-by-Step Installation

#### 1. Prepare Environment Variables
Make a copy of the `.env.example` file and rename it to `.env`:
```bash
cp .env.example .env
```
Open your newly created `.env` file and set the environment configurations:
- `MONGODB_URI`: Insert your MongoDB Local URI (e.g., `mongodb://localhost:27017/cafedev`) or your MongoDB Atlas Connection String.
- `JWT_SECRET`: Generate any random secret string (e.g., `supersecretpasswordforyourjwttoken`).
- `PORT`: Set to `3000` (defaults to 3000 if blank).
- `NODE_ENV`: Set to `development`.

#### 2. Install Project Dependencies
Run the command below in the project root folder to install all necessary packages for both frontend and backend:
```bash
npm install
```

#### 3. Seed the Database
Populate your database with realistic mockup data—including preset cafes, menus, ingredients, categories, and **administrator/staff user profiles**:
```bash
npm run seed
```

#### 4. Run the Development Server
Launch the full-stack system locally:
```bash
npm run dev
```

The system will start both the client-side front-end app and the Express API server on **`http://localhost:3000`**. Open your web browser and navigate there to experience CafeDev!

---

## 🔑 Demo & Testing Credentials

We have seeded several user accounts so you can experience CafeDev's rich role-based interface features:

| Role | Email | Password | Allowed Dashboards & Actions |
|---|---|---|---|
| **Admin** | `admin@cafedev.com` | `password` | Complete access to Reports, Staff rosters, HR, Menu editing, Tables, and Support requests. |
| **Manager** | `manager@cafedev.com` | `password` | Location-specific control over Inventory, Stock transfer requests, and Tables. |
| **Staff/Barista** | `barista@cafedev.com` | `password` | Real-time Kitchen dashboard matching active Customer orders, shifting ticket logs synchronously. |
| **Customer** | `customer@cafedev.com` | `password` | Digital menus, modifying coffee preferences, tracking live order status tracker, reviews feedback. |

---

## 💡 Running a Smooth Presentation
- Check out the **`DEMO_GUIDE.md`** file created at the root level.
- Think about running a split-screen presentation (one tab as a **Customer** ordering coffee, the other tab logged in as **Staff/Barista**). Watching orders instantly transition between tabs via Socket.io without any reload is incredibly impressive for live demos!

**Enjoy running CafeDev!** ☕✨
