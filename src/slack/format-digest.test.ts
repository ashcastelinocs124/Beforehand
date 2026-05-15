import { describe, expect, it } from "vitest";
import { formatSlackDigest } from "./format-digest.js";

describe("formatSlackDigest", () => {
  it("formats compact all-meetings digest", () => {
    const text = formatSlackDigest({
      date: "2026-05-14",
      cachedContext: false,
      briefs: [
        {
          eventId: "event-1",
          title: "Research review",
          startsAt: "2026-05-14T10:00:00-05:00",
          confidence: "high",
          summary: "Relevant prior context found.",
          bullets: ["Bring onboarding metrics."],
          sourceNoteIds: ["note-1"]
        }
      ]
    });

    expect(text).toContain("*Meeting prep for 2026-05-14*");
    expect(text).toContain("Research review");
    expect(text).toContain("Bring onboarding metrics.");
  });

  it("includes cached context warning", () => {
    const text = formatSlackDigest({ date: "2026-05-14", cachedContext: true, briefs: [] });

    expect(text).toContain("using cached notes");
  });
});

