# Opero — Automation Workflow Dashboard

An interactive, end-to-end automation workflow orchestration web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Motion**.

- **Live Demo:** https://opero-automation.vercel.app
- **Repository:** https://github.com/Aniketuix/Opero

---

## Key Features

- **Full Authentication & Recovery Flow (`/signin`, `/signup`, `/forgot-password`)**
  - Split-screen Sign In & Sign Up with live validation, password visibility toggle, and **Quick Demo Login** for instant portfolio walkthroughs.
  - Multi-step password recovery with 6-digit OTP verification, new password confirmation, and success modal.
  - Animated live workflow preview showcase on desktop and laptop viewports.
- **Analytics Dashboard (`/dashboard`)**
  - Animated KPI summary cards synced live to workflow state (`Active Workflows`, `Automation Triggered`, `Avg Execution Time`, `Success Rate`).
  - Interactive **Workflow Activity Trend** SVG spline chart with day scrubbing (`S`–`S`) and category filtering (`All`, `CRM`, `Ecommerce`).
  - Interactive **Execution Health** segmented donut chart (`Success`, `Delayed`, `Failed`), **Integration Status** quick-reconnect list, and selectable **Recent Workflows** table.
- **Automations & Interactive Workflow Builder (`/automations`, `/automations/builder`)**
  - Quick-start templates (`Zap`, `Table`, `Interface`), live status toggles, row actions (`Open in Builder`, `Run Test Now`, `Duplicate`, `Delete`), and pagination.
  - Interactive dot-grid node canvas with zoom (`75%`–`125%`), undo/redo history, **Testing mode** animated SVG data-flow pulses, **More Action (`⋮`)** context menu (`Rename`, `Duplicate`, `Copy`, `Add trigger`, `Add note`, `Add error handle`, `Delete`), and **Add Action / Add Trigger** modals.
  - 3-tab right-hand inspector (`Setup`, `Integration`, `Testing`) with live `Run Test` simulation and `Workflow Published Successfully!` modal.
- **Integrations, Logs, Team, Pricing & Account**
  - **Integrations (`/integrations`):** 12+ app cards with live toggles, credential inspection, and `+ Add Integration` modal.
  - **Log Activity (`/logs`):** Expandable HTTP/JSON execution trace inspector and real CSV log export.
  - **Team Access (`/team`):** Member invitations (`Add member` modal), role management (`Owner`, `Admin`, `Editor`, `Viewer`), and removal.
  - **Pricing (`/pricing`):** Animated `Monthly` / `Yearly (30% Off)` billing toggle and plan switching.
  - **Profile & Settings (`/profile`, `/settings`):** Editable profile details, region/language settings, webhook security toggles, and persistent **Light / Dark Mode**.
- **Global Productivity Overlays**
  - **Opero AI Drawer:** Interactive prompt cards and conversational assistant that can launch workflows or reconnect integrations.
  - **Notification Drawer:** `All` / `Unread` filtering with deep links across views.
  - **Command Palette (`⌘K` / `Ctrl+K`):** Instant search across pages, workflows, integrations, and theme switching.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript 5
- **UI & Styling:** React 19, Tailwind CSS v4, CSS Design Tokens (Light & Dark themes)
- **Animations:** `motion` (`motion/react`) with `prefers-reduced-motion` support
- **Icons:** `lucide-react` + local SVG/PNG brand assets in `public/assets/`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Deployment

```bash
# Typecheck and build production bundle
npx tsc --noEmit && npm run build

# Start production server locally
npm run start
```

Deployed on **Vercel** with static prerendering across all routes.
