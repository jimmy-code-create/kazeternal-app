import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Ban, Check, Clock3, Flag, MessageCircle, Search, UserMinus, UserPlus, Users, X,
} from 'lucide-react';
import {
  Avatar, Badge, Button, ConfirmDialog, EmptyState, ErrorState, IconButton, Input, Modal, PageHeader, PageLoader, Segmented,
} from '../../components/ui';
import { ReportModal } from '../moderation/ReportModal';
import { supabase, uniqueChannel } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { formatDate, getErrorMessage, isOnline } from '../../lib/utils';
import { searchProfiles, fetchProfilesByIds, getFriendIds } from '../../services/chat';
import { usePresenceMap, useConversations } from '../../hooks/useChat';
import type { FriendRequest, Profile } from '../../types';

type Tab = 'friends' | 'requests' | 'search';

export function FriendsScreen() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id) as string;
  const [params, setParams] = useSearchParams();
  const initialTab = (params.get('tab') as Tab) || 'friends';
  const [tab, setTab] = useState<Tab>(['friends', 'requests', 'search'].includes(initialTab) ? initialTab : 'friends');
  const [searchText, setSearchText] = useState('');
  const [debounced, setDebounced] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<Profile | null>(null);
  const [confirmBlock, setConfirmBlock] = useState<Profile | null>(null);
  const [reportTarget, setReportTarget] = useState<Profile | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(searchText.trim()), 320);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (tab === 'friends') next.delete('tab'); else next.set('tab', tab);
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    const channel = uniqueChannel(`friends-live-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, () => {
        void qc.invalidateQueries({ queryKey: ['friend-requests', userId] });
        void qc.invalidateQueries({ queryKey: ['friend-ids', userId] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships' }, () => {
        void qc.invalidateQueries({ queryKey: ['friend-ids', userId] });
        void qc.invalidateQueries({ queryKey: ['friend-requests', userId] });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [userId, qc]);

  const friendsQuery = useQuery({
    queryKey: ['friend-ids', userId],
    queryFn: () => getFriendIds(userId),
    enabled: Boolean(userId),
  });
  const friendIds = friendsQuery.data ?? [];
  const profilesQuery = useQuery({
    queryKey: ['friend-profiles', [...friendIds].sort().join(',')],
    queryFn: () => fetchProfilesByIds(friendIds),
    enabled: friendIds.length > 0,
  });
  const friends = profilesQuery.data ?? [];
  const { data: presence } = usePresenceMap(friendIds);
  const { data: conversations } = useConversations();

  const requestsQuery = useQuery({
    queryKey: ['friend-requests', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('friend_requests').select('*')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`).order('created_at', { ascending: false });
      if (error) throw error;
      const rows = (data ?? []) as FriendRequest[];
      const otherIds = [...new Set(rows.filter((r) => r.status === 'pending').map((r) => (r.sender_id === userId ? r.receiver_id : r.sender_id)))];
      const profiles = await fetchProfilesByIds(otherIds);
      const map = Object.fromEntries(profiles.map((p) => [p.id, p]));
      return { rows, profiles: map };
    },
    enabled: Boolean(userId),
  });

  const blockedQuery = useQuery({
    queryKey: ['blocked-ids', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('blocks').select('blocked_id').eq('blocker_id', userId);
      if (error) throw error;
      return (data ?? []).map((b) => b.blocked_id as string);
    },
    enabled: Boolean(userId),
  });
  const blockedIds = blockedQuery.data ?? [];

  const searchQuery = useQuery({
    queryKey: ['profile-search', debounced, userId],
    queryFn: () => searchProfiles(debounced, userId),
    enabled: debounced.length >= 2,
  });

  const requests = requestsQuery.data?.rows ?? [];
  const pendingRows = requests.filter((r) => r.status === 'pending');
  const incoming = pendingRows.filter((r) => r.receiver_id === userId);
  const outgoing = pendingRows.filter((r) => r.sender_id === userId);
  const profileOf = (id: string) => requestsQuery.data?.profiles[id];

  const refreshAll = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['friend-ids', userId] }),
      qc.invalidateQueries({ queryKey: ['friend-requests', userId] }),
      qc.invalidateQueries({ queryKey: ['friend-request-badge', userId] }),
      qc.invalidateQueries({ queryKey: ['conversations', userId] }),
    ]);
  };

  const sendRequest = async (target: Profile) => {
    setBusyId(target.id);
    try {
      if (target.id === userId) { toast(t('errors.friendSelf'), 'error'); return; }
      if (blockedIds.includes(target.id)) { toast(t('friends.blocked'), 'error'); return; }
      const { error } = await supabase.from('friend_requests').insert({ sender_id: userId, receiver_id: target.id });
      if (error) {
        if (error.code === '23505') { toast(t('friends.pendingBadge'), 'info'); return; }
        throw error;
      }
      toast(t('toast.requestSent'));
      await refreshAll();
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusyId(null); }
  };

  const respond = async (req: FriendRequest, status: 'accepted' | 'rejected') => {
    setBusyId(req.id);
    try {
      const { error } = await supabase.from('friend_requests').update({ status, responded_at: new Date().toISOString() }).eq('id', req.id);
      if (error) throw error;
      toast(status === 'accepted' ? t('toast.requestAccepted') : t('toast.requestDeclined'));
      await refreshAll();
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusyId(null); }
  };

  const cancelRequest = async (req: FriendRequest) => {
    setBusyId(req.id);
    try {
      const { error } = await supabase.from('friend_requests').update({ status: 'cancelled', responded_at: new Date().toISOString() }).eq('id', req.id);
      if (error) throw error;
      toast(t('toast.requestCancelled'));
      await refreshAll();
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusyId(null); }
  };

  const removeFriend = async () => {
    if (!confirmRemove) return;
    const target = confirmRemove;
    setBusyId(target.id);
    try {
      const [a, b] = [userId, target.id].sort();
      const { error } = await supabase.from('friendships').delete().match({ user_id: a, friend_id: b });
      if (error) throw error;
      toast(t('toast.friendRemoved'));
      setConfirmRemove(null);
      setSelected(null);
      await refreshAll();
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusyId(null); }
  };

  const blockUser = async () => {
    if (!confirmBlock) return;
    const target = confirmBlock;
    setBusyId(target.id);
    try {
      const { error } = await supabase.from('blocks').insert({ blocker_id: userId, blocked_id: target.id });
      if (error && error.code !== '23505') throw error;
      toast(t('toast.blocked'));
      setConfirmBlock(null);
      setSelected(null);
      await refreshAll();
      await qc.invalidateQueries({ queryKey: ['blocked-ids', userId] });
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusyId(null); }
  };

  const messageUser = async (target: Profile) => {
    setBusyId(target.id);
    try {
      const { data, error } = await supabase.rpc('get_or_create_direct', { p_other: target.id });
      if (error) throw error;
      setSelected(null);
      navigate(`/chats/${data as string}`);
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusyId(null); }
  };

  const friendIdSet = useMemo(() => new Set(friendIds), [friendIds]);
  const pendingWith = useMemo(() => new Set(pendingRows.map((r) => (r.sender_id === userId ? r.receiver_id : r.sender_id))), [pendingRows, userId]);
  const sharedCircles = (targetId: string) => (conversations ?? []).filter((c) => c.kind === 'group' && c.members.some((m) => m.user_id === targetId));

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: 'friends', label: t('friends.title'), count: friends.length },
    { value: 'requests', label: t('friends.requests'), count: pendingRows.length },
    { value: 'search', label: t('friends.addFriend') },
  ];

  return (
    <div className="page page-mid">
      <PageHeader title={t('friends.title')} subtitle={t('friends.searchHint')} action={<Button icon={<UserPlus size={17} />} onClick={() => setTab('search')}>{t('friends.addFriend')}</Button>} />
      <Segmented value={tab} onChange={setTab} options={tabs.map((x) => ({ value: x.value, label: (<span>{x.label}{x.count ? ` · ${x.count}` : ''}</span>) }))} className="friends-tabs" />

      {tab === 'friends' && (
        <section className="friends-section">
          {friendsQuery.isLoading || profilesQuery.isLoading ? <PageLoader label={t('friends.loading')} /> : friendsQuery.isError || profilesQuery.isError ? (
            <ErrorState message={t('errors.network')} onRetry={() => { void friendsQuery.refetch(); void profilesQuery.refetch(); }} retryLabel={t('common.retry')} />
          ) : friends.length === 0 ? (
            <EmptyState icon={<Users size={26} />} title={t('friends.empty')} body={t('friends.emptyBody')} action={<Button icon={<Search size={16} />} onClick={() => setTab('search')}>{t('friends.addFriend')}</Button>} />
          ) : (
            <div className="people-grid">
              {[...friends].sort((a, b) => Number(isOnline(presence?.[b.id])) - Number(isOnline(presence?.[a.id])) || a.display_name.localeCompare(b.display_name)).map((p) => {
                const online = isOnline(presence?.[p.id]);
                return (
                  <button key={p.id} type="button" className="person-card" onClick={() => setSelected(p)}>
                    <Avatar name={p.display_name} src={p.avatar_url} size={54} online={online} />
                    <span className="grow">
                      <b className="truncate">{p.display_name}</b>
                      <span className="person-meta truncate">{online ? t('common.online') : p.status_text || `@${p.username}`}</span>
                    </span>
                    <span className="person-card-cta"><MessageCircle size={17} /></span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'requests' && (
        <section className="friends-section stack">
          {requestsQuery.isLoading ? <PageLoader label={t('friends.loading')} /> : requestsQuery.isError ? (
            <ErrorState message={t('errors.network')} onRetry={() => void requestsQuery.refetch()} retryLabel={t('common.retry')} />
          ) : (
            <>
              <div className="section-head"><h2>{t('friends.incoming')}</h2><Badge tone="lavender">{incoming.length}</Badge></div>
              {incoming.length === 0 ? <div className="card card-pad muted small">{t('friends.noRequests')}</div> : (
                <div className="stack-sm">
                  {incoming.map((req) => {
                    const p = profileOf(req.sender_id);
                    if (!p) return null;
                    return (
                      <div key={req.id} className="request-row card">
                        <Avatar name={p.display_name} src={p.avatar_url} size={46} />
                        <button type="button" className="grow request-person" onClick={() => setSelected(p)}>
                          <b className="truncate">{p.display_name}</b>
                          <span className="truncate">@{p.username}</span>
                        </button>
                        <div className="row request-actions">
                          <IconButton label={t('common.accept')} variant="primary" size="sm" disabled={busyId === req.id} onClick={() => void respond(req, 'accepted')}><Check size={17} /></IconButton>
                          <IconButton label={t('common.reject')} variant="surface" size="sm" disabled={busyId === req.id} onClick={() => void respond(req, 'rejected')}><X size={17} /></IconButton>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="section-head" style={{ marginTop: 12 }}><h2>{t('friends.outgoing')}</h2><Badge>{outgoing.length}</Badge></div>
              {outgoing.length === 0 ? <div className="card card-pad muted small">{t('friends.noRequests')}</div> : (
                <div className="stack-sm">
                  {outgoing.map((req) => {
                    const p = profileOf(req.receiver_id);
                    if (!p) return null;
                    return (
                      <div key={req.id} className="request-row card">
                        <Avatar name={p.display_name} src={p.avatar_url} size={44} />
                        <div className="grow"><b className="truncate" style={{ display: 'block' }}>{p.display_name}</b><span className="small muted">@{p.username}</span></div>
                        <Badge tone="peach"><Clock3 size={11} /> {t('common.pending')}</Badge>
                        <Button size="sm" variant="ghost" loading={busyId === req.id} onClick={() => void cancelRequest(req)}>{t('friends.cancelRequest')}</Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {tab === 'search' && (
        <section className="friends-section stack">
          <div className="input-group search-big">
            <Search size={18} />
            <Input id="friend-search-input" value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder={t('friends.search')} autoFocus />
          </div>
          {debounced.length < 2 ? (
            <EmptyState
              icon={<Search size={25} />}
              title={t('friends.addFriend')}
              body={t('friends.emptyBody')}
              action={<Button size="sm" variant="secondary" icon={<Search size={14} />} onClick={() => document.getElementById('friend-search-input')?.focus()}>{t('common.search')}</Button>}
              compact
            />
          ) : searchQuery.isLoading ? <PageLoader label={t('friends.loading')} /> : searchQuery.isError ? (
            <ErrorState message={t('errors.network')} onRetry={() => void searchQuery.refetch()} retryLabel={t('common.retry')} />
          ) : searchQuery.data?.length === 0 ? (
            <EmptyState
              icon={<Users size={24} />}
              title={t('chats.noPeople')}
              body={t('friends.search')}
              action={<Button size="sm" variant="secondary" onClick={() => setSearchText('')}>{t('friends.clearSearch')}</Button>}
              compact
            />
          ) : (
            <div className="stack-sm">
              {(searchQuery.data ?? []).map((p) => {
                const isFriend = friendIdSet.has(p.id);
                const isPending = pendingWith.has(p.id);
                const isBlocked = blockedIds.includes(p.id);
                return (
                  <div key={p.id} className="request-row card">
                    <button type="button" className="row grow" style={{ background: 'none', border: 'none', textAlign: 'left', padding: 0, minWidth: 0 }} onClick={() => setSelected(p)}>
                      <Avatar name={p.display_name} src={p.avatar_url} size={46} />
                      <span className="grow"><b className="truncate" style={{ display: 'block' }}>{p.display_name}</b><span className="small muted">@{p.username}</span></span>
                    </button>
                    {isBlocked ? <Badge tone="danger"><Ban size={11} /> {t('friends.blocked')}</Badge>
                      : isFriend ? <Button size="sm" variant="secondary" icon={<MessageCircle size={14} />} loading={busyId === p.id} onClick={() => void messageUser(p)}>{t('friends.message')}</Button>
                        : isPending ? <Badge tone="peach"><Clock3 size={11} /> {t('friends.pendingBadge')}</Badge>
                          : <Button size="sm" icon={<UserPlus size={14} />} loading={busyId === p.id} onClick={() => void sendRequest(p)}>{t('friends.sendRequest')}</Button>}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Friend profile */}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.display_name} subtitle={selected ? `@${selected.username}` : ''}>
        {selected && (
          <div className="profile-sheet">
            <div className="profile-sheet-head">
              <Avatar name={selected.display_name} src={selected.avatar_url} size={82} online={friendIdSet.has(selected.id) ? isOnline(presence?.[selected.id]) : undefined} />
              <div className="grow">
                <h3>{selected.display_name}</h3>
                <p className="muted small">{selected.status_text || selected.bio || t('profile.noBio')}</p>
                {friendIdSet.has(selected.id) && <Badge tone="mint" className="mt-6">{t('friends.friendSince', { date: formatDate(selected.created_at, lang) })}</Badge>}
              </div>
            </div>
            {selected.bio && selected.status_text && <p className="profile-bio">{selected.bio}</p>}
            {friendIdSet.has(selected.id) && (
              <div>
                <span className="field-label" style={{ marginBottom: 7 }}>{t('friends.sharedCircles')}</span>
                <div className="row wrap">
                  {sharedCircles(selected.id).length === 0 ? <span className="small faint">—</span> : sharedCircles(selected.id).map((c) => (
                    <Badge key={c.id} tone="lavender">{c.titleResolved}</Badge>
                  ))}
                </div>
              </div>
            )}
            <div className="profile-sheet-actions">
              {!blockedIds.includes(selected.id) && <Button full icon={<MessageCircle size={17} />} loading={busyId === selected.id} onClick={() => void messageUser(selected)}>{t('friends.message')}</Button>}
              {friendIdSet.has(selected.id) && <Button variant="secondary" icon={<UserMinus size={16} />} onClick={() => setConfirmRemove(selected)}>{t('friends.removeFriend')}</Button>}
              {!friendIdSet.has(selected.id) && !pendingWith.has(selected.id) && !blockedIds.includes(selected.id) && <Button variant="secondary" icon={<UserPlus size={16} />} loading={busyId === selected.id} onClick={() => void sendRequest(selected)}>{t('friends.sendRequest')}</Button>}
              <Button variant="ghost" icon={<Flag size={16} />} onClick={() => setReportTarget(selected)}>{t('common.report')}</Button>
              {!blockedIds.includes(selected.id) && <Button variant="danger" icon={<Ban size={16} />} onClick={() => setConfirmBlock(selected)}>{t('common.block')}</Button>}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmRemove)} onClose={() => setConfirmRemove(null)} onConfirm={() => void removeFriend()}
        title={t('friends.removeFriend')} body={confirmRemove ? t('friends.removeConfirm', { name: confirmRemove.display_name }) : ''}
        confirmLabel={t('common.remove')} cancelLabel={t('common.cancel')} danger loading={Boolean(busyId)}
      />
      <ConfirmDialog
        open={Boolean(confirmBlock)} onClose={() => setConfirmBlock(null)} onConfirm={() => void blockUser()}
        title={t('common.block')} body={confirmBlock ? t('friends.blockConfirm', { name: confirmBlock.display_name }) : ''}
        confirmLabel={t('common.block')} cancelLabel={t('common.cancel')} danger loading={Boolean(busyId)}
      />
      <ReportModal open={Boolean(reportTarget)} onClose={() => setReportTarget(null)} reportedUserId={reportTarget?.id} name={reportTarget?.display_name} />
    </div>
  );
}
