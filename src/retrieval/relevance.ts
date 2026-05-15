import { attendeeKey } from "../calendar/normalize.js";
import type { IndexedNote, NormalizedCalendarEvent, RetrievedNote } from "../domain/types.js";

const STOP_WORDS = new Set(["the", "and", "for", "with", "from", "into", "about", "meeting", "sync", "follow", "up"]);

export function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 3 && !STOP_WORDS.has(part));
}

export function scoreNoteForEvent(note: IndexedNote, event: NormalizedCalendarEvent, now = new Date()): RetrievedNote {
  const queryTokens = new Set(tokenize(event.queryText));
  const noteText = [
    note.title,
    note.summary,
    note.topics.join(" "),
    note.decisions.join(" "),
    note.actionItems.join(" "),
    note.openQuestions.join(" ")
  ].join(" ");
  const noteTokens = new Set(tokenize(noteText));

  let score = 0;
  const reasons: string[] = [];

  for (const token of queryTokens) {
    if (noteTokens.has(token)) {
      score += 3;
      reasons.push(`topic:${token}`);
    }
  }

  const exactTitle = note.title.toLowerCase().includes(event.title.toLowerCase().trim());
  if (!event.isVagueTitle && exactTitle) {
    score += 8;
    reasons.push("exact-title");
  }

  const noteAttendees = new Set(
    note.attendees.flatMap((attendee) => {
      const key = attendeeKey(attendee);
      return key ? [key] : [];
    })
  );
  const attendeeOverlap = event.attendeeKeys.filter((key) => noteAttendees.has(key)).length;
  if (attendeeOverlap > 0) {
    const boost = event.isVagueTitle ? attendeeOverlap * 5 : attendeeOverlap * 1.5;
    score += boost;
    reasons.push(`attendees:${attendeeOverlap}`);
  }

  const ageDays = Math.max(0, (now.getTime() - Date.parse(note.startedAt)) / 86_400_000);
  if (ageDays <= 14) {
    score += 3;
    reasons.push("recent:14d");
  } else if (ageDays <= 90) {
    score += 1;
    reasons.push("recent:90d");
  }

  return { note, score, reasons };
}

export function retrieveRelevantNotes(
  event: NormalizedCalendarEvent,
  notes: IndexedNote[],
  options: { limit?: number; minScore?: number; now?: Date } = {}
): RetrievedNote[] {
  const limit = options.limit ?? 4;
  const minScore = options.minScore ?? 3;

  return notes
    .map((note) => scoreNoteForEvent(note, event, options.now))
    .filter((result) => result.score >= minScore)
    .sort((a, b) => b.score - a.score || Date.parse(b.note.startedAt) - Date.parse(a.note.startedAt))
    .slice(0, limit);
}

