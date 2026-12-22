import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_STALE_DAYS,
  freshnessOf,
  freshnessWarning,
  parseVerifiedDate,
  staleDays,
} from "../src/freshness.js";

const DAY_MS = 24 * 60 * 60 * 1000;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("parseVerifiedDate", () => {
  it("parses an ISO date", () => {
    expect(parseVerifiedDate("2026-12-06")?.toISOString()).toBe("2026-12-06T00:00:00.000Z");
  });

  it("rejects placeholders and junk", () => {
    expect(parseVerifiedDate("unknown")).toBeUndefined();
    expect(parseVerifiedDate("")).toBeUndefined();
    expect(parseVerifiedDate("2026-13-45")).toBeUndefined();
  });
});

describe("freshnessOf", () => {
  const now = new Date("2026-12-22T00:00:00Z");

  it("computes the age in whole days", () => {
    expect(freshnessOf("2026-12-12", now)).toEqual({
      lastVerified: "2026-12-12",
      ageDays: 10,
      stale: false,
    });
  });

  it("flags docs older than the threshold", () => {
    const freshness = freshnessOf("2026-01-01", now);
    expect(freshness.stale).toBe(true);
    expect(freshness.ageDays).toBeGreaterThan(DEFAULT_STALE_DAYS);
  });

  it("treats exactly the threshold as fresh and one more day as stale", () => {
    const threshold = new Date(now.getTime() - DEFAULT_STALE_DAYS * DAY_MS);
    const iso = threshold.toISOString().slice(0, 10);
    expect(freshnessOf(iso, now).stale).toBe(false);
    expect(freshnessOf(iso, now, DEFAULT_STALE_DAYS - 1).stale).toBe(true);
  });

  it("honors a custom threshold", () => {
    expect(freshnessOf("2026-12-01", now, 5).stale).toBe(true);
    expect(freshnessOf("2026-12-01", now, 60).stale).toBe(false);
  });

  it("never marks an unparseable date stale", () => {
    expect(freshnessOf("unknown", now)).toEqual({ lastVerified: "unknown", stale: false });
  });

  it("does not return a negative age for future dates", () => {
    expect(freshnessOf("2027-06-01", now).ageDays).toBe(0);
  });
});

describe("staleDays", () => {
  it("uses the default when the env var is unset or invalid", () => {
    expect(staleDays()).toBe(DEFAULT_STALE_DAYS);
    vi.stubEnv("IRANDEV_STALE_DAYS", "abc");
    expect(staleDays()).toBe(DEFAULT_STALE_DAYS);
    vi.stubEnv("IRANDEV_STALE_DAYS", "-3");
    expect(staleDays()).toBe(DEFAULT_STALE_DAYS);
  });

  it("reads IRANDEV_STALE_DAYS", () => {
    vi.stubEnv("IRANDEV_STALE_DAYS", "30");
    expect(staleDays()).toBe(30);
  });
});

describe("freshnessWarning", () => {
  it("is empty for fresh docs", () => {
    expect(freshnessWarning(freshnessOf("2026-12-20"))).toBe("");
  });

  it("names the age and the official docs for stale docs", () => {
    const warning = freshnessWarning(freshnessOf("2020-01-01"), "https://example.ir/docs");
    expect(warning).toContain("may be out of date");
    expect(warning).toContain("2020-01-01");
    expect(warning).toContain("https://example.ir/docs");
  });
});
