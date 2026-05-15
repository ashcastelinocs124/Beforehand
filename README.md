# Beforehand

Beforehand is a personal meeting prep agent. It is designed to read your calendar every morning, look up relevant prior meeting context from Granola notes, and send you one compact Slack digest before the day starts.

The goal is simple: show up to meetings already aware of the open loops, promises, decisions, and context that would otherwise require digging through old notes.

## What It Does

The current MVP runs as a TypeScript worker with mockable provider boundaries and sample adapters. It can:

- Sync Granola-style notes into a local index.
- Fetch calendar-style events for a chosen day.
- Normalize meeting titles, attendees, descriptions, and locations into search queries.
- Detect vague calendar titles such as `Sync`, `1:1`, and `Follow up`.
- Retrieve relevant prior notes with topic-first scoring.
- Fall back to attendee overlap when the calendar title is vague.
- Generate compact prep briefs with a deterministic fallback path.
- Format one Slack-style digest for the day.

Real Google Calendar, Granola, Supabase, Slack, and LLM integrations are intentionally behind interfaces so they can be added without rewriting the core pipeline.

## Example Digest

```text
*Meeting prep for 2026-05-14*
*10:00 AM* Research platform review (high)
  Relevant prior context found from 2 meetings.
  - Reviewed the research platform rollout and agreed the next demo needs cleaner onboarding metrics.
  - Bring updated onboarding numbers to the next platform review.

*2:00 PM* Sync (medium)
  Relevant prior context found from 2 meetings.
  - Maya asked for help unblocking the reviewer workflow before Thursday.
  - Check whether reviewer invites are still failing.
```

## Architecture

```text
Daily worker
  -> Granola sync
  -> Calendar fetch
  -> Event normalization
  -> Relevance retrieval
  -> Brief generation
  -> Slack digest formatting
  -> Slack delivery
```

The code is split around stable boundaries:

- `src/domain/types.ts`: shared domain models and provider interfaces
- `src/calendar/normalize.ts`: event cleanup, query generation, vague-title detection
- `src/sync/sync-granola.ts`: incremental note sync and chunking
- `src/retrieval/relevance.ts`: transparent scoring and retrieval reasons
- `src/briefing/brief-generator.ts`: brief generation and deterministic fallback
- `src/slack/format-digest.ts`: compact Slack markdown formatting
- `src/worker/run-daily-digest.ts`: end-to-end orchestration
- `src/adapters/sample-adapters.ts`: in-memory/sample providers for local execution

## Setup

```bash
npm install
```

## Run Locally

Run the sample worker:

```bash
npm run dev
```

Run for a specific date:

```bash
npm run dev -- 2026-05-14
```

The current command uses sample calendar events and sample Granola notes. It prints the Slack-style digest to stdout.

## Test

```bash
npm test
npm run build
```

The test suite covers:

- domain shape smoke tests
- calendar normalization
- vague-title detection
- incremental Granola sync behavior
- cached-context fallback on sync failure
- topic-first and attendee-fallback retrieval
- deterministic brief fallback when the briefing provider fails
- Slack digest formatting
- end-to-end worker orchestration

## Configuration

`.env.example` documents the planned environment variables:

```bash
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GRANOLA_MCP_URL=https://mcp.granola.ai/mcp
GRANOLA_REFRESH_TOKEN=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SLACK_BOT_TOKEN=
SLACK_USER_ID=
OPENAI_API_KEY=
MEETING_PREP_TIMEZONE=America/Chicago
```

Do not commit a real `.env` file.

## Current Limits

Beforehand is not yet connected to live services. The current implementation proves the worker shape and core logic with in-memory/sample adapters.

Still needed for production use:

- Supabase-backed `NoteIndex` using Postgres and pgvector
- Google Calendar OAuth and event-fetch adapter
- Granola sync adapter, subject to Granola MCP/API support for unattended backend access
- Slack bot/DM delivery adapter
- LLM briefing provider with the deterministic fallback preserved
- Deployment target and daily schedule
- Token storage and refresh handling

## Roadmap

1. Add Supabase schema and a real `NoteIndex`.
2. Add Google Calendar OAuth and fetch today’s events.
3. Validate Granola MCP access from a backend worker.
4. Add Slack DM delivery.
5. Add an LLM provider for richer prep language.
6. Deploy the worker on a scheduled cloud runtime.

