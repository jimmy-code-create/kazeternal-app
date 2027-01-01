import type { Profile } from '../types';

/** First-run onboarding is shown only while a loaded profile has no anniversary date. */
export function needsOnboarding(profile: Pick<Profile, 'anniversary_date'> | null | undefined): boolean {
  if (!profile) return false;
  return !profile.anniversary_date || !profile.anniversary_date.trim();
}

/** True for a real calendar date (YYYY-MM-DD) that is not after today. */
export function isAnniversaryDateValid(value: string, today: Date = new Date()): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false;
  const todayValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return value.trim() <= todayValue;
}
