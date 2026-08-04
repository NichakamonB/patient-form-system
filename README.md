# PatientSync — Real-Time Patient Registration System

A modern, real-time patient registration system built with **Next.js**, **TailwindCSS**, and **Socket.IO**. Patients fill out forms while staff monitors entries live — all synchronized instantly via WebSocket.

## 🚀 Features

- **Patient Form** — Responsive registration form with validation
- **Staff Dashboard** — Real-time monitoring of all patient entries
- **Real-Time Sync** — Instant updates via WebSocket (Socket.IO)
- **Status Tracking** — Active, Submitted, Inactive, Disconnected states
- **Form Validation** — Required fields, email, phone number validation
- **Progress Tracking** — Live completion percentage
- **Responsive Design** — Works on mobile, tablet, and desktop
- **Dark Mode** — Premium dark UI with glassmorphism effects

## 📋 Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 16 | React framework |
| TailwindCSS v4 | Styling |
| Socket.IO | Real-time WebSocket communication |
| Node.js | Custom server |

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd patient-form-system

# Install dependencies
npm install
```

### Running Locally

```bash
# Start the development server
npm run dev
```

The app will be available at:
- **Home**: http://localhost:3000
- **Patient Form**: http://localhost:3000/patient
- **Staff View**: http://localhost:3000/staff

### Testing Real-Time Sync

1. Open http://localhost:3000/staff in one browser tab
2. Open http://localhost:3000/patient in another tab
3. Start typing in the patient form — watch data appear in real-time on the staff view!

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
│   │   ├── PatientCard.jsx      # Individual patient card
│   │   ├── StatusIndicator.jsx  # Status badge component
│   │   ├── Navbar.jsx           # Navigation bar
│   │   └── FormField.jsx        # Reusable form field
│   ├── hooks/
│   │   └── useSocket.js         # Socket.IO React hook
│   └── lib/
│       └── validation.js        # Form validation utilities
└── README.md
```

## 🎨 Design Decisions

- **Dark Mode by Default** — Modern, premium feel suitable for medical/clinical environments
- **TailwindCSS v4** — CSS-based configuration for better performance
- **Custom Server** — Required for Socket.IO integration with Next.js
- **In-Memory Storage** — Patient data stored in server memory (no database required for demo)
- **Debounced Updates** — Form changes are debounced (300ms) to reduce network traffic
- **30s Inactivity Timeout** — Patients are marked inactive after 30 seconds of no activity

## 🔄 Real-Time Synchronization Flow

1. Patient opens form → connects via WebSocket → assigned unique Patient ID
2. As patient types → form data emitted to server (debounced 300ms)
3. Server broadcasts update → Staff view receives and displays in real-time
4. Patient stops typing for 30s → status changes to "Inactive"
5. Patient submits form → status changes to "Submitted"
6. Patient disconnects → status changes to "Disconnected"

## 📱 Responsive Design

- **Mobile** (< 640px): Single column layout, hamburger navigation
- **Tablet** (640-1024px): Two column form layout
- **Desktop** (> 1024px): Full layout with sidebar-like navigation

## 🚢 Deployment

Since this app uses WebSockets (Socket.IO), it requires a server that supports persistent connections. Recommended platforms:

- **Railway** — `railway up`
- **Render** — Connect GitHub repo, set build command to `npm run build`, start command to `npm start`
- **Heroku** — `heroku create && git push heroku main`

> ⚠️ **Note**: Vercel does not support WebSocket connections. Use the platforms listed above.
