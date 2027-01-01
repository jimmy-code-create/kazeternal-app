import type { Profile } from '../types';

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function initials(name: string): string {
  const clean = name.trim();
  if (!clean) return '?';
  const parts = clean.split(/\s+/);
  if (/[\u4e00-\u9fff]/.test(clean)) return clean.slice(0, 2);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_TONES = ['lavender', 'mint', 'peach', 'sky'];

export function avatarTone(seed: string): string {
  let total = 0;
  for (let i = 0; i < seed.length; i += 1) total += seed.charCodeAt(i);
  return AVATAR_TONES[total % AVATAR_TONES.length];
}

export function profileName(profile: Pick<Profile, 'display_name'> | null | undefined, fallback = 'Kazeternal'): string {
  return profile?.display_name?.trim() || fallback;
}

export function timeAgo(iso: string, lang = 'en'): string {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return lang.startsWith('zh') ? '刚刚' : 'now';
  if (mins < 60) return lang.startsWith('zh') ? `${mins} 分钟前` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return lang.startsWith('zh') ? `${hours} 小时前` : `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return lang.startsWith('zh') ? `${days} 天前` : `${days}d`;
  return new Date(iso).toLocaleDateString(lang, { month: 'short', day: 'numeric' });
}

export function clockTime(iso: string, lang = 'en'): string {
  return new Date(iso).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
}

export function dayLabel(iso: string, lang = 'en'): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (sameDay(d, today)) return lang.startsWith('zh') ? '今天' : 'Today';
  if (sameDay(d, yesterday)) return lang.startsWith('zh') ? '昨天' : 'Yesterday';
  return d.toLocaleDateString(lang, { month: 'long', day: 'numeric', weekday: 'short' });
}

export function formatDate(iso: string, lang = 'en'): string {
  return new Date(iso).toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric' });
}

export function isOnline(presence: { is_online: boolean; last_seen_at: string } | undefined): boolean {
  if (!presence || !presence.is_online) return false;
  return Date.now() - new Date(presence.last_seen_at).getTime() < 120000;
}

export function graphemeCount(text: string): number {
  return Array.from(text).length;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function randomCode(len = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    const e = error as { message?: string; error_description?: string; details?: string; hint?: string; code?: string };
    const msg = e.message || e.error_description || e.details || e.hint;
    if (msg) {
      if (/Invalid login credentials/i.test(msg)) return 'Incorrect email or password.';
      if (/Email not confirmed/i.test(msg)) return 'Please verify your email first.';
      if (/User already registered/i.test(msg)) return 'This email already has an account.';
      if (/duplicate key.*username|profiles_username_key/i.test(msg)) return 'That username is already taken.';
      if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return 'Network unavailable. Check your connection and try again.';
      if (/rate limit|Too many requests|over_email_send_rate_limit/i.test(msg)) return 'Too many attempts. Wait a moment and try again.';
      return msg;
    }
  }
  return fallback;
}

export function uid(): string {
  return crypto.randomUUID();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const el = document.createElement('textarea');
    el.value = text; el.style.position = 'fixed'; el.style.opacity = '0';
    document.body.appendChild(el); el.select();
    const ok = document.execCommand('copy'); el.remove();
    return ok;
  } catch { return false; }
}
