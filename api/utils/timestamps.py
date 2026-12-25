from datetime import UTC, datetime


def parse_timestamp(value: str) -> datetime:
    normalized = value.replace("\u202f", " ").strip()

    try:
        parsed = datetime.fromisoformat(normalized.replace("Z", "+00:00"))
        if parsed.tzinfo is not None:
            return parsed.astimezone(UTC).replace(tzinfo=None)
        return parsed
    except ValueError:
        pass

    try:
        return datetime.strptime(normalized, "%b %d, %Y at %I:%M %p")
    except ValueError as exc:
        raise ValueError(
            "timestamp must be ISO 8601 or iPhone format like 'Jun 23, 2026 at 6:09 PM'"
        ) from exc


def to_iso8601(value: datetime) -> str:
    return value.replace(tzinfo=UTC).isoformat().replace("+00:00", "Z")
