import json
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from claude_client import generate_digest
from flare_client import FlareClient

load_dotenv()

MOCK_MODE: bool = os.getenv("MOCK_MODE", "false").lower() == "true"
CACHE_TTL: int = 3600  # seconds

app = FastAPI(title="Flare Executive Digest API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory cache ──────────────────────────────────────────────────────────
_cache: dict = {"digest": None, "raw_events": None, "updated_at": 0.0}


def _cache_valid() -> bool:
    return bool(_cache["digest"]) and (time.time() - _cache["updated_at"] < CACHE_TTL)


def _load_mock_events() -> list[dict]:
    mock_path = Path(__file__).parent / "mock_events.json"
    with open(mock_path) as f:
        return json.load(f)


def _fetch_events() -> list[dict]:
    if MOCK_MODE:
        return _load_mock_events()

    client = FlareClient()
    events = client.get_events(days=7)
    creds = client.get_credentials(days=7)
    return events + creds


def _refresh() -> tuple[dict, list]:
    events = _fetch_events()
    digest = generate_digest(events)
    _cache["digest"] = digest
    _cache["raw_events"] = events
    _cache["updated_at"] = time.time()
    return digest, events


# ── Routes ───────────────────────────────────────────────────────────────────

@app.get("/api/digest")
def get_digest():
    if not _cache_valid():
        try:
            _refresh()
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Data fetch failed: {e}")

    return {
        **_cache["digest"],
        "last_updated": _cache["updated_at"],
        "event_count": len(_cache["raw_events"] or []),
        "mock_mode": MOCK_MODE,
    }


@app.get("/api/raw-events")
def get_raw_events():
    if not _cache_valid():
        try:
            _refresh()
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Data fetch failed: {e}")

    return {
        "events": _cache["raw_events"],
        "count": len(_cache["raw_events"] or []),
        "mock_mode": MOCK_MODE,
    }


@app.post("/api/refresh")
def force_refresh():
    _cache["updated_at"] = 0  # invalidate
    try:
        _, events = _refresh()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Refresh failed: {e}")

    return {"success": True, "event_count": len(events), "mock_mode": MOCK_MODE}


@app.get("/health")
def health():
    return {"status": "ok", "mock_mode": MOCK_MODE}
