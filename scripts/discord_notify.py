import json
import os
import sys
import urllib.request
from pathlib import Path


def post(webhook: str, payload: dict) -> None:
    request = urllib.request.Request(
        webhook,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "Helionx-Asteria-Actions"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        if response.status >= 300:
            raise RuntimeError(f"Discord webhook returned {response.status}")


def read_event() -> dict:
    path = os.environ.get("GITHUB_EVENT_PATH")
    if not path:
        return {}
    with open(path, encoding="utf-8") as event_file:
        return json.load(event_file)


def required_webhook(name: str) -> str:
    webhook = os.environ.get(name)
    if not webhook:
        raise RuntimeError(f"Missing GitHub repository secret {name}")
    return webhook


def devlog(event: dict) -> tuple[str, dict]:
    repository = os.environ.get("GITHUB_REPOSITORY", "Helionx-ai/Asteria")
    head_commit = event.get("head_commit") or {}
    sha = str(head_commit.get("id") or os.environ.get("GITHUB_SHA", ""))[:12]
    message = head_commit.get("message") or "New push to main"
    url = head_commit.get("url") or f"https://github.com/{repository}/commit/{os.environ.get('GITHUB_SHA', '')}"
    payload = {
        "embeds": [{
            "title": "Asteria development update",
            "description": message[:3500],
            "url": url,
            "color": 0xE99A87,
            "fields": [{"name": "Repository", "value": repository, "inline": True}, {"name": "Commit", "value": sha or "unknown", "inline": True}],
        }]
    }
    return required_webhook("DISCORD_DEVLOG_WEBHOOK"), payload


def release(event: dict) -> tuple[str, dict]:
    release_data = event.get("release") or {}
    title = release_data.get("name") or release_data.get("tag_name") or "Asteria release"
    tag = release_data.get("tag_name") or ""
    body = release_data.get("body") or "A new Asteria release is available."
    payload = {
        "embeds": [{
            "title": title,
            "description": body[:3500],
            "url": release_data.get("html_url") or "",
            "color": 0x5865F2,
            "fields": [{"name": "Tag", "value": tag or "unknown", "inline": True}],
        }]
    }
    return required_webhook("DISCORD_RELEASES_WEBHOOK"), payload


def build_completion(event: dict) -> tuple[str, dict]:
    run = event.get("workflow_run") or {}
    conclusion = run.get("conclusion") or "unknown"
    payload = {
        "embeds": [{
            "title": "Asteria desktop build completed",
            "description": f"Desktop installer workflow concluded: **{conclusion}**.",
            "url": run.get("html_url") or "",
            "color": 0x57F287 if conclusion == "success" else 0xED4245,
            "fields": [{"name": "Branch", "value": run.get("head_branch") or "unknown", "inline": True}],
        }]
    }
    return required_webhook("DISCORD_RELEASES_WEBHOOK"), payload


def rules() -> tuple[str, dict]:
    rules_path = Path("RULES.md")
    text = rules_path.read_text(encoding="utf-8") if rules_path.exists() else "No rules file found."
    payload = {
        "embeds": [{
            "title": "Helionx / Asteria community rules",
            "description": text[:4096],
            "color": 0xFEE75C,
        }]
    }
    return required_webhook("DISCORD_RULES_WEBHOOK"), payload


event_name = os.environ.get("GITHUB_EVENT_NAME")
event = read_event()

try:
    if event_name == "push":
        webhook, payload = devlog(event)
    elif event_name == "release":
        webhook, payload = release(event)
    elif event_name == "workflow_run":
        webhook, payload = build_completion(event)
    elif event_name == "workflow_dispatch":
        webhook, payload = rules()
    else:
        raise RuntimeError(f"Unsupported event: {event_name}")
    post(webhook, payload)
except Exception as error:
    print(f"Discord notification failed: {error}", file=sys.stderr)
    raise
