import os
import json
import re
from datetime import datetime, timedelta, timezone

from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

_client = OpenAI(
    api_key=os.getenv("OPENROUTER_API_KEY", ""),
    base_url="https://openrouter.ai/api/v1",
)

_SYSTEM_PROMPT = (
    "You are a cybersecurity advisor writing a weekly threat briefing for a "
    "non-technical executive (CEO or board member). Your job is to translate "
    "technical security alerts into clear business risk language. Always focus "
    "on: what happened, what is the business impact, and what action is needed. "
    "Be concise, factual, and avoid jargon. Never use technical terms without "
    "explaining them in plain language."
)


def _build_daily_counts(events: list[dict]) -> dict[str, int]:
    today = datetime.now(timezone.utc).date()
    counts: dict[str, int] = {}
    for i in range(7):
        counts[(today - timedelta(days=i)).isoformat()] = 0

    for ev in events:
        ts = ev.get("created_at") or ev.get("timestamp") or ev.get("date", "")
        if ts and len(ts) >= 10:
            day = ts[:10]
            if day in counts:
                counts[day] += 1

    return dict(sorted(counts.items()))


def generate_digest(events: list[dict]) -> dict:
    if not events:
        return {
            "risk_score": 0,
            "risk_level": "low",
            "summary_bullets": ["No threat events detected in the past 7 days."],
            "threats": [],
            "executive_narrative": (
                "No significant threats were detected this week. "
                "Your security posture remains stable. Continue routine monitoring."
            ),
            "daily_counts": _build_daily_counts([]),
        }

    sample = events[:60]
    events_json = json.dumps(sample, indent=2)

    user_prompt = f"""The following are raw security events detected in our organization over the past 7 days:

{events_json}

Analyze these events and return ONLY a valid JSON object with this exact structure — no markdown, no explanation:
{{
  "risk_score": <integer 0-100>,
  "risk_level": "<low|medium|high|critical>",
  "summary_bullets": ["<3-5 plain-English bullet points a CEO would understand>"],
  "threats": [
    {{
      "type": "<short threat category label>",
      "severity": "<Low|Medium|High|Critical>",
      "plain_english": "<what this means in business terms, 1-2 sentences>",
      "action": "<specific recommended action, 1 sentence>"
    }}
  ],
  "executive_narrative": "<2-3 sentence paragraph suitable for reading aloud at a board meeting>"
}}"""

    response = _client.chat.completions.create(
        model="anthropic/claude-sonnet-4-5",
        messages=[
            {"role": "system", "content": _SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
    )

    raw = response.choices[0].message.content.strip()

    # Strip markdown code fences if the model wrapped the response
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    result = json.loads(raw)
    result["daily_counts"] = _build_daily_counts(events)
    return result
