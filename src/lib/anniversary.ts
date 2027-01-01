const MS_DAY = 86400000;

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export type MilestoneKind = 'days100' | 'days500' | 'anniversary';

export interface Milestone {
  kind: MilestoneKind;
  /** Anniversary year count when kind is 'anniversary'. */
  years?: number;
  dateKey: string;
  daysLeft: number;
}

export interface AnniversarySummary {
  days: number;
  dateKey: string;
  nextMilestone: Milestone;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Parse a local calendar date key (YYYY-MM-DD) without timezone conversion. */
export function parseDateKey(value: string | null | undefined): DateParts | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/** Local calendar date key for a Date. Uses local parts, never toISOString(). */
export function localDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Convert a UTC-midnight day number into a YYYY-MM-DD calendar key. */
export function dateKeyFromDayNumber(dayNumber: number): string {
  const date = new Date(dayNumber * MS_DAY);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

/** Calendar day number for a date key. Treats the date as a calendar day, not an instant. */
export function dayNumberFromDateKey(value: string | null | undefined): number | null {
  const parts = parseDateKey(value);
  if (!parts) return null;
  return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / MS_DAY);
}

export function todayDayNumber(today: Date | string = new Date()): number | null {
  if (typeof today === 'string') return dayNumberFromDateKey(today);
  return Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / MS_DAY);
}

/** Add calendar days to a date key, staying on calendar dates (no UTC time-of-day). */
export function addDaysKey(value: string, days: number): string | null {
  const dayNumber = dayNumberFromDateKey(value);
  if (dayNumber === null) return null;
  return dateKeyFromDayNumber(dayNumber + days);
}

/** Add calendar years to a date key. Feb 29 is clamped to Feb 28 in non-leap years. */
export function addYearsKey(value: string, years: number): string | null {
  const parts = parseDateKey(value);
  if (!parts) return null;
  const year = parts.year + years;
  const day = Math.min(parts.day, daysInMonth(year, parts.month));
  return `${year}-${pad2(parts.month)}-${pad2(day)}`;
}

/**
 * Number of elapsed local calendar days since the anniversary date.
 * Uses date-key day numbers so timezones and DST never shift the result.
 */
export function daysTogether(anniversary: string | null | undefined, today: Date | string = new Date()): number | null {
  const start = dayNumberFromDateKey(anniversary);
  const now = todayDayNumber(today);
  if (start === null || now === null) return null;
  return Math.max(0, now - start);
}

export function nextMilestone(anniversary: string | null | undefined, today: Date | string = new Date()): Milestone | null {
  const start = dayNumberFromDateKey(anniversary);
  const now = todayDayNumber(today);
  if (start === null || now === null) return null;

  const candidates: Milestone[] = [];
  const add = (kind: MilestoneKind, dateKey: string | null, years?: number) => {
    if (!dateKey) return;
    const dayNumber = dayNumberFromDateKey(dateKey);
    if (dayNumber === null || dayNumber < now || dayNumber < start) return;
    candidates.push({ kind, years, dateKey, daysLeft: dayNumber - now });
  };

  add('days100', addDaysKey(anniversary as string, 100));
  for (let years = 1; years <= 100; years += 1) add('anniversary', addYearsKey(anniversary as string, years), years);
  add('days500', addDaysKey(anniversary as string, 500));

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.daysLeft - b.daysLeft || (a.years ?? 0) - (b.years ?? 0));
  return candidates[0];
}

export function anniversarySummary(anniversary: string | null | undefined, today: Date | string = new Date()): AnniversarySummary | null {
  const dateKey = parseDateKey(anniversary) ? (anniversary as string).trim() : null;
  const days = daysTogether(dateKey, today);
  const milestone = nextMilestone(dateKey, today);
  if (!dateKey || days === null || !milestone) return null;
  return { days, dateKey, nextMilestone: milestone };
}

/** Format a date key as a local calendar date (safe from UTC shifting). */
export function formatDateKey(value: string, lang = 'en'): string {
  const parts = parseDateKey(value);
  if (!parts) return value;
  const date = new Date(parts.year, parts.month - 1, parts.day);
  return date.toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric' });
}
