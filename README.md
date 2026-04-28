# 🧠 NeuroTwin AI — Logistics Digital Twin Platform

> **AI-powered logistics intelligence** that visualizes, predicts, and optimizes supply chain operations across Europe in real-time.

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Visit-blue?style=for-the-badge)](https://neurotwin-ai.vercel.app)
[![Demo Video](https://img.shields.io/badge/🎥_Demo_Video-Watch-red?style=for-the-badge)](https://youtu.be/YOUR_VIDEO_ID)

![NeuroTwin AI Banner](https://img.shields.io/badge/NeuroTwin_AI-v1.0-gradient?style=for-the-badge&logo=react&logoColor=white&color=0f172a)

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Solution](#-solution)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Screenshots](#-screenshots)
- [API Endpoints](#-api-endpoints)
- [Team](#-team)

---

## 🎯 Problem Statement

European logistics networks face **€50B+ in annual losses** due to:
- Unpredictable disruptions (weather, geopolitical, infrastructure failures)
- Lack of real-time visibility across multi-modal supply chains
- Reactive instead of proactive decision-making
- No unified platform to simulate "what-if" scenarios before committing resources

## 💡 Solution

**NeuroTwin AI** creates a **Digital Twin** of the European logistics network — a live, interactive mirror of the physical supply chain that enables:

1. **Real-time Monitoring** — Track every shipment across the continent on an interactive map
2. **AI-Powered Risk Detection** — Automatically identify and alert on disruptions before they cascade
3. **Intelligent Explanations** — Get AI-generated plain-language explanations of why delays occur
4. **Route Optimization** — Compare original vs. optimized routes with cost/time/risk tradeoffs
5. **Simulation Engine** — Run "what-if" scenarios to test decisions before executing them
6. **Analytics Dashboard** — Monitor KPIs, trends, and fleet-wide health at a glance

---

## ✨ Features

### 🗺️ Interactive Digital Twin Map
- Live shipment tracking with animated markers
- Risk zone visualization with dynamic overlays
- City hub nodes with real-time connectivity
- Route polylines with risk-level color coding
- Click-to-inspect shipments with fly-to animations

### 🤖 AI Disruption Explainer
- Natural language explanations for shipment delays
- Confidence-scored risk factors
- Actionable recommendations per shipment
- Root cause analysis with contributing factors

### 🔀 Route Optimization Engine
- Multi-criteria optimization (cost, time, risk)
- Side-by-side comparison of original vs. optimized routes
- One-click route application with live map preview
- Distance, ETA, and risk score differentials

### 🧪 Simulation Engine
- "What-if" scenario testing
- Before/after comparison metrics
- Cost savings and delay reduction estimates
- Risk score improvement analysis

### 📊 Analytics Dashboard
- Real-time KPI cards (active shipments, risk levels, on-time rate)
- Shipment status distribution (Chart.js doughnut)
- Risk level breakdown visualization
- Alert severity analysis

### 🚨 Smart Alerts System
- Severity-coded alerts (Critical, Warning, Info)
- One-click alert-to-map navigation
- Alert dismissal with dashboard refresh
- Location-aware alert grouping

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 8, Leaflet, Chart.js |
| **Backend** | Node.js, Express 5 |
| **Database** | PostgreSQL |
| **Maps** | Leaflet + React-Leaflet |
| **Charts** | Chart.js + react-chartjs-2 |
| **Icons** | Lucide React |
| **Styling** | Custom CSS with CSS Variables (Dark Theme) |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────┐ │
│  │ Map View │ │ Panels   │ │ Dashboard Analytics  │ │
│  │ (Leaflet)│ │ (AI/Opt) │ │ (Chart.js)           │ │
│  └──────────┘ └──────────┘ └──────────────────────┘ │
└──────────────────────┬──────────────────────────────┘
                       │ REST API
┌──────────────────────┴──────────────────────────────┐
│                Express.js Backend                    │
│  ┌────────┐ ┌──────┐ ┌──────┐ ┌────────┐ ┌───────┐ │
│  │ AI     │ │ Risk │ │ Opt  │ │ Sim    │ │ Alert │ │
│  │ Engine │ │ Det  │ │ Eng  │ │ Engine │ │ Mgr   │ │
│  └────────┘ └──────┘ └──────┘ └────────┘ └───────┘ │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────┐
│              PostgreSQL Database                     │
│  cities · routes · shipments · alerts · simulations  │
└─────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ 
- **PostgreSQL** 14+
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone https://github.com/sahilshaikh1101/expense-management.git
cd expense-management
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create a `.env` file in the root directory:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=neurotwin
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3001
```

### 4. Setup Database

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE neurotwin;"

# Run schema and seed data
npm run seed
```

### 5. Start the Application

```bash
# Start both backend & frontend concurrently
npm run fulldev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

---

## 📸 Screenshots

| Dashboard & Map View | AI Explainer & Optimization |
|---|---|
| Interactive map with live shipment tracking | AI-powered disruption analysis |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check + DB status |
| `GET` | `/api/cities` | List all hub cities |
| `GET` | `/api/shipments` | List all shipments |
| `PATCH` | `/api/shipments/:id` | Update shipment |
| `GET` | `/api/routes` | List all routes |
| `GET` | `/api/routes/:id/alternatives` | Get alternative routes |
| `GET` | `/api/alerts` | List active alerts |
| `POST` | `/api/alerts` | Create new alert |
| `PATCH` | `/api/alerts/:id/dismiss` | Dismiss an alert |
| `GET` | `/api/risk/detect/:shipmentId` | Run risk detection |
| `GET` | `/api/risk/zones` | List risk zones |
| `GET` | `/api/ai/explain/:shipmentId` | AI disruption explanation |
| `GET` | `/api/optimize/:shipmentId` | Get optimization options |
| `POST` | `/api/optimize/:shipmentId/apply` | Apply optimized route |
| `POST` | `/api/simulate/:shipmentId` | Run simulation |
| `GET` | `/api/dashboard/metrics` | Dashboard KPIs |

---

## 👨‍💻 Team

| Name | Role |
|------|------|
| **Mohammad Sahil Shaikh** | Full Stack Developer |

---

## 📄 License

This project is licensed under the MIT License.

---

<p align="center">
  Built with ❤️ for smarter logistics
</p>
