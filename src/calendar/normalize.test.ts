import { describe, expect, it } from "vitest";
import { normalizeEvent, normalizeEvents } from "./normalize.js";
import type { CalendarEvent } from "../domain/types.js";

const baseEvent: CalendarEvent = {
  id: "event-1",
  title: "Research platform review",
  startsAt: "2026-05-14T10:00:00-05:00",
  endsAt: "2026-05-14T10:30:00-05:00",
  description: "Discuss onboarding metrics",
  location: "Zoom",
  attendees: [{ email: "MAYA@EXAMPLE.COM", name: " Maya " }, { email: "maya@example.com" }]
};

describe("calendar normalization", () => {
  it("normalizes attendees and builds query text", () => {
    const event = normalizeEvent(baseEvent);

    expect(event?.attendees).toEqual([{ name: "Maya", email: "maya@example.com" }]);
    expect(event?.attendeeKeys).toEqual(["maya@example.com"]);
    expect(event?.queryText).toBe("Research platform review Discuss onboarding metrics Zoom");
  });

  it("marks vague titles", () => {
    expect(normalizeEvent({ ...baseEvent, title: "Sync" })?.isVagueTitle).toBe(true);
    expect(normalizeEvent({ ...baseEvent, title: "1:1" })?.isVagueTitle).toBe(true);
    expect(normalizeEvent(baseEvent)?.isVagueTitle).toBe(false);
  });

  it("filters all-day events", () => {
    expect(normalizeEvents([{ ...baseEvent, isAllDay: true }])).toEqual([]);
  });
});

