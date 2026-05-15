export type Attendee = {
  name?: string;
  email?: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  description?: string;
  location?: string;
  attendees: Attendee[];
  isAllDay?: boolean;
};

export type NormalizedCalendarEvent = CalendarEvent & {
  queryText: string;
  attendeeKeys: string[];
  isVagueTitle: boolean;
};

export type GranolaNote = {
  id: string;
  title: string;
  startedAt: string;
  updatedAt: string;
  attendees: Attendee[];
  summary: string;
  decisions: string[];
  actionItems: string[];
  openQuestions: string[];
  topics: string[];
  sourceUrl?: string;
  contentHash?: string;
};

export type NoteChunk = {
  id: string;
  noteId: string;
  text: string;
  type: "summary" | "decision" | "action_item" | "open_question" | "topic";
  embedding?: number[];
};

export type IndexedNote = GranolaNote & {
  contentHash: string;
  chunks: NoteChunk[];
};

export type RetrievedNote = {
  note: IndexedNote;
  score: number;
  reasons: string[];
};

export type EventBrief = {
  eventId: string;
  title: string;
  startsAt: string;
  confidence: "high" | "medium" | "low";
  summary: string;
  bullets: string[];
  sourceNoteIds: string[];
};

export type DailyDigest = {
  date: string;
  cachedContext: boolean;
  briefs: EventBrief[];
  slackText: string;
};

export type SyncState = {
  provider: "granola";
  cursor?: string;
  lastSuccessfulSyncAt?: string;
  lastError?: string;
};

export type GranolaProvider = {
  listChangedNotes(cursor?: string): Promise<{ notes: GranolaNote[]; nextCursor: string }>;
};

export type NoteIndex = {
  getSyncState(provider: "granola"): Promise<SyncState | undefined>;
  listNotes(): Promise<IndexedNote[]>;
  upsertNote(note: IndexedNote): Promise<void>;
  updateSyncState(state: SyncState): Promise<void>;
};

export type CalendarProvider = {
  listEventsForDay(date: string): Promise<CalendarEvent[]>;
};

export type BriefingInput = {
  event: NormalizedCalendarEvent;
  retrievedNotes: RetrievedNote[];
};

export type BriefingProvider = {
  generateBrief(input: BriefingInput): Promise<EventBrief>;
};

export type SlackProvider = {
  sendMessage(text: string): Promise<void>;
};

export type Clock = {
  now(): Date;
};

