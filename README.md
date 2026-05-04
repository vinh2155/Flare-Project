# Flare Executive Digest

A weekly threat exposure briefing tool that pulls raw security events from the [Flare](https://flare.io) API and transforms them into clean, non-technical reports for CISOs, VPs, and board members — powered by Claude AI.

---

## The Problem This Solves

Flare's platform is built for security analysts. It surfaces credential leaks, stealer logs, ransomware mentions, and dark web activity with technical precision — but that data is nearly impossible for a non-technical executive to interpret.

Security teams end up spending hours each week manually translating findings into slide decks. Executives make budget and risk decisions without real visibility into their actual threat exposure.

**Flare Executive Digest** automates the translation layer: raw Flare events go in, a board-ready weekly briefing comes out.

---

## Features

| Feature | Description |
|---|---|
| **Risk Score (0–100)** | Color-coded gauge calculated from event severity and volume |
| **Plain-English Summary** | 3–5 bullets written for someone with zero security background |
| **Executive Narrative** | 2–3 sentence paragraph suitable for reading at a board meeting |
| **Top Threats Table** | Each threat explained: what happened, business impact, action needed |
| **7-Day Trend Chart** | Event volume by day, peak days highlighted in red |
| **Raw Events Toggle** | Collapsible JSON viewer for analysts who need the full data |
| **1-Hour Cache** | Results cached to avoid rate-limiting the Flare API |
| **Mock Mode** | Run fully without a Flare API key using realistic fake data |

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+

### 1. Clone and configure

```bash
cd flare-executive-digest
cp .env.example .env
```

Edit `.env`:
```env
FLARE_API_KEY=your_flare_api_key
FLARE_TENANT_ID=your_tenant_id
ANTHROPIC_API_KEY=your_anthropic_key
MOCK_MODE=true   # set to false once you have a real Flare key
```

### 2. Install dependencies

```bash
# Using Make (Linux/Mac/Git Bash)
make install

# Or manually:
cd backend && pip install -r requirements.txt
cd frontend && npm install
```

### 3. Run

```bash
# Option A — Make (parallel, recommended on Linux/Mac)
make dev

# Option B — Python launcher (cross-platform, works on Windows)
python start.py
```

Then open **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/digest` | Full digest (cached 1h) |
| `GET` | `/api/raw-events` | Raw Flare events JSON |
| `POST` | `/api/refresh` | Force cache invalidation + re-fetch |
| `GET` | `/health` | Backend health check |

---

## Architecture

```
┌─────────────────────────────────────────┐
│  React Frontend (Vite + Tailwind)        │
│  - Risk Score Gauge                      │
│  - Plain-English Summary                 │
│  - Threats Table                         │
│  - Recharts Trend Chart                  │
│  - Raw Events Toggle                     │
└─────────────┬───────────────────────────┘
              │ /api/*  (proxied)
┌─────────────▼───────────────────────────┐
│  FastAPI Backend                         │
│  - 1-hour in-memory cache               │
│  - Token auto-refresh (Flare auth)      │
└──────┬───────────────┬───────────────────┘
       │               │
┌──────▼──────┐  ┌─────▼──────────────────┐
│  Flare API  │  │  Claude API (Sonnet)    │
│  /events    │  │  Raw JSON → Executive  │
│  /creds     │  │  language              │
└─────────────┘  └────────────────────────┘
```

---

## Mock Data

The `backend/mock_events.json` contains 20 realistic events for a fictional company **Meridian Financial Group**, covering:

- Leaked corporate credentials (BreachForums, Telegram)
- Infostealer logs (RedLine, Lumma, LummaC2) — including a CFO and CEO machine compromise
- Ransomware leak site mention (LockBit 4.0)
- Dark web forum posts offering to sell network access
- Exposed AWS keys and database connection strings on GitHub
- Third-party vendor breach (DocuSign)
- Active phishing kit targeting company SSO

---

## Product Rationale

### Why executive reporting is a gap in Flare's current offering

Flare is excellent at what it does — finding your organization's data in places it shouldn't be. But the product experience is designed entirely around the security analyst workflow: search, filter, triage, investigate.

There is no native mechanism for generating a weekly report a CEO could read in three minutes.

This creates a structural problem:

1. **Time cost**: Security teams spend hours translating findings into executive-readable formats before every leadership or board meeting.

2. **Signal loss**: In the translation process, critical context gets dropped or diluted. A "leaked credential" becomes "we had a minor security event."

3. **Budget disconnection**: Executives who don't understand the actual threat landscape tend to underinvest in security — until something breaks.

Flare Executive Digest closes this gap by sitting between Flare's raw data and the executive audience. The AI layer (Claude) ensures the translation is not just readable, but calibrated to business impact and actionability.

This is a natural extension of Flare's product suite — one that could increase renewal rates, expand the buyer persona beyond the security team, and create a new touchpoint with the C-suite audience that ultimately controls security budgets.
