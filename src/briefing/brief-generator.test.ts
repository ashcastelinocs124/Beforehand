import { describe, expect, it } from "vitest";
import { normalizeEvent } from "../calendar/normalize.js";
import { sampleEvents, sampleNotes } from "../adapters/sample-adapters.js";
import { toIndexedNote } from "../sync/sync-granola.js";
import { deterministicBrief, generateEventBrief } from "./brief-generator.js";

describe("brief generation", () => {
  it("creates low-confidence brief with no notes", () => {
    const event = normalizeEvent(sampleEvents[0]!)!;

    const brief = deterministicBrief(event, []);

    expect(brief.confidence).toBe("low");
    expect(brief.summary).toBe("No strong prior context found.");
  });

  it("falls back to deterministic brief when provider fails", async () => {
    const event = normalizeEvent(sampleEvents[0]!)!;
    const note = toIndexedNote(sampleNotes[0]!);

    const brief = await generateEventBrief(
      { async generateBrief() { throw new Error("LLM failed"); } },
      { event, retrievedNotes: [{ note, score: 12, reasons: ["topic:research"] }] }
    );

    expect(brief.sourceNoteIds).toEqual(["note-research-review"]);
    expect(brief.bullets[0]).toContain("research platform");
  });
});

