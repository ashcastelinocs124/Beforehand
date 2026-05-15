import { describe, expect, it } from "vitest";
import { normalizeEvent } from "../calendar/normalize.js";
import { sampleEvents, sampleNotes } from "../adapters/sample-adapters.js";
import { toIndexedNote } from "../sync/sync-granola.js";
import { retrieveRelevantNotes } from "./relevance.js";

describe("retrieveRelevantNotes", () => {
  it("prioritizes topic matches for descriptive events", () => {
    const event = normalizeEvent(sampleEvents[0]!)!;
    const notes = sampleNotes.map(toIndexedNote);

    const results = retrieveRelevantNotes(event, notes, { now: new Date("2026-05-14T08:00:00-05:00") });

    expect(results[0]?.note.id).toBe("note-research-review");
    expect(results[0]?.reasons).toContain("topic:research");
  });

  it("uses attendee fallback for vague events", () => {
    const event = normalizeEvent(sampleEvents[1]!)!;
    const notes = sampleNotes.map(toIndexedNote);

    const results = retrieveRelevantNotes(event, notes, { now: new Date("2026-05-14T08:00:00-05:00") });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.reasons.some((reason) => reason.startsWith("attendees:"))).toBe(true);
  });
});

