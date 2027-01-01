import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Archive, BellOff, Check, Hash, MessageCircle, Plus, Search, Users, X,
} from 'lucide-react';
import {
  Avatar, Badge, Button, EmptyState, ErrorState, FieldShell, Input, Modal, PageHeader, Segmented, Spinner, Textarea,
} from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { useConversations, useFriendProfiles, usePresenceMap } from '../../hooks/useChat';
import { useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { clockTime, cn, getErrorMessage, isOnline, timeAgo } from '../../lib/utils';
import { searchProfiles } from '../../services/chat';
import type { ConversationSummary, Profile } from '../../types';

type ChatTab = 'all' | 'unread' | 'circles' | 'archived';
type NewTab = 'direct' | 'circle' | 'join';

function previewFor(c: ConversationSummary, t: (key: string, vars?: Record<string, string | number>) => string, lang: string): string {
  const m = c.lastMessage;
  if (!m) return c.kind === 'group' ? `${c.members.length} ${t('common.members')}` : t('chats.noMessages');
  if (m.deleted_at) return t('chats.deleted');
  if (m.kind === 'text') return m.body;
  if (m.kind === 'poll') return `📊 ${m.body}`;
  if (m.kind === 'voice') return `🎙️ ${t('chats.voice')}`;
  if (m.kind === 'image') return `📷 ${t('chats.photo')}`;
  if (m.kind === 'video') return `🎬 ${t('chats.video')}`;
  if (m.kind === 'gif') return `✨ ${t('chats.gif')}`;
  if (m.kind === 'sticker') return `${m.body} ${t('chats.sticker')}`;
  return `📎 ${typeof m.metadata?.name === 'string' ? m.metadata.name : t('chats.file')}`;
}

export function ChatsScreen() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  const { data: conversations, isLoading, isError, refetch } = useConversations();
  const { data: friends = [] } = useFriendProfiles();
  const [tab, setTab] = useState<ChatTab>('all');
  const [searchText, setSearchText] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [newTab, setNewTab] = useState<NewTab>('direct');

  useEffect(() => {
    const mode = params.get('new');
    if (mode) {
      setNewTab(mode === 'group' ? 'circle' : 'direct');
      setNewOpen(true);
      const next = new URLSearchParams(params);
      next.delete('new');
      setParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const friendIds = useMemo(() => friends.map((f) => f.id), [friends]);
  const { data: presence } = usePresenceMap(friendIds, friendIds.length > 0);
  const list = conversations ?? [];
  const archivedCount = list.filter((c) => c.myMembership.archived).length;
  const unreadCount = list.filter((c) => !c.myMembership.archived && c.unread > 0).length;
  const circleCount = list.filter((c) => !c.myMembership.archived && c.kind === 'group').length;

  const filtered = list.filter((c) => {
    if (tab === 'archived') return c.myMembership.archived;
    if (c.myMembership.archived) return false;
    if (tab === 'unread' && c.unread === 0) return false;
    if (tab === 'circles' && c.kind !== 'group') return false;
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      return c.titleResolved.toLowerCase().includes(q) || (c.lastMessage?.body || '').toLowerCase().includes(q) || (c.other?.username || '').toLowerCase().includes(q);
    }
    return true;
  });

  const openChat = (id: string) => navigate(`/chats/${id}`);

  const tabs: { value: ChatTab; label: string; count?: number }[] = [
    { value: 'all', label: t('chats.all') },
    { value: 'unread', label: t('chats.unread'), count: unreadCount },
    { value: 'circles', label: t('chats.circles'), count: circleCount },
    { value: 'archived', label: t('chats.archived'), count: archivedCount },
  ];

  return (
    <div className="page page-mid chats-page">
      <PageHeader
        title={t('chats.title')}
        subtitle={t('brand.tagline')}
        action={<Button icon={<Plus size={17} />} onClick={() => { setNewTab('direct'); setNewOpen(true); }}>{t('chats.newChat')}</Button>}
      />
      <div className="chats-toolbar">
        <div className="input-group chat-search">
          <Search size={17} />
          <Input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder={t('chats.search')} />
          {searchText && <button type="button" className="input-action icon-btn icon-btn-sm" aria-label={t('chats.clearSearch')} onClick={() => setSearchText('')}><X size={15} /></button>}
        </div>
        <Segmented value={tab} onChange={setTab} options={tabs.map((x) => ({ value: x.value, label: <span>{x.label}{x.count ? ` · ${x.count}` : ''}</span> }))} className="chats-tabs" />
      </div>

      {tab === 'archived' && <div className="archived-note"><Archive size={14} /> {t('chats.archivedNotice')}</div>}

      {isLoading ? (
        <div className="chat-list card">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="chat-row skeleton-row"><span className="skeleton" style={{ width: 50, height: 50, borderRadius: 99 }} /><span className="grow"><i className="skeleton" style={{ width: '38%', height: 13, display: 'block', marginBottom: 8 }} /><i className="skeleton" style={{ width: '70%', height: 11, display: 'block' }} /></span></div>)}</div>
      ) : isError ? (
        <ErrorState message={t('errors.network')} onRetry={() => void refetch()} retryLabel={t('common.retry')} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={tab === 'archived' ? <Archive size={25} /> : tab === 'circles' ? <Users size={25} /> : <MessageCircle size={25} />}
          title={searchText ? t('chats.noPeople') : tab === 'archived' ? t('chats.emptyArchivedTitle') : tab === 'unread' ? t('chats.emptyUnreadTitle') : tab === 'circles' ? t('chats.emptyCirclesTitle') : t('chats.empty')}
          body={searchText ? t('chats.search') : tab === 'archived' ? t('chats.emptyArchivedBody') : tab === 'unread' ? t('chats.emptyUnreadBody') : tab === 'circles' ? t('chats.emptyCirclesBody') : t('chats.emptyBody')}
          action={searchText ? (
            <Button size="sm" variant="secondary" onClick={() => setSearchText('')}>{t('chats.clearSearch')}</Button>
          ) : tab === 'all' ? (
            <Button size="sm" icon={<Plus size={15} />} onClick={() => { setNewTab('direct'); setNewOpen(true); }}>{t('chats.newChat')}</Button>
          ) : tab === 'circles' ? (
            <Button size="sm" icon={<Users size={15} />} onClick={() => { setNewTab('circle'); setNewOpen(true); }}>{t('chats.newCircle')}</Button>
          ) : (
            <Button size="sm" variant="secondary" icon={<MessageCircle size={15} />} onClick={() => setTab('all')}>{t('chats.browseAll')}</Button>
          )}
        />
      ) : (
        <div className="chat-list card">
          {filtered.map((c) => {
            const online = c.kind === 'direct' && c.other ? isOnline(presence?.[c.other.id]) : undefined;
            const typingPreview = previewFor(c, t, lang);
            const fromMe = c.lastMessage?.sender_id === userId;
            const nameForMe = fromMe ? `${t('common.you')}: ` : '';
            return (
              <button key={c.id} type="button" className={cn('chat-row', c.unread > 0 && 'has-unread')} onClick={() => openChat(c.id)}>
                {c.kind === 'group' ? (
                  <span className="avatar group-avatar" style={{ width: 52, height: 52 }}>
                    {c.avatar_url ? <img src={c.avatar_url} alt="" /> : <span className="avatar-fallback tone-lavender"><Users size={21} /></span>}
                  </span>
                ) : (
                  <Avatar name={c.titleResolved} src={c.other?.avatar_url} size={52} online={online} />
                )}
                <span className="chat-row-main">
                  <span className="chat-row-top">
                    <b className="truncate">{c.titleResolved}</b>
                    {c.lastMessage && <small className="chat-time">{timeAgo(c.lastMessage.created_at, lang)}</small>}
                  </span>
                  <span className="chat-row-bottom">
                    <span className={cn('chat-preview truncate', c.unread > 0 && 'is-unread')}>
                      {c.kind === 'group' && <Users size={12} style={{ verticalAlign: -1, marginRight: 4 }} />}
                      {nameForMe}{typingPreview}
                    </span>
                    <span className="chat-row-meta">
                      {c.myMembership.muted && <BellOff size={13} className="faint" />}
                      {c.unread > 0 && <span className="unread-badge">{c.unread > 99 ? '99+' : c.unread}</span>}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <NewChatModal
        open={newOpen}
        initialTab={newTab}
        onClose={() => setNewOpen(false)}
        onCreated={(id) => {
          setNewOpen(false);
          void qc.invalidateQueries({ queryKey: ['conversations', userId] });
          navigate(`/chats/${id}`);
        }}
      />
    </div>
  );
}

function NewChatModal({
  open, initialTab, onClose, onCreated,
}: { open: boolean; initialTab: NewTab; onClose: () => void; onCreated: (id: string) => void }) {
  const { t } = useT();
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id) as string;
  const [tab, setTab] = useState<NewTab>(initialTab);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [circleName, setCircleName] = useState('');
  const [circleDesc, setCircleDesc] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [joinCode, setJoinCode] = useState('');
  const { data: friends = [], isLoading: loadingFriends } = useFriendProfiles();

  useEffect(() => {
    if (!open) return;
    setTab(initialTab); setQuery(''); setDebounced(''); setError('');
    setCircleName(''); setCircleDesc(''); setSelected(new Set()); setJoinCode(''); setBusyId(null);
  }, [open, initialTab]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const searchQuery = useQuery({
    queryKey: ['chat-person-search', debounced, userId],
    queryFn: () => searchProfiles(debounced, userId),
    enabled: open && tab === 'direct' && debounced.length >= 2,
  });

  const directList: Profile[] = debounced.length >= 2 ? (searchQuery.data ?? []) : friends;
  const friendIds = new Set(friends.map((f) => f.id));

  const startDirect = async (p: Profile) => {
    setBusyId(p.id); setError('');
    try {
      if (p.id === userId) { setError(t('errors.friendSelf')); return; }
      const { data, error: rpcError } = await supabase.rpc('get_or_create_direct', { p_other: p.id });
      if (rpcError) throw rpcError;
      onCreated(data as string);
    } catch (err) {
      const msg = getErrorMessage(err, t('errors.generic'));
      setError(/only accepts messages from friends/i.test(msg) ? t('chats.requestUnavailable') : msg);
    } finally { setBusyId(null); }
  };

  const createCircle = async () => {
    setError('');
    if (!circleName.trim()) { setError(t('errors.required')); return; }
    setBusyId('create');
    try {
      const { data, error: rpcError } = await supabase.rpc('create_group', {
        p_title: circleName.trim(), p_description: circleDesc.trim(), p_member_ids: [...selected], p_avatar_url: null,
      });
      if (rpcError) throw rpcError;
      onCreated(data as string);
    } catch (err) {
      setError(getErrorMessage(err, t('errors.generic')));
    } finally { setBusyId(null); }
  };

  const joinCircle = async () => {
    setError('');
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 6) { setError(t('chats.enterCode')); return; }
    setBusyId('join');
    try {
      const { data, error: rpcError } = await supabase.rpc('join_group_by_code', { p_code: code });
      if (rpcError) throw rpcError;
      onCreated(data as string);
    } catch (err) {
      setError(getErrorMessage(err, t('errors.generic')));
    } finally { setBusyId(null); }
  };

  const toggleSelected = (id: string) => {
    setSelected((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  };

  return (
    <Modal open={open} onClose={onClose} title={t('chats.newChatTitle')} subtitle={t('chats.searchPeople')} size="md">
      <div className="stack">
        <Segmented value={tab} onChange={(v) => { setTab(v); setError(''); }} options={[
          { value: 'direct', label: t('chats.newChat') }, { value: 'circle', label: t('chats.newCircle') }, { value: 'join', label: t('chats.joinCircle') },
        ]} />
        {error && <div className="form-error" role="alert">{error}</div>}
        {tab === 'direct' && (
          <>
            <div className="input-group"><Search size={17} /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('chats.searchPeople')} autoFocus /></div>
            {debounced.length >= 2 && searchQuery.isLoading ? <div className="page-loader" style={{ minHeight: 100 }}><Spinner size={18} /><span>{t('common.loading')}</span></div> : (
              <div className="picker-list">
                {debounced.length < 2 && <span className="field-label">{t('friends.title')}</span>}
                {directList.length === 0 ? (
                  <EmptyState
                    icon={<Users size={22} />}
                    title={debounced.length >= 2 ? t('chats.noPeople') : t('friends.empty')}
                    body={debounced.length >= 2 ? t('friends.search') : t('friends.emptyBody')}
                    action={debounced.length >= 2
                      ? <Button size="sm" variant="secondary" onClick={() => setQuery('')}>{t('chats.clearSearch')}</Button>
                      : <Button size="sm" variant="secondary" onClick={() => { onClose(); navigate('/friends?tab=search'); }}>{t('friends.addFriend')}</Button>}
                    compact
                  />
                ) : directList.map((p) => (
                  <button key={p.id} type="button" className="picker-row" disabled={busyId === p.id} onClick={() => void startDirect(p)}>
                    <Avatar name={p.display_name} src={p.avatar_url} size={42} />
                    <span className="grow"><b>{p.display_name}</b><small>@{p.username}</small></span>
                    {!friendIds.has(p.id) && <Badge tone="neutral">{t('friends.addFriend')}</Badge>}
                    {busyId === p.id ? <Spinner size={16} /> : <MessageCircle size={17} className="faint" />}
                  </button>
                ))}
                {debounced.length < 2 && directList.length > 0 && <p className="form-note">{t('friends.searchHint')}</p>}
              </div>
            )}
          </>
        )}
        {tab === 'circle' && (
          <>
            <FieldShell label={t('chats.circleName')}>
              <Input value={circleName} onChange={(e) => setCircleName(e.target.value)} maxLength={60} placeholder={t('chats.circleNamePlaceholder')} />
            </FieldShell>
            <FieldShell label={t('chats.circleDesc')} optional={t('common.optional')}>
              <Input value={circleDesc} onChange={(e) => setCircleDesc(e.target.value)} maxLength={200} placeholder={t('chats.circleDescPlaceholder')} />
            </FieldShell>
            <div>
              <span className="field-label" style={{ marginBottom: 7 }}>{t('chats.chooseMembers')} {selected.size > 0 && <em>{selected.size}</em>}</span>
              {loadingFriends ? <div className="page-loader" style={{ minHeight: 80 }}><Spinner size={18} /><span>{t('common.loading')}</span></div> : friends.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Users size={22} />}
                  title={t('friends.empty')}
                  body={t('friends.emptyBody')}
                  action={<Button size="sm" variant="secondary" onClick={() => { onClose(); navigate('/friends?tab=search'); }}>{t('friends.addFriend')}</Button>}
                />
              ) : (
                <div className="chip-select">
                  {friends.map((p) => (
                    <button key={p.id} type="button" className={cn('select-chip', selected.has(p.id) && 'is-selected')} onClick={() => toggleSelected(p.id)}>
                      <Avatar name={p.display_name} src={p.avatar_url} size={26} />
                      <span>{p.display_name}</span>
                      {selected.has(p.id) && <Check size={13} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button full loading={busyId === 'create'} icon={<Users size={16} />} onClick={() => void createCircle()}>{t('chats.createCircle')}</Button>
          </>
        )}
        {tab === 'join' && (
          <>
            <FieldShell label={t('chats.enterCode')} hint={t('chats.inviteCode')}>
              <Input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} placeholder="KAZE26" className="code-input" maxLength={6} autoCapitalize="characters" />
            </FieldShell>
            <Button full loading={busyId === 'join'} icon={<Hash size={16} />} onClick={() => void joinCircle()}>{t('common.join')}</Button>
          </>
        )}
      </div>
    </Modal>
  );
}
