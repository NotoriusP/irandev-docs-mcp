/**
 * Freshness of a service's documentation: how old `lastVerified` is and
 * whether that is old enough to warn about.
 */

/** Default age (days) after which docs are considered stale. */
export const DEFAULT_STALE_DAYS = 90;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Reads `IRANDEV_STALE_DAYS`, falling back to DEFAULT_STALE_DAYS. */
export function staleDays(): number {
  const raw = process.env.IRANDEV_STALE_DAYS?.trim();
  if (!raw) return DEFAULT_STALE_DAYS;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? Math.trunc(value) : DEFAULT_STALE_DAYS;
}

/** Parses a `YYYY-MM-DD…` date; anything else (`unknown`, empty) is undefined. */
export function parseVerifiedDate(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export interface Freshness {
  lastVerified: string;
  /** Whole days since lastVerified, when the date is parseable. */
  ageDays?: number;
  stale: boolean;
}

/** Age and staleness of one `lastVerified` value at `now`. */
export function freshnessOf(
  lastVerified: string,
  now: Date = new Date(),
  days: number = staleDays(),
): Freshness {
  const date = parseVerifiedDate(lastVerified);
  if (!date) return { lastVerified, stale: false };

  const ageDays = Math.max(0, Math.floor((now.getTime() - date.getTime()) / DAY_MS));
  return { lastVerified, ageDays, stale: ageDays > days };
}

/** One-line warning for tool output, or an empty string when fresh. */
export function freshnessWarning(freshness: Freshness, officialUrl = ""): string {
  if (!freshness.stale || freshness.ageDays === undefined) return "";
  const url = officialUrl ? ` Check the official docs: ${officialUrl}` : "";
  return `⚠️ These docs were last verified ${freshness.ageDays} days ago (${freshness.lastVerified}) and may be out of date.${url}`;
}
