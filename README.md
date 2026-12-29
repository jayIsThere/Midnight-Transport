# MIDNIGHT TRANSPORT — SAP CAP Sound Novel

An interactive text-based sound novel built with SAP Cloud Application Programming Model (CAP) on the backend and React (TypeScript), HTML5 Canvas, and Web Audio API on the frontend.

> Friday, 23:40. One last Transport Request before the weekend.

## Live Demo

* **Playable Game:** https://midnight-transport.onrender.com
* **OData V4 Service Root:** https://midnight-transport.onrender.com/odata/v4/game
* **Analytical View (`EndingStats`):** https://midnight-transport.onrender.com/odata/v4/game/EndingStats

> **Note:** Hosted on Render's free tier. The first request after inactivity may take 30–50 seconds to wake up the server.

## Screenshots

| Gameplay (React + Canvas / CRT UI) | Admin View (SAP Fiori Elements Preview) |
| :---: | :---: |
| ![Gameplay](docs/gameplay.png) | ![Fiori Preview](docs/fiori-preview.png) |

## Architecture

```mermaid
flowchart LR
    UI["React (TypeScript) + Canvas + Web Audio API"] -->|OData V4| CAP["SAP CAP (Node.js)"]
    CAP -->|CDS / CQL| DB[("SQLite (In-Memory / File)")]
    CAP -->|UI Annotations| Fiori["SAP Fiori Elements Preview"]
```

## Key Features

### SAP CAP Backend (`cap-backend/`)
* CDS Data Modeling (`db/schema.cds`):
  * `StoryNodes`: Branching scenario data loaded via CSV.
  * `GameSessions` & `ChoiceLogs`: `Composition of many` relationship to persist player decision history per session.
* OData V4 Custom Actions (`srv/game-service.js`):
  * `selectChoice`: Validates session state, logs transitions to `ChoiceLogs`, and updates session status.
  * `resetSession`: Resets progress to `N01` and clears associated `ChoiceLogs`.
* Analytical View (`EndingStats`): Read-only CDS aggregation view counting reached endings (`GROUP BY current_node_id`).
* Fiori Elements Annotations (`srv/game-service.cds`): Configured `UI.LineItem` and `UI.Facets` to inspect `StoryNodes`, `GameSessions` (with nested `Choice History`), and `EndingStats`.
* Automated Testing (`test/game-service.test.js`): Integration test suite using `@cap-js/cds-test` and Node's built-in test runner (`node --test`).

### React Frontend (`frontend/`)
* Zero-Asset Canvas Backgrounds (`src/SceneBackground.tsx`): Procedural HTML5 Canvas animations reacting to scene context (falling rain, blinking server rack LEDs, scrolling ST22 short dump logs).
* Procedural Audio (`src/audio.ts`): Zero-asset BGM and sound effects (typing ticks, button clicks, glitch alerts) synthesized via the Web Audio API.
* Ending Tracker: Consumes the backend `EndingStats` OData view to display unlocked endings on the title screen.
* Visual Effects (`src/App.css`): Typewriter text rendering, CRT scanline overlay, and CSS glitch shake animations for critical scenes.

## Getting Started

### 1. Run Backend (SAP CAP)
```bash
cd cap-backend
npm install
cds watch
```
* OData Service & Fiori Preview: http://localhost:4004

### 2. Run Automated Tests
```bash
cd cap-backend
npm test
```

### 3. Run Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
* Game Client: http://localhost:5173
