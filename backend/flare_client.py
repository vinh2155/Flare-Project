import os
import time
import httpx
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

load_dotenv()


class FlareClient:
    BASE_URL = "https://api.flare.io"

    def __init__(self):
        self.api_key = os.getenv("FLARE_API_KEY", "")
        self.tenant_id = os.getenv("FLARE_TENANT_ID", "")
        self._token: str | None = None
        self._token_expiry: float = 0

    def _ensure_token(self) -> str:
        # Refresh if missing or expiring within 60 seconds
        if self._token and time.time() < self._token_expiry - 60:
            return self._token

        with httpx.Client(timeout=20) as client:
            resp = client.post(
                f"{self.BASE_URL}/tokens/generate",
                headers={"Authorization": self.api_key},
            )
            resp.raise_for_status()

        self._token = resp.json()["token"]
        self._token_expiry = time.time() + 3600
        return self._token

    def _headers(self) -> dict:
        return {
            "Authorization": f"Bearer {self._ensure_token()}",
            "Content-Type": "application/json",
        }

    def _since(self, days: int) -> str:
        return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()

    def get_events(self, days: int = 7) -> list[dict]:
        all_events: list[dict] = []
        from_idx = 0
        page_size = 100

        with httpx.Client(timeout=30) as client:
            while True:
                resp = client.post(
                    f"{self.BASE_URL}/firework/v4/events/tenant/_search",
                    headers=self._headers(),
                    json={
                        "from": from_idx,
                        "size": page_size,
                        "tenant_id": self.tenant_id,
                        "filters": {"start_date": self._since(days)},
                    },
                )
                resp.raise_for_status()
                items = resp.json().get("items", [])
                all_events.extend(items)

                if len(items) < page_size or from_idx >= 400:
                    break
                from_idx += page_size

        return all_events

    def get_credentials(self, days: int = 7) -> list[dict]:
        with httpx.Client(timeout=30) as client:
            resp = client.post(
                f"{self.BASE_URL}/firework/v4/credentials/tenant/_search",
                headers=self._headers(),
                json={
                    "size": 100,
                    "tenant_id": self.tenant_id,
                    "filters": {"start_date": self._since(days)},
                },
            )
            resp.raise_for_status()
        return resp.json().get("items", [])

    def get_activity(self, uid: str) -> dict:
        with httpx.Client(timeout=20) as client:
            resp = client.get(
                f"{self.BASE_URL}/firework/v2/activities/",
                headers=self._headers(),
                params={"uid": uid},
            )
            resp.raise_for_status()
        return resp.json()
