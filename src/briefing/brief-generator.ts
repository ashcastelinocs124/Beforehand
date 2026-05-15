import type { BriefingInput, BriefingProvider, EventBrief, NormalizedCalendarEvent, RetrievedNote } from "../domain/types.js";

export function confidenceFor(retrievedNotes: RetrievedNote[]): EventBrief["confidence"] {
  const topScore = retrievedNotes[0]?.score ?? 0;
  if (topScore >= 12) return "high";
  if (topScore >= 6) return "medium";
  return "low";
}

export function deterministicBrief(event: NormalizedCalendarEvent, retrievedNotes: RetrievedNote[]): EventBrief {
  const confidence = confidenceFor(retrievedNotes);
  const topNotes = retrievedNotes.slice(0, 2);

  if (topNotes.length === 0) {
    return {
      eventId: event.id,
      title: event.title,
      startsAt: event.startsAt,
      confidence: "low",
      summary: "No strong prior context found.",
      bullets: ["Review the calendar invite and bring any current agenda items."],
      sourceNoteIds: []
    };
  }

  return {
    eventId: event.id,
    title: event.title,
    startsAt: event.startsAt,
    confidence,
    summary:
      confidence === "low"
        ? "Weak prior context found; treat this as a light prep signal."
        : `Relevant prior context found from ${topNotes.length} meeting${topNotes.length === 1 ? "" : "s"}.`,
    bullets: topNotes.flatMap(({ note }) => {
      const bullets = [note.summary];
      const nextAction = note.actionItems[0] ?? note.openQuestions[0];
      if (nextAction) bullets.push(nextAction);
      return bullets;
    }).slice(0, 4),
    sourceNoteIds: topNotes.map(({ note }) => note.id)
  };
}

export async function generateEventBrief(provider: BriefingProvider, input: BriefingInput): Promise<EventBrief> {
  try {
    return await provider.generateBrief(input);
  } catch {
    return deterministicBrief(input.event, input.retrievedNotes);
  }
}

