import type { DailyDigest, EventBrief } from "../domain/types.js";

function timeLabel(startsAt: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: process.env.MEETING_PREP_TIMEZONE ?? "America/Chicago"
  }).format(new Date(startsAt));
}

function formatBrief(brief: EventBrief): string {
  const confidence = brief.confidence === "low" ? "low confidence" : brief.confidence;
  const bullets = brief.bullets.slice(0, 3).map((bullet) => `  - ${bullet}`).join("\n");
  return [`*${timeLabel(brief.startsAt)}* ${brief.title} (${confidence})`, `  ${brief.summary}`, bullets]
    .filter(Boolean)
    .join("\n");
}

export function formatSlackDigest(digest: Omit<DailyDigest, "slackText">, maxLength = 3500): string {
  const warning = digest.cachedContext ? "\n_Context warning: Granola sync failed; using cached notes._\n" : "";
  const body =
    digest.briefs.length === 0
      ? "No meetings found for today."
      : digest.briefs.map(formatBrief).join("\n\n");
  const text = `*Meeting prep for ${digest.date}*${warning}\n${body}`;

  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 80)).trimEnd()}\n\n_Trimmed because the digest exceeded ${maxLength} characters._`;
}

