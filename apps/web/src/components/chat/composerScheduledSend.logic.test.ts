import { describe, expect, it } from "vite-plus/test";

import {
  defaultScheduledSendTimeValue,
  formatScheduledSendClock,
  resolveScheduledSendRemaining,
  resolveScheduledSendTimeValue,
} from "./composerScheduledSend.logic";

const at = (hours: number, minutes: number, seconds = 0) =>
  new Date(2026, 11, 4, hours, minutes, seconds).getTime();

describe("composer scheduled send time math", () => {
  it("formats local 24h clock time", () => {
    expect(formatScheduledSendClock(at(7, 5))).toBe("07:05");
    expect(formatScheduledSendClock(at(23, 59, 30))).toBe("23:59");
  });

  it("defaults the time input to one hour from now, rounded to the minute", () => {
    expect(defaultScheduledSendTimeValue(at(9, 10, 20))).toBe("10:10");
    expect(defaultScheduledSendTimeValue(at(9, 10, 40))).toBe("10:11");
    expect(defaultScheduledSendTimeValue(at(23, 30))).toBe("00:30");
  });

  it("schedules a later time today", () => {
    expect(resolveScheduledSendTimeValue("14:30", at(9, 0))).toBe(at(14, 30));
  });

  it("moves a time at or before now to tomorrow", () => {
    const tomorrow = new Date(2026, 11, 5, 9, 0).getTime();
    expect(resolveScheduledSendTimeValue("09:00", at(9, 0))).toBe(tomorrow);
    expect(resolveScheduledSendTimeValue("09:00", at(9, 0, 30))).toBe(tomorrow);
    expect(resolveScheduledSendTimeValue("08:00", at(9, 0))).toBe(
      new Date(2026, 11, 5, 8, 0).getTime(),
    );
  });

  it("rejects malformed values", () => {
    expect(resolveScheduledSendTimeValue("", at(9, 0))).toBeNull();
    expect(resolveScheduledSendTimeValue("25:00", at(9, 0))).toBeNull();
  });

  it("splits the remaining time into hours and minutes, rounding up", () => {
    expect(resolveScheduledSendRemaining(at(9, 12), at(9, 0))).toEqual({ hours: 0, minutes: 12 });
    expect(resolveScheduledSendRemaining(at(10, 5), at(9, 0))).toEqual({ hours: 1, minutes: 5 });
    expect(resolveScheduledSendRemaining(at(9, 0, 30), at(9, 0))).toEqual({ hours: 0, minutes: 1 });
    expect(resolveScheduledSendRemaining(at(9, 0), at(9, 0, 10))).toEqual({ hours: 0, minutes: 1 });
  });
});
