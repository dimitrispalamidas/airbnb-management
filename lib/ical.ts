import "server-only";

import nodeIcal, { type CalendarComponent } from "node-ical";
import { createEvents, type EventAttributes } from "ics";

export type ParsedICalEvent = {
  uid: string;
  start: Date;
  end: Date;
  summary: string | null;
};

export type FetchICalResult =
  | { ok: true; events: ParsedICalEvent[] }
  | { ok: false; error: string };

const DEFAULT_TIMEOUT_MS = 15_000;

export async function fetchAndParseICal(
  url: string,
  init?: { timeoutMs?: number },
): Promise<FetchICalResult> {
  const timeoutMs = init?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "text/calendar" },
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const text = await res.text();
    if (!text || !text.includes("BEGIN:VCALENDAR")) {
      return { ok: false, error: "Not an iCalendar feed" };
    }
    const data = nodeIcal.sync.parseICS(text);
    const events: ParsedICalEvent[] = [];
    for (const item of Object.values(data) as CalendarComponent[]) {
      if (item.type !== "VEVENT") continue;
      const uid = (item.uid as string | undefined) ?? "";
      const start = item.start instanceof Date ? item.start : null;
      const end = item.end instanceof Date ? item.end : null;
      if (!uid || !start || !end) continue;
      events.push({
        uid,
        start,
        end,
        summary: ((item.summary as string | undefined) ?? null) || null,
      });
    }
    return { ok: true, events };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Fetch failed";
    return { ok: false, error: message };
  } finally {
    clearTimeout(timer);
  }
}

export type ExportableBlock = {
  uid: string;
  start_date: string;
  end_date: string;
  summary?: string | null;
};

export function buildICalFeed(opts: {
  propertyName: string;
  blocks: ExportableBlock[];
  prodId?: string;
}): string {
  const { propertyName, blocks } = opts;
  const prodId = opts.prodId ?? "-//Messinian Stays//Property Calendar 1.0//EN";

  const events: EventAttributes[] = blocks.map((b) => {
    const start = parseDateOnly(b.start_date);
    const end = parseDateOnly(b.end_date);
    return {
      uid: b.uid,
      productId: prodId,
      start: [start.year, start.month, start.day],
      end: [end.year, end.month, end.day],
      title: b.summary || `${propertyName} — Reserved`,
      status: "CONFIRMED",
      busyStatus: "BUSY",
      transp: "OPAQUE",
    } satisfies EventAttributes;
  });

  if (events.length === 0) {
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      `PRODID:${prodId}`,
      "CALSCALE:GREGORIAN",
      `X-WR-CALNAME:${escapeText(propertyName)}`,
      "END:VCALENDAR",
      "",
    ].join("\r\n");
  }

  const { error, value } = createEvents(events);
  if (error || !value) {
    throw new Error(`Failed to create iCal feed: ${error?.message ?? "unknown"}`);
  }
  return value
    .replace(
      "BEGIN:VCALENDAR\r\n",
      `BEGIN:VCALENDAR\r\nX-WR-CALNAME:${escapeText(propertyName)}\r\n`,
    );
}

function parseDateOnly(iso: string): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = iso.split("T")[0].split("-").map((n) => parseInt(n, 10));
  return { year: y, month: m, day: d };
}

function escapeText(value: string): string {
  return value.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
}

export function toDateOnly(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
