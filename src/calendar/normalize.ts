import type { Attendee, CalendarEvent, NormalizedCalendarEvent } from "../domain/types.js";

const VAGUE_TITLE_PATTERNS = [
  /^sync$/i,
  /^weekly sync$/i,
  /^follow[- ]?up$/i,
  /^1[: -]?1$/i,
  /^one[- ]?on[- ]?one$/i,
  /^check[- ]?in$/i,
  /^meeting$/i,
  /^touchpoint$/i
];

export function attendeeKey(attendee: Attendee): string | undefined {
  const raw = attendee.email ?? attendee.name;
  return raw?.trim().toLowerCase() || undefined;
}

export function normalizeAttendees(attendees: Attendee[]): Attendee[] {
  const seen = new Set<string>();
  const normalized: Attendee[] = [];

  for (const attendee of attendees) {
    const key = attendeeKey(attendee);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    normalized.push({
      ...(attendee.name ? { name: attendee.name.trim() } : {}),
      ...(attendee.email ? { email: attendee.email.trim().toLowerCase() } : {})
    });
  }

  return normalized;
}

export function isVagueTitle(title: string): boolean {
  const compact = title.trim();
  return VAGUE_TITLE_PATTERNS.some((pattern) => pattern.test(compact));
}

export function buildEventQueryText(event: CalendarEvent): string {
  return [event.title, event.description, event.location]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeEvent(event: CalendarEvent): NormalizedCalendarEvent | undefined {
  if (event.isAllDay) return undefined;
  const attendees = normalizeAttendees(event.attendees);

  return {
    ...event,
    attendees,
    queryText: buildEventQueryText({ ...event, attendees }),
    attendeeKeys: attendees.flatMap((attendee) => {
      const key = attendeeKey(attendee);
      return key ? [key] : [];
    }),
    isVagueTitle: isVagueTitle(event.title)
  };
}

export function normalizeEvents(events: CalendarEvent[]): NormalizedCalendarEvent[] {
  return events.flatMap((event) => {
    const normalized = normalizeEvent(event);
    return normalized ? [normalized] : [];
  });
}

