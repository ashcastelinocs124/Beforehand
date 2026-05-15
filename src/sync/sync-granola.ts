import { createHash } from "node:crypto";
import type { GranolaNote, GranolaProvider, IndexedNote, NoteChunk, NoteIndex, SyncState } from "../domain/types.js";

export type GranolaSyncResult = {
  ok: boolean;
  syncedCount: number;
  skippedCount: number;
  cachedContext: boolean;
  error?: string;
};

export function hashNote(note: GranolaNote): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        title: note.title,
        startedAt: note.startedAt,
        updatedAt: note.updatedAt,
        attendees: note.attendees,
        summary: note.summary,
        decisions: note.decisions,
        actionItems: note.actionItems,
        openQuestions: note.openQuestions,
        topics: note.topics
      })
    )
    .digest("hex");
}

export function chunkNote(note: GranolaNote): NoteChunk[] {
  const chunks: NoteChunk[] = [];
  const push = (type: NoteChunk["type"], value: string, index: number) => {
    const text = value.trim();
    if (text) chunks.push({ id: `${note.id}:${type}:${index}`, noteId: note.id, type, text });
  };

  push("summary", note.summary, 0);
  note.decisions.forEach((value, index) => push("decision", value, index));
  note.actionItems.forEach((value, index) => push("action_item", value, index));
  note.openQuestions.forEach((value, index) => push("open_question", value, index));
  note.topics.forEach((value, index) => push("topic", value, index));

  return chunks;
}

export function toIndexedNote(note: GranolaNote): IndexedNote {
  const contentHash = note.contentHash ?? hashNote(note);
  return { ...note, contentHash, chunks: chunkNote(note) };
}

export async function syncGranolaNotes(provider: GranolaProvider, index: NoteIndex): Promise<GranolaSyncResult> {
  const state = await index.getSyncState("granola");

  try {
    const existing = new Map((await index.listNotes()).map((note) => [note.id, note]));
    const changed = await provider.listChangedNotes(state?.cursor);
    let syncedCount = 0;
    let skippedCount = 0;

    for (const note of changed.notes) {
      const indexed = toIndexedNote(note);
      if (existing.get(note.id)?.contentHash === indexed.contentHash) {
        skippedCount += 1;
        continue;
      }
      await index.upsertNote(indexed);
      syncedCount += 1;
    }

    await index.updateSyncState({
      provider: "granola",
      cursor: changed.nextCursor,
      lastSuccessfulSyncAt: new Date().toISOString()
    });

    return { ok: true, syncedCount, skippedCount, cachedContext: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Granola sync error";
    const failedState = {
      provider: "granola",
      lastError: message
    } satisfies SyncState;
    await index.updateSyncState({
      ...failedState,
      ...(state?.cursor ? { cursor: state.cursor } : {}),
      ...(state?.lastSuccessfulSyncAt ? { lastSuccessfulSyncAt: state.lastSuccessfulSyncAt } : {})
    });
    return { ok: false, syncedCount: 0, skippedCount: 0, cachedContext: true, error: message };
  }
}
