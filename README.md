# PatientSync — Real-Time Patient Registration System

A responsive, real-time patient registration system built with **Next.js**, **TailwindCSS**, and **Socket.IO**. Patients fill out their details on a mobile-friendly form while staff monitor every entry live — all synchronized instantly, with no page refresh needed.

🔗 **Live App:** https://patient-form-system.vercel.app/
🔗 **Repository:** https://github.com/NichakamonB/patient-form-system

---

## 🚀 Features

- **Patient Form** — Responsive registration form with client + server-side validation
- **Staff Dashboard** — Real-time view of every patient's entry as they type
- **Real-Time Sync** — Instant updates via WebSocket (Socket.IO)
- **Status Tracking** — `Active`, `Inactive`, `Submitted`, `Disconnected` indicators per patient
- **Form Validation** — Required fields, email format, phone number format
- **Progress Tracking** — Live completion percentage per patient
- **Responsive Design** — Optimized for mobile, tablet, and desktop
- **Dark Mode UI** — Clean, clinical-feeling interface with glassmorphism accents

---

## 📋 Tech Stack

| Technology     | Purpose                             |
|----------------|--------------------------------------|
| Next.js 16     | React framework (app router)         |
| TailwindCSS v4 | Styling                              |
| Socket.IO      | Real-time WebSocket communication    |
| Node.js        | Custom server (required for sockets) |

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- npm

### Installation
```bash
git clone https://github.com/NichakamonB/patient-form-system.git
cd patient-form-system
npm install
```

### Running Locally
```bash
npm run dev
```

App will be available at:
- **Home:** http://localhost:3000
- **Patient Form:** http://localhost:3000/patient
- **Staff View:** http://localhost:3000/staff

### Testing Real-Time Sync
1. Open http://localhost:3000/staff in one browser tab
2. Open http://localhost:3000/patient in another tab
3. Start typing in the patient form — data appears on the staff view instantly

---

## 📁 Project Structure

```
patient-form-system/
├── server.js                    # Custom Next.js server + Socket.IO
├── package.json
├── src/
│   ├── app/
│   │   ├── layout.js            # Root layout
│   │   ├── page.js              # Landing page
│   │   ├── globals.css          # Global styles & animations
│   │   ├── patient/
│   │   │   └── page.js          # Patient form page
│   │   └── staff/
│   │       └── page.js          # Staff dashboard page
│   ├── components/
│   │   ├── PatientForm.jsx      # Patient registration form
│   │   ├── StaffDashboard.jsx   # Staff monitoring dashboard
│   │   ├── PatientCard.jsx      # Individual patient card on dashboard
│   │   ├── StatusIndicator.jsx  # Active/Inactive/Submitted badge
│   │   ├── Navbar.jsx           # Navigation bar (EN/TH toggle)
│   │   └── FormField.jsx        # Reusable form field component
│   ├── hooks/
│   │   └── useSocket.js         # Socket.IO React hook
│   └── lib/
│       ├── validation.js        # Form validation utilities
│       └── translations.js      # EN/TH text strings
└── README.md
```

---

## 🎨 Design Decisions

- **Dark Mode by Default** — A calmer, more premium feel suited to a clinical/medical setting.
- **Custom Server (`server.js`)** — Next.js's default deployment model doesn't keep a persistent process alive for WebSockets, so a custom Node server hosts both the Next.js app and the Socket.IO server together.
- **Debounced Updates** — Keystrokes are debounced (300ms) before being emitted, cutting network traffic while keeping the staff view feeling instant.
- **In-Memory Storage** — Patient session data lives in server memory for this demo; no database required. Data resets on server restart.
- **Mobile-First Layout** — Patient form is built mobile-first since patients are expected to fill it in on their own phones; staff dashboard is optimized for wider desktop/tablet screens where multiple patients are monitored at once.

---

## 🧩 Component Architecture

| Component | Responsibility |
|---|---|
| `PatientForm.jsx` | Renders the form, tracks local input state, emits changes over the socket |
| `FormField.jsx` | Reusable labeled input with inline validation error display |
| `useSocket.js` | Establishes and manages the Socket.IO connection, exposes emit/listen helpers |
| `StaffDashboard.jsx` | Subscribes to all patient updates, renders the grid of `PatientCard`s |
| `PatientCard.jsx` | Displays one patient's live-updating fields, progress %, and status |
| `StatusIndicator.jsx` | Pure presentational badge for Active / Inactive / Submitted / Disconnected |
| `Navbar.jsx` | Top navigation with EN/TH language toggle |

---

## 🔄 Real-Time Synchronization Flow

1. Patient opens `/patient` → connects via WebSocket → server assigns a unique Patient ID.
2. As the patient types, form data is emitted to the server (debounced 300ms).
3. The server broadcasts the update → every connected `/staff` client receives and renders it instantly.
4. If the patient stops interacting for **30 seconds**, their status flips to **Inactive**.
5. When the patient submits, status changes to **Submitted**.
6. If the patient's socket disconnects (closes tab, loses connection) before submitting, status changes to **Disconnected**.

---

## 📱 Responsive Design

- **Mobile** (< 640px) — Single-column form, hamburger navigation
- **Tablet** (640–1024px) — Two-column form layout
- **Desktop** (> 1024px) — Full dashboard grid with sidebar-style navigation

---

## 🚢 Deployment

Deployed on **Vercel** at https://patient-form-system.vercel.app/. Real-time sync via Socket.IO is confirmed working in this deployment.

> Note: Vercel's default serverless functions don't keep long-lived processes alive, which normally breaks persistent WebSocket connections. If you fork this project and deploy your own copy, verify that real-time sync still works for your setup — if it doesn't, platforms with a persistent Node process (Railway, Render, Heroku) are safer alternatives for Socket.IO.

---

## ✅ Deliverables Checklist

- [x] Code Repository with setup instructions (this repo)
- [x] Live deployed application
- [x] README with project overview, setup, and feature notes
- [x] Project structure documentation
- [x] Design decisions (responsive, dark mode, custom server)
- [x] Component architecture overview
- [x] Real-time synchronization flow summary
