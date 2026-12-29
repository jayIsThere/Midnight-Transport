# Midnight Transport — SAP CAP Sound Novel Engine

> *"Friday, 23:40. One last Transport Request before the weekend."*

A browser-based interactive sound novel built on **SAP Cloud Application Programming Model (CAP)**, **OData V4**, **React (TypeScript)**, and the **Web Audio API**.

Instead of a standard CRUD list app, this project uses enterprise OData V4 bound actions (`selectChoice`, `resetSession`) and relational data modeling to drive a branching narrative game—complete with an auto-generated **Fiori Elements** preview for managing story nodes.

---

## Architecture

- **Backend (`/cap-backend`):** SAP CAP (Node.js) + SQLite
  - `StoryNodes`: Branching scenario data loaded via CSV.
  - `GameSessions`: Tracks player state (`current_node_id`, `status`) with server-side validation.
  - **OData V4 Bound Actions:** Handles state transitions (`GameService.selectChoice`) and replays (`GameService.resetSession`).
  - **Fiori Preview:** Out-of-the-box admin view via `@UI.LineItem` annotations.
- **Frontend (`/frontend`):** React + TypeScript (Vite)
  - Typewriter text renderer with click-to-skip.
  - Procedural ambient audio engine built with the native **Web Audio API** (no external MP3 assets required).
- **ABAP RAP (`/abap`):** *(Planned)*
  - Designed with a matching data model and action contract to support an ABAP Cloud / RAP backend once the SAP BTP Trial environment resumes service.

---

## Quick Start

You'll need two terminals running concurrently.

### 1. Start the SAP CAP Backend
```bash
cd cap-backend
npm install
cds watch
```
- OData V4 Service & Fiori Preview: `http://localhost:4004`

### 2. Start the React Frontend
```bash
cd frontend
npm install
npm run dev
```
- Game Client: `http://localhost:5173`

---

## Roadmap
- [x] CAP OData V4 service with SQLite & CSV seeding
- [x] Bound actions (`selectChoice`, `resetSession`) with state validation
- [x] React typewriter UI & Web Audio API synth engine
- [ ] Sound effects (SE) for choices and alerts
- [ ] Choice history log & ending collection tracker
- [ ] ABAP RAP backend implementation (pending SAP BTP Trial availability)
