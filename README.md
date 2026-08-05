# PatientSync — Real-Time Patient Registration System

A modern, real-time patient registration system built with **Next.js**, **TailwindCSS**, and **Pusher**. Patients fill out registration forms while staff monitors entries live — all synchronized instantly. Designed for high compatibility with modern serverless hosting platforms like Vercel and Netlify.

---

## 🚀 Features

- **Patient Form** — Multi-section form with smart client-side validation
- **Staff Dashboard** — Live monitoring dashboard of active registrations
- **Real-Time Sync** — Serverless-friendly instant synchronization via Pusher
- **Status Indicators** — Real-time tracking of patient status:
  - 🟢 **Active**: Actively typing or interacting with the form
  - 🔵 **Submitted**: Successfully completed and sent the registration
  - ⚫ **Inactive**: No interaction for more than 30 seconds (auto-detected client-side idle timer)
  - 🔴 **Disconnected**: Closed the registration window without submitting
- **Progress Tracking** — Live completion percentage calculated per field as patient types
- **Responsive Layout** — Responsive breakpoints tailored for Mobile, Tablet, and Desktop viewports
- **Premium Light Mode UI** — Clean white theme with Teal/Indigo palette, smooth micro-animations
- **Bilingual Support** — Full English / Thai language toggle on the Navbar

---

## 📋 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Next.js 16 (App Router)** | Web Application Framework & Serverless API Routes |
| **TailwindCSS v4** | CSS-in-JS style system with inline theme tokens |
| **Pusher Channels** | Cloud-based PubSub real-time communication |
| **Pusher-JS SDK** | Client-side real-time event subscription |

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- npm
- A free **Pusher** account (Sign up at [pusher.com](https://pusher.com) - no credit card required)

### 1. Installation

```bash
# Clone the repository
git clone <repo-url>
cd patient-form-system

# Install dependencies
npm install
```

### 2. Configure Environment Variables
Duplicate `.env.example` as `.env.local` and paste your Pusher credentials:

```bash
# Client-side (Public)
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_pusher_cluster

# Server-side (Private)
PUSHER_APP_ID=your_pusher_app_id
PUSHER_SECRET=your_pusher_secret
```

### 3. Running Locally

```bash
# Start the development server
npm run dev
```

Open your browser to:
- **Home**: `http://localhost:3000`
- **Patient Form**: `http://localhost:3000/patient`
- **Staff Dashboard**: `http://localhost:3000/staff`

---

## 📁 Project Structure

```
patient-form-system/
├── package.json
├── .env.example
├── .env.local
├── src/
│   ├── app/
│   │   ├── layout.js            # Root layout containing Navbar & global font setup
│   │   ├── page.js              # Landing page
│   │   ├── globals.css          # Theme configs, transitions, and custom animations
│   │   ├── patient/
│   │   │   └── page.js          # Patient Form page container
│   │   ├── staff/
│   │   │   └── page.js          # Staff Dashboard page container
│   │   └── api/
│   │       └── realtime/
│   │           └── route.js      # Serverless route handling Pusher trigger events
│   ├── components/
│   │   ├── Navbar.jsx           # Global sticky navigation with hamburger menu
│   │   ├── FormField.jsx        # Reusable input field with validation error UI
│   │   ├── StatusIndicator.jsx  # Status badge component with green pulse animation
│   │   ├── PatientForm.jsx      # Main form component managing client-side events
│   │   ├── PatientCard.jsx      # Expandable card displaying patient's typed data
│   │   └── StaffDashboard.jsx   # Dashboard displaying stats, search, & filter controls
│   ├── hooks/
│   │   └── useSocket.js         # Real-time state wrapper hook using Pusher client
│   └── lib/
│       └── validation.js        # Validation rules (email, phone, required fields)
└── README.md
```

---

## 🏛️ Component Architecture & Purposes

### 1. `Navbar`
- **Purpose**: Provides app navigation and brand identity across pages.
- **Details**: Built with responsive layouts, converting inline links to an animated mobile hamburger overlay on smaller screens. Includes active link indicators.

### 2. `FormField`
- **Purpose**: Reusable input component representing text, email, select, date, and textarea types.
- **Details**: Manages active focus animations and slide-in red error highlights for validation failures. Highly accessible using standard labels and IDs.

### 3. `StatusIndicator`
- **Purpose**: Displays the real-time interaction state of a patient.
- **Details**: Renders badge states (`Active`, `Submitted`, `Inactive`, `Disconnected`) dynamically utilizing emerald (pulse), blue, gray, and red colors.

### 4. `PatientForm`
- **Purpose**: Renders the multi-section registration form for patients.
- **Details**: 
  - Collects inputs across 4 groups (Personal, Contact, Preferences, Emergency).
  - Emits data via `useSocket` (debounced 300ms) to ensure lightweight traffic.
  - Runs a 30-second idle timer that resets on every keystroke; fires `patient:inactive` if patient stops interacting.
  - Controls validation rules before allowing submissions.

### 5. `PatientCard`
- **Purpose**: Displays a summary of a single patient's live progress for staff.
- **Details**: Features a SVG completion ring and an expandable detailed panel listing all fields filled out by the patient in real-time. Automatically truncates long IDs on mobile.

### 6. `StaffDashboard`
- **Purpose**: Main administrative monitoring dashboard.
- **Details**: Displays summary statistics cards, real-time filtering (all/active/submitted/inactive), search bars, and handles list updates received from the real-time event pipeline.

---

## 🎨 Design Decisions

- **Premium Light Mode Palette** — Uses a curated Teal (`#0D9488`) + Indigo (`#4F46E5`) palette on a snow-white (`#FAFBFC`) background, providing a clean, professional medical UI with high readability.
- **TailwindCSS v4 Theme Integration** — Extended inline variables inside `globals.css` to manage custom keyframe animations (`fade-in`, `slide-down`, `pulse-slow`).
- **Stateless Serverless Compatibility** — Refactored from stateful WebSockets (Socket.IO) to Pusher + Next.js App Router API endpoints to enable seamless deployment on serverless platforms.
- **Client-Side Debouncing** — Keypress emissions are debounced (300ms) to prevent hitting Pusher message volume limits while keeping the synchronization feeling instantaneous.
- **Idle Detection** — A 30-second client-side timer resets on each field interaction. If no activity is detected, the patient is automatically marked **Inactive** on the Staff Dashboard.
- **Tab Close Detection** — Uses `navigator.sendBeacon` on the `beforeunload` event to reliably notify the server when a patient closes their browser tab, marking them as **Disconnected**.
- **Bilingual UI (EN/TH)** — A `LanguageContext` provider wraps the app with a full translation dictionary, toggled via a Navbar button.

---

## 🔄 Real-Time Synchronization Flow

```
[Patient Form Page]                     [Next.js API Route]                   [Staff Dashboard]
       |                                       |                                      |
       |--- 1. Input Debounced (300ms) ------->|                                      |
       |    (POST to /api/realtime)            |                                      |
       |                                       |--- 2. Trigger Pusher Event --------->|
       |                                       |    (Channel: patient-channel)        |
       |                                       |    (Event: patient:updated)          |
       |                                       |                                      |--- 3. Update React State
       |                                       |                                      |    (Live render on screen)
```

---

## 🚢 Deployment

### Deploying to Vercel or Netlify (Recommended)

Because the project is built on standard Next.js App Router and utilizes Pusher's serverless pub-sub model, it can be deployed on standard serverless architectures:

1. Push your repository to **GitHub**.
2. Connect the repository to **Vercel** or **Netlify**.
3. Configure the environment variables (`NEXT_PUBLIC_PUSHER_KEY`, `NEXT_PUBLIC_PUSHER_CLUSTER`, `PUSHER_APP_ID`, `PUSHER_SECRET`) in your hosting dashboard.
4. Deploy! The application will compile and be online instantly.
