# OrbitGuard 🛰️

**A Space-Debris Collision Avoidance System for Low Earth Orbit (LEO) satellites.**

Built in 24 hours — Problem Statement PS-02.

With LEO becoming increasingly crowded, OrbitGuard ingests public orbital data, propagates satellite and debris trajectories, screens for close approaches, calculates collision probability, and recommends fuel-efficient evasive maneuvers — all visualized live in an interactive 3D dashboard.

---

## What it does

1. **Ingest** — Loads orbital element data (inclination, eccentricity, RAAN, argument of pericenter, mean anomaly, mean motion) for a protected satellite and nearby debris objects, sourced in the same format as CelesTrak's public TLE catalog (which republishes NORAD's tracking data).
2. **Propagate** — A Keplerian orbit propagator computes each object's position over time by solving Kepler's equation for eccentric anomaly.
3. **Screen** — Scans a configurable time window (default 72 hours) at fine time steps, checking every debris object against the protected satellite for close approaches under a 5 km threshold.
4. **Assess** — For each flagged close approach, computes a collision probability using a closed-form Gaussian approximation (Foster's method) based on miss distance, combined hard-body radius, and position uncertainty.
5. **Recommend** — If risk crosses a threshold, calculates a minimal-fuel evasive maneuver using Clohessy-Wiltshire relative motion equations and the Tsiolkovsky rocket equation to estimate the delta-v and fuel cost of an along-track burn.
6. **Visualize** — A live 3D dashboard shows Earth, the protected satellite's orbit, nearby debris, and a risk-ranked table of active conjunctions, updated in real time over WebSocket.

---

## Tech stack

**Backend** — Java 17, Spring Boot 3, H2 in-memory database, Spring WebSocket (STOMP/SockJS), Maven

**Frontend** — React + Vite, TypeScript, Tailwind CSS, Three.js (via @react-three/fiber) for 3D orbit visualization, Recharts for the risk timeline

---

## Architecture

```
Orbital element data (mock / TLE-style)
        │
        ▼
TleIngestService  →  H2 database (tracked objects)
        │
        ▼
PropagationService (Keplerian propagator)
        │
        ▼
ConjunctionScreeningService — pairwise close-approach detection
        │
        ▼
CollisionProbabilityService — Foster's method Pc calculation
        │
        ▼
ManeuverService — Clohessy-Wiltshire minimal delta-v burn
        │
        ├──► REST API (/api/objects, /api/conjunctions, /api/maneuvers)
        │
        └──► WebSocket (/topic/conjunctions) — live risk updates
                 │
                 ▼
        React frontend
        ├── 3D Earth scene with orbit tracks and debris markers
        ├── Collision risk dashboard (sorted by probability)
        ├── Probability timeline chart
        └── Maneuver detail panel
```

---

## Running it locally

### Backend
```bash
cd orbitguard-backend
mvn spring-boot:run
```
Runs on `http://localhost:8080`. Uses an in-memory H2 database, so no external database setup is needed.

### Frontend
```bash
cd orbitguard-frontend
npm install
npm run dev
```
Runs on `http://localhost:5173` (or the next available port).

### Load demo data
Once the backend is running, load the mock dataset and run an initial screening:
```bash
curl -X POST http://localhost:8080/api/ingest/mock
curl -X POST http://localhost:8080/api/conjunctions/screen
```
Or just click **"Screen Now"** in the dashboard UI.

---

## API reference

| Purpose | Method | Path |
|---|---|---|
| Load mock orbital data | POST | `/api/ingest/mock` |
| List all tracked objects | GET | `/api/objects` |
| Get one object's trajectory | GET | `/api/objects/{id}/trajectory` |
| Run conjunction screening | POST | `/api/conjunctions/screen` |
| List all conjunction events | GET | `/api/conjunctions` |
| Plan a maneuver for a conjunction | POST | `/api/maneuvers/plan/{conjunctionId}` |
| Approve a maneuver | POST | `/api/maneuvers/{id}/approve` |

---

## Known simplifications

Built for a 24-hour hackathon — a few deliberate tradeoffs, documented here rather than hidden:

- **Collision probability** uses a simplified Gaussian miss-distance approximation instead of full 3D position-covariance propagation, which is what operational systems like NASA's CARA use.
- **Orbit propagation** uses a two-body Keplerian model rather than full SGP4 (which accounts for atmospheric drag, J2 perturbation, etc.), so accuracy degrades over multi-day windows.
- **Demo data** uses hand-crafted orbital elements designed to produce a guaranteed close approach for demonstration purposes, rather than live-fetched TLE data.

---

## Team

Built by **Potato Coders**, August 2026.
