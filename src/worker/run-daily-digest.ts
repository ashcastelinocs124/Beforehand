import { normalizeEvents } from "../calendar/normalize.js";
import { generateEventBrief } from "../briefing/brief-generator.js";
import { retrieveRelevantNotes } from "../retrieval/relevance.js";
import { formatSlackDigest } from "../slack/format-digest.js";
import { syncGranolaNotes } from "../sync/sync-granola.js";
import type { BriefingProvider, CalendarProvider, Clock, DailyDigest, GranolaProvider, NoteIndex, SlackProvider } from "../domain/types.js";

export type DailyDigestDeps = {
  date: string;
  granola: GranolaProvider;
  calendar: CalendarProvider;
  noteIndex: NoteIndex;
  briefing: BriefingProvider;
  slack: SlackProvider;
  clock?: Clock;
};

export async function runDailyDigest(deps: DailyDigestDeps): Promise<DailyDigest> {
  const sync = await syncGranolaNotes(deps.granola, deps.noteIndex);
  const now = deps.clock?.now() ?? new Date();

  let events;
  try {
    events = normalizeEvents(await deps.calendar.listEventsForDay(deps.date));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown calendar error";
    const slackText = `*Meeting prep for ${deps.date}*\nCalendar fetch failed: ${message}`;
    await deps.slack.sendMessage(slackText);
    return { date: deps.date, cachedContext: sync.cachedContext, briefs: [], slackText };
  }

  const notes = await deps.noteIndex.listNotes();
  const briefs = [];

  for (const event of events) {
    const retrievedNotes = retrieveRelevantNotes(event, notes, { now });
    briefs.push(await generateEventBrief(deps.briefing, { event, retrievedNotes }));
  }

  const digestWithoutText = { date: deps.date, cachedContext: sync.cachedContext, briefs };
  const slackText = formatSlackDigest(digestWithoutText);
  await deps.slack.sendMessage(slackText);

  return { ...digestWithoutText, slackText };
}

