import { describe, expect, it } from "vitest";
import { InMemoryNoteIndex, sampleNotes } from "../adapters/sample-adapters.js";
import { syncGranolaNotes, toIndexedNote } from "./sync-granola.js";
import type { GranolaProvider } from "../domain/types.js";

describe("syncGranolaNotes", () => {
  it("upserts changed notes and records cursor", async () => {
    const provider: GranolaProvider = {
      async listChangedNotes() {
        return { notes: sampleNotes, nextCursor: "cursor-1" };
      }
    };
    const index = new InMemoryNoteIndex();

    const result = await syncGranolaNotes(provider, index);

    expect(result).toMatchObject({ ok: true, syncedCount: 2, skippedCount: 0, cachedContext: false });
    expect(await index.listNotes()).toHaveLength(2);
    expect(await index.getSyncState("granola")).toMatchObject({ cursor: "cursor-1" });
  });

  it("skips unchanged notes", async () => {
    const provider: GranolaProvider = {
      async listChangedNotes() {
        return { notes: [sampleNotes[0]!], nextCursor: "cursor-2" };
      }
    };
    const index = new InMemoryNoteIndex([toIndexedNote(sampleNotes[0]!)]);

    const result = await syncGranolaNotes(provider, index);

    expect(result).toMatchObject({ ok: true, syncedCount: 0, skippedCount: 1 });
  });

  it("falls back to cached context on provider failure", async () => {
    const provider: GranolaProvider = {
      async listChangedNotes() {
        throw new Error("Granola unavailable");
      }
    };
    const index = new InMemoryNoteIndex([toIndexedNote(sampleNotes[0]!)]);

    const result = await syncGranolaNotes(provider, index);

    expect(result).toMatchObject({ ok: false, cachedContext: true, error: "Granola unavailable" });
    expect(await index.listNotes()).toHaveLength(1);
  });
});

