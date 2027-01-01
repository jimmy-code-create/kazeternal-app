import { useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, uniqueChannel } from '../lib/supabase';
import { fetchConversationSummaries, fetchProfilesByIds, getFriendIds } from '../services/chat';
import { useAuthStore } from '../stores/auth';
import type { Presence, Profile } from '../types';

export function useConversations() {
  const userId = useAuthStore((s) => s.user?.id);
  const qc = useQueryClient();

  useEffect(() => {
    if (!userId) return;
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void qc.invalidateQueries({ queryKey: ['conversations', userId] });
      }, 180);
    };
    const channel = uniqueChannel(`inbox-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversation_members' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, refresh)
      .subscribe();
    return () => {
      window.clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [userId, qc]);

  return useQuery({
    queryKey: ['conversations', userId],
    queryFn: () => fetchConversationSummaries(userId as string),
    enabled: Boolean(userId),
    staleTime: 10_000,
  });
}

export function useUnreadTotal(): number {
  const { data } = useConversations();
  return useMemo(() => (data ?? []).reduce((sum, c) => sum + c.unread, 0), [data]);
}

export function usePresenceMap(userIds: string[], enabled = true) {
  const qc = useQueryClient();
  const key = useMemo(() => [...userIds].sort().join(','), [userIds]);
  useEffect(() => {
    if (!enabled || userIds.length === 0) return;
    const channel = uniqueChannel(`presence-watch-${key.slice(0, 40)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_presence' }, () => {
        void qc.invalidateQueries({ queryKey: ['presence', key] });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [key, enabled, userIds.length, qc]);
  return useQuery({
    queryKey: ['presence', key],
    queryFn: async (): Promise<Record<string, Presence>> => {
      if (userIds.length === 0) return {};
      const { data, error } = await supabase.from('user_presence').select('*').in('user_id', userIds);
      if (error) throw error;
      const map: Record<string, Presence> = {};
      for (const row of (data ?? []) as Presence[]) map[row.user_id] = row;
      return map;
    },
    enabled: enabled && userIds.length > 0,
    staleTime: 15_000,
  });
}

export function useFriends() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: ['friend-ids', userId],
    queryFn: () => getFriendIds(userId as string),
    enabled: Boolean(userId),
  });
}

export function useFriendProfiles() {
  const friendIdsQuery = useFriends();
  const ids = friendIdsQuery.data ?? [];
  const key = useMemo(() => [...ids].sort().join(','), [ids]);
  const profilesQuery = useQuery({
    queryKey: ['friend-profiles', key],
    queryFn: async (): Promise<Profile[]> => fetchProfilesByIds(ids),
    enabled: ids.length > 0,
  });
  return { ...profilesQuery, friendIds: ids, loadingFriends: friendIdsQuery.isLoading };
}

export function useDebouncedEffect(fn: () => void, deps: unknown[], delay = 300) {
  useEffect(() => {
    const timer = window.setTimeout(fn, delay);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delay]);
}
