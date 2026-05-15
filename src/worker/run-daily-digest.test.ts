import { describe, expect, it } from "vitest";
import {
  ConsoleSlackProvider,
  createSampleDeps,
  InMemoryNoteIndex,
  sampleNotes
} from "../adapters/sample-adapters.js";
import { toIndexedNote } from "../sync/sync-granola.js";
import { runDailyDigest } from "./run-daily-digest.js";

describe("runDailyDigest", () => {
  it("runs the end-to-end sample digest", async () => {
    const deps = createSampleDeps();
    const result = await runDailyDigest(deps);

    expect(result.briefs).toHaveLength(2);
    expect(result.slackText).toContain("Research platform review");
    expect(deps.slack.sentMessages).toHaveLength(1);
  });

  it("uses cached context when Granola sync fails", async () => {
    const slack = new ConsoleSlackProvider();
    const result = await runDailyDigest({
      ...createSampleDeps(),
      granola: { async listChangedNotes() { throw new Error("sync down"); } },
      noteIndex: new InMemoryNoteIndex(sampleNotes.map(toIndexedNote)),
      slack
    });

    expect(result.cachedContext).toBe(true);
    expect(result.slackText).toContain("using cached notes");
  });

  it("sends Slack error when calendar fetch fails", async () => {
    const slack = new ConsoleSlackProvider();
    const result = await runDailyDigest({
      ...createSampleDeps(),
      calendar: { async listEventsForDay() { throw new Error("calendar down"); } },
      slack
    });

    expect(result.briefs).toEqual([]);
    expect(slack.sentMessages[0]).toContain("Calendar fetch failed: calendar down");
  });
});

