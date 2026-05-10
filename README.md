# MediTrack AI

**Intelligent Medicine Adherence Prediction & Patient Compliance System**

A full-stack MERN application that tracks medication adherence, predicts patient compliance risk using a rule-based engine, and provides role-specific dashboards for patients, caregivers, doctors, and administrators.

---

## 🚀 Features

### Patient Dashboard
- Real-time adherence score with animated ring chart
- Current streak tracker with flame animation
- Weekly adherence bar chart & daily dose breakdown pie chart
- Medicine management (add, archive, delete)
- Reminder schedule with quick-action dose logging (✓ Taken / ✗ Missed)
- Monthly calendar heatmap (GitHub-style)
- Reports with adherence trend lines and risk signal analysis

### Doctor Dashboard
- Patient monitoring with risk-sorted list (High → Medium → Low)
- Search & filter by risk level
- Expandable patient details with adherence breakdown
- High-risk patient alerts with pulse animations

### Caregiver Dashboard
- Linked patient monitoring
- Link/unlink patients by email
- Simplified risk overview

### Admin Dashboard
- Platform-wide KPI cards (Total Users, Active Medicines, High Risk, Avg Adherence)
- User role distribution pie chart & bar chart
- User management table with search, filter, activate/deactivate
- Platform health metrics

### Prediction Engine
- Rule-based adherence risk scoring (0-100)
- Risk classification: Low (>80), Medium (50-80), High (<50)
- Signal analysis: consecutive misses, delay frequency, time-of-day patterns, trend direction
- Automatic risk recalculation

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite 8 |
| Styling | TailwindCSS v4 |
| Charts | Recharts |
| Backend | Node.js + Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcryptjs |
| Scheduler | node-cron |
| Email | Nodemailer (stub) |

---

## 📋 Prerequisites

- **Node.js** ≥ 18.x
- **MongoDB** (Atlas cluster or local instance)
- **npm** ≥ 9.x

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
git clone <repository-url>
cd meditrackai

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment

Create a `.env` file in the project root:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/meditrackai?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173
```

### 3. Seed Demo Data

```bash
cd server
npm run seed
```

This creates 6 demo accounts with 30 days of adherence history:

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@demo.com | password123 |
| Patient 2 | patient2@demo.com | password123 |
| Patient 3 | patient3@demo.com | password123 |
| Caregiver | caregiver@demo.com | password123 |
| Doctor | doctor@demo.com | password123 |
| Admin | admin@demo.com | password123 |

### 4. Start Development

```bash
# Terminal 1: Start backend
cd server && npm run dev

# Terminal 2: Start frontend
cd client && npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

---

## 📁 Project Structure

```
meditrackai/
├── client/                          # React + Vite frontend
│   ├── src/
│   │   ├── components/layout/       # Sidebar, Topbar, DashboardLayout
│   │   ├── contexts/                # AuthContext
│   │   ├── pages/
│   │   │   ├── auth/                # Login, Register
│   │   │   ├── patient/             # Dashboard, AddMedicine, MedicineList,
│   │   │   │                          ReminderSchedule, AdherenceTracker, Reports
│   │   │   ├── doctor/              # PatientMonitoring, RiskAlerts
│   │   │   └── admin/               # AdminDashboard, UserManagement
│   │   ├── services/api.js          # Axios instance with auth interceptor
│   │   ├── App.jsx                  # React Router with role-based guards
│   │   └── index.css                # TailwindCSS + custom design system
│   └── vite.config.js               # Vite config with API proxy
│
├── server/                          # Express backend
│   ├── config/db.js                 # MongoDB connection with retry
│   ├── controllers/                 # Business logic for each route
│   ├── middleware/                   # auth, roleGuard, validate, errorHandler
│   ├── models/                      # User, Medicine, AdherenceLog,
│   │                                  RiskAnalysis, CaregiverLink
│   ├── routes/                      # API route definitions
│   ├── services/
│   │   ├── predictionEngine.js      # Rule-based risk scoring algorithm
│   │   ├── reminderScheduler.js     # node-cron dose reminder scheduler
│   │   └── emailService.js          # Email service (stub)
│   ├── utils/                       # Constants, adherence calculator
│   ├── seed/seedData.js             # Demo data seeder
│   └── server.js                    # Express entry point
│
├── .env                             # Environment variables
└── .env.example                     # Template
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| DELETE | `/api/auth/account` | Deactivate account |

### Medicines
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/medicines` | Add medicine |
| GET | `/api/medicines` | Get active medicines |
| GET | `/api/medicines/archived` | Get archived medicines |
| GET | `/api/medicines/:id` | Get single medicine |
| PUT | `/api/medicines/:id` | Update medicine |
| PATCH | `/api/medicines/:id/archive` | Archive medicine |
| DELETE | `/api/medicines/:id` | Delete medicine |

### Adherence
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/adherence/log` | Log dose status |
| GET | `/api/adherence/daily` | Today's adherence |
| GET | `/api/adherence/weekly` | Weekly summary |
| GET | `/api/adherence/monthly` | Monthly calendar |
| GET | `/api/adherence/streak` | Current streak |
| GET | `/api/adherence/score` | Adherence score |

### Reminders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reminders/today` | Today's reminders |

### Risk Analysis
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/risk/score/:userId?` | Get risk score |
| GET | `/api/risk/history/:userId?` | Risk score history |
| POST | `/api/risk/recalculate/:userId?` | Force recalculation |

### Caregiver
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/caregiver/link` | Link to patient |
| GET | `/api/caregiver/patients` | Get linked patients |
| DELETE | `/api/caregiver/link/:id` | Revoke link |

### Doctor
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctor/patients` | All patients |
| GET | `/api/doctor/patient/:id/adherence` | Patient detail |
| GET | `/api/doctor/high-risk` | High-risk patients |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | User list (paginated) |
| PATCH | `/api/admin/users/:id/deactivate` | Deactivate user |
| PATCH | `/api/admin/users/:id/activate` | Activate user |

---

## 🎨 Design

- **Dark mode** with medical-themed teal palette
- **Glassmorphism cards** with backdrop blur
- **Micro-animations**: ring charts, streak flame, pulse badges, fade-ins
- **Inter font** from Google Fonts
- **Fully responsive** sidebar → mobile-friendly layout

---

## 📝 License

MIT
