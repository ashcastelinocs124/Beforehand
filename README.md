# Meeting Prep Agent

Private single-user worker that prepares a morning Slack digest from Google Calendar events and relevant Granola meeting history.

## Current State

This is a working TypeScript MVP with mockable provider boundaries and sample adapters. It does not yet connect to real Google Calendar, Granola, Supabase, Slack, or OpenAI accounts.

The implemented pipeline:

1. Incrementally syncs Granola-style notes into an index.
2. Fetches calendar events for a day.
3. Normalizes event titles, attendees, and query text.
4. Retrieves topic-first prior meeting context, with attendee fallback for vague titles.
5. Generates deterministic prep briefs with a pluggable LLM provider boundary.
6. Formats and sends one compact Slack-style digest.

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

Optionally pass a date:

```bash
npm run dev -- 2026-05-14
```

## Test

```bash
npm test
npm run build
```

## Environment

Copy `.env.example` to `.env` when real adapters are added. The placeholders cover Google Calendar, Granola MCP, Supabase, Slack, OpenAI, and timezone configuration.

## Next Integration Work

- Add a Supabase-backed `NoteIndex` using Postgres and pgvector.
- Add Google Calendar OAuth and calendar fetch adapter.
- Validate whether Granola MCP OAuth can support unattended backend sync; otherwise add a supported Granola export/API path.
- Add Slack app credentials and a real Slack DM adapter.
- Replace deterministic briefing with an LLM provider that preserves the deterministic fallback.

