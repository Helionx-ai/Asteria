import json
import os
import sys
import urllib.request
from pathlib import Path


USERNAME = "Helionx"


def load_local_env() -> None:
    env_path = Path(".env.local")
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


load_local_env()


def post(webhook: str, payload: dict) -> None:
    payload["username"] = USERNAME
    request = urllib.request.Request(
        webhook,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "Helionx-Asteria-Actions"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        if response.status >= 300:
            raise RuntimeError(f"Discord webhook returned {response.status}")


def post_with_roadmap(webhook: str, payload: dict) -> None:
    payload["username"] = USERNAME
    image = Path("roadmap.png")
    if not image.exists():
        raise RuntimeError("roadmap.png is missing")
    boundary = "----HelionxAsteriaRoadmap"
    body = (
        f"--{boundary}\r\n"
        "Content-Disposition: form-data; name=\"payload_json\"\r\n\r\n"
        f"{json.dumps(payload)}\r\n"
        f"--{boundary}\r\n"
        "Content-Disposition: form-data; name=\"files[0]\"; filename=\"roadmap.png\"\r\n"
        "Content-Type: image/png\r\n\r\n"
    ).encode("utf-8") + image.read_bytes() + f"\r\n--{boundary}--\r\n".encode("utf-8")
    request = urllib.request.Request(
        webhook,
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}", "User-Agent": "Helionx-Asteria-Actions"},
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
    return os.environ.get(name, "")


def devlog(event: dict) -> tuple[str, dict]:
    repository = os.environ.get("GITHUB_REPOSITORY", "Helionx-ai/Asteria")
    head_commit = event.get("head_commit") or {}
    sha = str(head_commit.get("id") or os.environ.get("GITHUB_SHA", ""))[:12]
    message = head_commit.get("message") or "New push to main"
    url = head_commit.get("url") or f"https://github.com/{repository}/commit/{os.environ.get('GITHUB_SHA', '')}"
    payload = {
        "content": "Asteria development update",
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
        "content": "Asteria release notification",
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
        "content": "Asteria desktop build update",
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
        "content": "Helionx / Asteria community rules and project guidelines",
        "embeds": [{
            "title": "Helionx / Asteria community rules",
            "description": text[:3800],
            "color": 0xFEE75C,
        }]
    }
    if os.environ.get("INCLUDE_ROADMAP") == "true":
        payload["embeds"].append({
            "title": "Asteria roadmap",
            "description": "One-time roadmap overview.",
            "image": {"url": "attachment://roadmap.png"},
            "color": 0x5865F2,
        })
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
    if not webhook:
        print(f"Discord notification skipped: required webhook secret is not configured", file=sys.stderr)
        raise SystemExit(0)
    if event_name == "workflow_dispatch" and os.environ.get("INCLUDE_ROADMAP") == "true":
        post_with_roadmap(webhook, payload)
    else:
        post(webhook, payload)
except Exception as error:
    print(f"Discord notification failed: {error}", file=sys.stderr)
    raise
