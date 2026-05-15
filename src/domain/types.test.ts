import { describe, expect, it } from "vitest";
import type { CalendarEvent, GranolaNote } from "./types.js";

describe("domain types", () => {
  it("supports calendar events and Granola notes", () => {
    const event: CalendarEvent = {
      id: "event-1",
      title: "Platform review",
      startsAt: "2026-05-14T10:00:00-05:00",
      endsAt: "2026-05-14T10:30:00-05:00",
      attendees: [{ email: "maya@example.com" }]
    };
    const note: GranolaNote = {
      id: "note-1",
      title: "Platform planning",
      startedAt: "2026-05-10T10:00:00-05:00",
      updatedAt: "2026-05-10T10:30:00-05:00",
      attendees: event.attendees,
      summary: "Discussed platform launch.",
      decisions: [],
      actionItems: [],
      openQuestions: [],
      topics: ["platform"]
    };

    expect(note.attendees[0]?.email).toBe(event.attendees[0]?.email);
  });
});

