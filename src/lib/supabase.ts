import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !anonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
}

export const isNative = Capacitor.isNativePlatform();

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: !isNative,
    storageKey: 'kazeternal-auth',
    flowType: 'pkce',
  },
  realtime: { params: { eventsPerSecond: 8 } },
});

export const AUTH_REDIRECT = isNative
  ? 'kazeternal://auth/callback'
  : `${window.location.origin}/auth/callback`;

export const MEDIA_BUCKET = 'media';

let channelSeq = 0;
/** Create a channel with a unique topic so multiple components can subscribe to the same table without colliding. */
export function uniqueChannel(topic: string, options?: Parameters<typeof supabase.channel>[1]) {
  channelSeq += 1;
  return supabase.channel(`${topic}-${channelSeq}-${Math.random().toString(36).slice(2, 7)}`, options);
}
