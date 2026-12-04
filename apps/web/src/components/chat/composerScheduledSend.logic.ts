const MINUTE_MS = 60_000;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Local 24h `HH:MM` for a timestamp, as shown on the button and in `<input type="time">`. */
export function formatScheduledSendClock(timestamp: number): string {
  const date = new Date(timestamp);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** The time input starts one hour from now, rounded to the minute. */
export function defaultScheduledSendTimeValue(now: number): string {
  return formatScheduledSendClock(Math.round((now + 60 * MINUTE_MS) / MINUTE_MS) * MINUTE_MS);
}

/** Today's local `HH:MM`, or tomorrow's when that time is not after `now`. Null for a malformed value. */
export function resolveScheduledSendTimeValue(value: string, now: number): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const target = new Date(now);
  target.setHours(hours, minutes, 0, 0);
  if (target.getTime() <= now) target.setDate(target.getDate() + 1);
  return target.getTime();
}

/** Whole hours and minutes left, rounding up so the last minute still reads as one. */
export function resolveScheduledSendRemaining(
  scheduledAt: number,
  now: number,
): { hours: number; minutes: number } {
  const totalMinutes = Math.max(1, Math.ceil((scheduledAt - now) / MINUTE_MS));
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}
