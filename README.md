# 🏙️ FixMyCity — Civic Issue Reporting System

[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-4-black?logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-8-47a248?logo=mongodb)](https://mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3-38bdf8?logo=tailwindcss)](https://tailwindcss.com)

A full-stack civic issue reporting platform where citizens can report urban problems (potholes, garbage, streetlights, etc.) and government admins can track, assign, and resolve them in real time.

---

## ✨ Features

- 🔐 JWT-based authentication (citizen & admin roles)
- 📝 Multi-step issue reporting with image upload (up to 3)
- 📍 GPS auto-detection + manual address entry
- 🗺️ Interactive map view (Leaflet.js) with priority-colored markers
- 📊 Admin dashboard with bar chart analytics (Recharts)
- 🔄 Real-time status updates with Socket.IO
- 📱 Mobile-first responsive design
- ⚡ PWA — installable on mobile devices

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Redux Toolkit, React Router v6 |
| Styling | Tailwind CSS v3, Inter font |
| Maps | Leaflet.js + React-Leaflet |
| Charts | Recharts |
| State | Redux Toolkit + React-Redux |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |
| Real-time | Socket.IO |
| PWA | vite-plugin-pwa + Workbox |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone https://github.com/your-username/fixmycity.git
cd fixmycity
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/fixmycity
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

Start the backend:
```bash
npm run dev
```
Backend runs at → **http://localhost:5000**

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at → **http://localhost:3000**

> The Vite dev server proxies `/api/*` and `/uploads/*` to the backend automatically.

---

## 🔑 Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/fixmycity` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_secret_here` |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Private | Get current user |

### Issues
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/issues` | Private | Report new issue (multipart) |
| GET | `/api/issues` | Public | Get all issues (filterable) |
| GET | `/api/issues/:id` | Public | Get single issue |
| PATCH | `/api/issues/:id` | Admin | Update status / department |

---

## 🗂️ Project Structure

```
final project/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── issueController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Issue.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── issueRoutes.js
│   ├── uploads/          ← image storage
│   ├── server.js
│   └── .env
│
└── frontend/
    ├── public/
    │   ├── favicon.svg
    │   └── offline.html
    └── src/
        ├── components/
        │   ├── IssueCard.jsx
        │   ├── MapView.jsx
        │   ├── Navbar.jsx
        │   ├── Spinner.jsx
        │   └── StatusBadge.jsx
        ├── pages/
        │   ├── AdminDashboard.jsx
        │   ├── Home.jsx
        │   ├── IssueDetail.jsx
        │   ├── Login.jsx
        │   ├── MyReports.jsx
        │   ├── Register.jsx
        │   └── ReportIssue.jsx
        ├── redux/
        │   ├── store.js
        │   └── slices/
        │       ├── authSlice.js
        │       └── issueSlice.js
        └── utils/
            └── api.js
```

---

## 📸 Screenshots

> _Add screenshots here after running the app_

| Home (Card View) | Home (Map View) |
|---|---|
| _screenshot_ | _screenshot_ |

| Report Issue | Admin Dashboard |
|---|---|
| _screenshot_ | _screenshot_ |

---

## 📄 License

MIT © 2024 FixMyCity
