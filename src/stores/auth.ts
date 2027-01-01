import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { AUTH_REDIRECT, supabase } from '../lib/supabase';
import type { Profile, UserSettings, ThemeMode } from '../types';
import { useLangStore } from '../i18n';

export const DEFAULT_SETTINGS: Omit<UserSettings, 'user_id'> = {
  language: 'zh-CN',
  theme: 'system',
  online_visibility: 'friends',
  read_receipts: true,
  profile_visibility: 'everyone',
  allow_message_requests: true,
  quiet_hours_enabled: false,
  quiet_start: '22:00',
  quiet_end: '08:00',
  break_reminders: false,
  break_interval_minutes: 45,
  reduced_distraction: false,
  notification_summary: true,
  notify_messages: true,
  notify_friend_requests: true,
  notify_games: true,
};

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  settings: UserSettings | null;
  initialized: boolean;
  loadingProfile: boolean;
  init: () => Promise<void>;
  loadProfile: (userId: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ needsVerification: boolean }>;
  signUp: (input: { email: string; password: string; username: string; displayName: string; language: string }) => Promise<{ needsVerification: boolean }>;
  signOut: () => Promise<void>;
  signOutOthers: () => Promise<void>;
  refresh: () => Promise<void>;
  saveProfile: (patch: Partial<Pick<Profile, 'username' | 'display_name' | 'bio' | 'status_text' | 'avatar_url'>>) => Promise<void>;
  completeOnboarding: (input: { display_name: string; avatar_url: string | null; anniversary_date: string }) => Promise<void>;
  saveSettings: (patch: Partial<UserSettings>) => Promise<void>;
}

let authListenerBound = false;
let profileLoad: { userId: string; promise: Promise<void> } | null = null;

function applyTheme(theme: ThemeMode): void {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#111216' : '#F7F7F9');
}

export const applyThemeMode = applyTheme;

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  settings: null,
  initialized: false,
  loadingProfile: false,

  init: async () => {
    if (!authListenerBound) {
      authListenerBound = true;
      supabase.auth.onAuthStateChange((event, session) => {
        set({ session, user: session?.user ?? null });
        if (event === 'SIGNED_OUT') {
          set({ profile: null, settings: null });
        } else if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
          void get().loadProfile(session.user.id);
        }
      });
      window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const cur = get().settings;
        if (cur) applyTheme(cur.theme);
      });
    }
    try {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      set({ session, user: session?.user ?? null });
      if (session?.user) await get().loadProfile(session.user.id);
    } catch {
      set({ session: null, user: null });
    } finally {
      set({ initialized: true });
    }
  },

  loadProfile: (userId: string) => {
    if (profileLoad?.userId === userId) return profileLoad.promise;
    const promise = (async () => {
      set({ loadingProfile: true });
      try {
        const [{ data: profile, error: pErr }, { data: settings, error: sErr }] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
          supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
        ]);
        if (pErr) throw pErr;
        if (sErr) throw sErr;
        if (get().user?.id !== userId) return;
        let nextProfile = profile as Profile | null;
        let nextSettings = settings as UserSettings | null;
        const currentUser = get().user;
        if (!nextProfile && currentUser) {
          const u = currentUser;
          const fallbackUsername = `wind_${u.id.replace(/-/g, '').slice(0, 6)}`;
          const { data: created } = await supabase.from('profiles').upsert({
            id: userId,
            username: fallbackUsername,
            display_name: (u.user_metadata?.display_name as string) || u.email?.split('@')[0] || 'Friend',
          }).select('*').single();
          nextProfile = (created as Profile | null) ?? null;
        }
        if (!nextSettings) {
          const { data: createdSettings } = await supabase.from('user_settings').upsert({
            user_id: userId,
            ...DEFAULT_SETTINGS,
            language: (get().user?.user_metadata?.language as string) || 'zh-CN',
          }).select('*').single();
          nextSettings = (createdSettings as UserSettings | null) ?? null;
        }
        if (get().user?.id !== userId) return;
        set({ profile: nextProfile, settings: nextSettings });
        if (nextSettings) {
          applyTheme(nextSettings.theme);
          useLangStore.getState().setLang(nextSettings.language);
        }
      } catch (error) {
        console.warn('Profile load failed:', error);
      } finally {
        set({ loadingProfile: false });
        if (profileLoad?.userId === userId) profileLoad = null;
      }
    })();
    profileLoad = { userId, promise };
    return promise;
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) throw error;
    if (data.session?.user) {
      set({ session: data.session, user: data.session.user });
      await get().loadProfile(data.session.user.id);
    }
    return { needsVerification: false };
  },

  signUp: async ({ email, password, username, displayName, language }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { username: username.trim().toLowerCase(), display_name: displayName.trim(), language },
        emailRedirectTo: AUTH_REDIRECT,
      },
    });
    if (error) throw error;
    if (data.session?.user) {
      set({ session: data.session, user: data.session.user });
      await get().loadProfile(data.session.user.id);
      return { needsVerification: false };
    }
    // Supabase returns a user with no identities for an existing email when confirmation is on.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('User already registered');
    }
    return { needsVerification: true };
  },

  signOut: async () => {
    try {
      await supabase.rpc('heartbeat_presence', { p_online: false });
    } catch { /* best effort */ }
    await supabase.auth.signOut();
    profileLoad = null;
    set({ session: null, user: null, profile: null, settings: null });
  },

  signOutOthers: async () => {
    const { error } = await supabase.auth.signOut({ scope: 'others' });
    if (error) throw error;
  },

  refresh: async () => {
    const uid = get().user?.id;
    if (uid) await get().loadProfile(uid);
  },

  saveProfile: async (patch) => {
    const current = get().profile;
    if (!current) throw new Error('Not signed in');
    const next = { ...current, ...patch };
    const { error } = await supabase.rpc('update_my_profile', {
      p_username: (next.username || '').trim().toLowerCase(),
      p_display_name: next.display_name,
      p_bio: next.bio,
      p_status_text: next.status_text,
      p_avatar_url: patch.avatar_url ?? null,
    });
    if (error) throw error;
    set({ profile: next });
  },

  completeOnboarding: async ({ display_name, avatar_url, anniversary_date }) => {
    const current = get().profile;
    if (!current) throw new Error('Not signed in');
    const { data, error } = await supabase.rpc('complete_onboarding', {
      p_display_name: display_name.trim(),
      p_avatar_url: avatar_url,
      p_anniversary_date: anniversary_date,
    });
    if (error) throw error;
    const saved = (Array.isArray(data) ? data[0] : data) as Profile | null;
    if (saved && typeof saved === 'object' && saved.id) {
      set({ profile: { ...current, ...saved } });
    } else {
      set({ profile: { ...current, display_name: display_name.trim(), avatar_url: avatar_url ?? current.avatar_url, anniversary_date } });
    }
  },

  saveSettings: async (patch) => {
    const current = get().settings;
    const uid = get().user?.id;
    if (!current || !uid) throw new Error('Not signed in');
    const next = { ...current, ...patch };
    const { error } = await supabase.from('user_settings').update(next).eq('user_id', uid).select('*').single();
    if (error) throw error;
    set({ settings: next });
    if (patch.theme) applyTheme(patch.theme);
    if (patch.language) useLangStore.getState().setLang(patch.language);
  },
}));
