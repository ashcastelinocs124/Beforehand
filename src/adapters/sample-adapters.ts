import { deterministicBrief } from "../briefing/brief-generator.js";
import { toIndexedNote } from "../sync/sync-granola.js";
import type {
  BriefingInput,
  BriefingProvider,
  CalendarEvent,
  CalendarProvider,
  GranolaNote,
  GranolaProvider,
  IndexedNote,
  NoteIndex,
  SlackProvider,
  SyncState
} from "../domain/types.js";

export class InMemoryNoteIndex implements NoteIndex {
  private notes = new Map<string, IndexedNote>();
  private syncState?: SyncState;

  constructor(seed: IndexedNote[] = []) {
    for (const note of seed) this.notes.set(note.id, note);
  }

  async getSyncState(_provider: "granola" = "granola"): Promise<SyncState | undefined> {
    return this.syncState;
  }

  async listNotes(): Promise<IndexedNote[]> {
    return [...this.notes.values()];
  }

  async upsertNote(note: IndexedNote): Promise<void> {
    this.notes.set(note.id, note);
  }

  async updateSyncState(state: SyncState): Promise<void> {
    this.syncState = state;
  }
}

export class SampleGranolaProvider implements GranolaProvider {
  constructor(private readonly notes: GranolaNote[] = sampleNotes) {}

  async listChangedNotes(): Promise<{ notes: GranolaNote[]; nextCursor: string }> {
    return { notes: this.notes, nextCursor: "sample-cursor" };
  }
}

export class SampleCalendarProvider implements CalendarProvider {
  constructor(private readonly events: CalendarEvent[] = sampleEvents) {}

  async listEventsForDay(): Promise<CalendarEvent[]> {
    return this.events;
  }
}

export class DeterministicBriefingProvider implements BriefingProvider {
  async generateBrief(input: BriefingInput) {
    return deterministicBrief(input.event, input.retrievedNotes);
  }
}

export class ConsoleSlackProvider implements SlackProvider {
  sentMessages: string[] = [];

  async sendMessage(text: string): Promise<void> {
    this.sentMessages.push(text);
    process.stdout.write(`${text}\n`);
  }
}

export const sampleNotes: GranolaNote[] = [
  {
    id: "note-research-review",
    title: "Research Platform Review",
    startedAt: "2026-05-10T15:00:00-05:00",
    updatedAt: "2026-05-10T16:00:00-05:00",
    attendees: [{ email: "maya@example.com", name: "Maya" }],
    summary: "Reviewed the research platform rollout and agreed the next demo needs cleaner onboarding metrics.",
    decisions: ["Use onboarding completion rate as the main demo metric."],
    actionItems: ["Bring updated onboarding numbers to the next platform review."],
    openQuestions: ["Do we need a separate admin dashboard for reviewers?"],
    topics: ["research", "platform", "onboarding", "metrics"]
  },
  {
    id: "note-maya-sync",
    title: "Maya 1:1",
    startedAt: "2026-05-12T09:00:00-05:00",
    updatedAt: "2026-05-12T09:30:00-05:00",
    attendees: [{ email: "maya@example.com", name: "Maya" }],
    summary: "Maya asked for help unblocking the reviewer workflow before Thursday.",
    decisions: [],
    actionItems: ["Check whether reviewer invites are still failing."],
    openQuestions: ["Is the blocker in auth or email delivery?"],
    topics: ["reviewer workflow", "auth", "email"]
  }
];

export const sampleEvents: CalendarEvent[] = [
  {
    id: "event-platform-review",
    title: "Research platform review",
    startsAt: "2026-05-14T10:00:00-05:00",
    endsAt: "2026-05-14T10:30:00-05:00",
    attendees: [{ email: "maya@example.com", name: "Maya" }]
  },
  {
    id: "event-sync",
    title: "Sync",
    startsAt: "2026-05-14T14:00:00-05:00",
    endsAt: "2026-05-14T14:30:00-05:00",
    attendees: [{ email: "maya@example.com", name: "Maya" }]
  }
];

export function createSampleDeps(date = "2026-05-14") {
  return {
    date,
    granola: new SampleGranolaProvider(),
    calendar: new SampleCalendarProvider(),
    noteIndex: new InMemoryNoteIndex(sampleNotes.map(toIndexedNote)),
    briefing: new DeterministicBriefingProvider(),
    slack: new ConsoleSlackProvider(),
    clock: { now: () => new Date("2026-05-14T08:00:00-05:00") }
  };
}
