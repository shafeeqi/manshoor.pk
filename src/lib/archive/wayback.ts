/**
 * Attempts to archive an external citation URL in the Internet Archive Wayback Machine
 * (`web.archive.org/save/<url>`). Times out gracefully so evidence submission is never blocked
 * when offline or when Wayback rate-limits.
 */
export async function saveUrlToWayback(
  url: string,
  timeoutMs = 7000
): Promise<{ archivedUrl: string | null; attempted: boolean; note: string }> {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return { archivedUrl: null, attempted: false, note: "Invalid HTTP(S) URL." };
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname.endsWith(".local")
    ) {
      return { archivedUrl: null, attempted: false, note: "Local URLs cannot be archived." };
    }
  } catch {
    return { archivedUrl: null, attempted: false, note: "Malformed URL." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`https://web.archive.org/save/${trimmed}`, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "User-Agent": "manshoor.pk-civic-archiver/1.0 (+https://manshoor.pk)",
      },
    });

    const location = res.headers.get("content-location") || res.headers.get("location");
    if (location) {
      const archivedUrl = location.startsWith("http")
        ? location
        : `https://web.archive.org${location.startsWith("/") ? "" : "/"}${location}`;
      return { archivedUrl, attempted: true, note: "Archived via Wayback Machine." };
    }

    if (res.ok) {
      return {
        archivedUrl: `https://web.archive.org/web/*/${trimmed}`,
        attempted: true,
        note: "Snapshot queued on Wayback Machine.",
      };
    }

    return {
      archivedUrl: null,
      attempted: true,
      note: `Wayback returned HTTP ${res.status}; cite original URL and attach screenshot/PDF if needed.`,
    };
  } catch {
    return {
      archivedUrl: null,
      attempted: true,
      note: "Wayback Machine unreachable or timed out; evidence saved with original URL.",
    };
  } finally {
    clearTimeout(timer);
  }
}
