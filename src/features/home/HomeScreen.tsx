import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, CalendarDays, Gamepad2, Heart, MessageCircle, MoonStar, Plus, RefreshCw, Search, Sparkles, UserPlus, Users, Wind,
} from 'lucide-react';
import { Avatar, Badge, Button, EmptyState, ErrorState, Spinner } from '../../components/ui';
import { useAuthStore } from '../../stores/auth';
import { useConversations, useFriendProfiles, usePresenceMap } from '../../hooks/useChat';
import { useT } from '../../i18n';
import { GAMES, gameTagline, gameTitle } from '../games/catalog';
import { DEEP_TALK, FRIENDSHIP, contentText, pickRandom } from '../games/content';
import { clockTime, isOnline, timeAgo } from '../../lib/utils';
import { anniversarySummary, formatDateKey, type Milestone } from '../../lib/anniversary';
import { dailyLineFor } from './dailyLines';
import type { ContentItem } from '../../types';

function isQuietNow(quiet: { quiet_hours_enabled: boolean; quiet_start: string; quiet_end: string } | null | undefined): boolean {
  if (!quiet?.quiet_hours_enabled) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = quiet.quiet_start.split(':').map(Number);
  const [eh, em] = quiet.quiet_end.split(':').map(Number);
  const start = sh * 60 + sm; const end = eh * 60 + em;
  return start <= end ? cur >= start && cur < end : cur >= start || cur < end;
}

function milestoneLabel(m: Milestone, t: (key: string, vars?: Record<string, string | number>) => string): string {
  if (m.kind === 'days100') return t('home.milestone100');
  if (m.kind === 'days500') return t('home.milestone500');
  return m.years === 1 ? t('home.milestoneYear') : t('home.milestoneYears', { count: m.years ?? 1 });
}

function milestoneDaysLeft(m: Milestone, t: (key: string, vars?: Record<string, string | number>) => string): string {
  if (m.daysLeft === 0) return t('home.milestoneToday');
  if (m.daysLeft === 1) return t('home.milestoneOneDayLeft');
  return t('home.milestoneDaysLeft', { count: m.daysLeft });
}

function lastGameFromStorage(): string | null {
  try {
    const raw = localStorage.getItem('kazeternal-last-game');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { key?: string };
    return parsed.key && GAMES.some((g) => g.key === parsed.key) ? parsed.key : null;
  } catch { return null; }
}

export function HomeScreen() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { profile, settings } = useAuthStore();
  const userId = profile?.id;
  const { data: conversations, isLoading: loadingConvs, isError: convsError, refetch: refetchConvs } = useConversations();
  const { data: friends = [] } = useFriendProfiles();
  const friendIds = useMemo(() => friends.map((f) => f.id), [friends]);
  const { data: presence } = usePresenceMap(friendIds, friendIds.length > 0);

  const anniversary = useMemo(() => anniversarySummary(profile?.anniversary_date ?? null), [profile?.anniversary_date]);
  const dailyLine = useMemo(() => dailyLineFor(new Date(), lang), [lang]);
  const starterPool = useMemo(() => [...FRIENDSHIP, ...DEEP_TALK], []);
  const [starter, setStarter] = useState<ContentItem | null>(() => pickRandom(starterPool));
  const lastGame = useMemo(() => lastGameFromStorage(), []);
  const lastGameDef = lastGame ? GAMES.find((g) => g.key === lastGame) : null;

  const hour = new Date().getHours();
  const greeting = hour < 5 ? t('home.evening') : hour < 12 ? t('home.morning') : hour < 18 ? t('home.afternoon') : t('home.evening');
  const quiet = isQuietNow(settings);
  const active = (conversations ?? []).filter((c) => !c.myMembership.archived);
  const recent = active.slice(0, 4);
  const circles = active.filter((c) => c.kind === 'group').slice(0, 3);
  const onlineFriends = friends.filter((f) => isOnline(presence?.[f.id])).sort((a, b) => a.display_name.localeCompare(b.display_name));
  const suggested = GAMES.filter((g) => g.featured && g.key !== lastGame).slice(0, 4);

  return (
    <div className="page home-page">
      <section className="couple-days">
        {anniversary ? (
          <>
            <div className="couple-days-main">
              <span className="couple-days-label">{t('home.daysTogether')}</span>
              <div className="couple-days-number">{anniversary.days.toLocaleString(lang)}</div>
              <span className="couple-days-date">{t('home.togetherSince', { date: formatDateKey(anniversary.dateKey, lang) })}</span>
            </div>
            <div className="couple-milestone">
              <span className="couple-milestone-label"><Heart size={13} /> {t('home.milestoneNext')}</span>
              <b>{milestoneLabel(anniversary.nextMilestone, t)}</b>
              <span className="couple-milestone-days">{milestoneDaysLeft(anniversary.nextMilestone, t)}</span>
              <small>{formatDateKey(anniversary.nextMilestone.dateKey, lang)}</small>
            </div>
          </>
        ) : (
          <div className="couple-days-empty">
            <span className="couple-days-empty-icon"><CalendarDays size={22} /></span>
            <div className="grow">
              <b>{t('home.setAnniversaryTitle')}</b>
              <p>{t('home.setAnniversaryPrompt')}</p>
            </div>
            <Button size="sm" variant="secondary" icon={<ArrowRight size={15} />} onClick={() => navigate('/profile/edit')}>{t('home.setAnniversaryAction')}</Button>
          </div>
        )}
      </section>

      <section className="home-hero">
        <div className="hero-copy">
          <span className="welcome-tagline">{t('brand.tagline')}</span>
          <h1>{greeting}, <em>{profile?.display_name?.split(' ')[0] || t('home.friendFallback')}</em></h1>
          <p>{t('home.subtitle')}</p>
          <div className="quick-grid">
            <button type="button" className="quick-card quick-lavender" onClick={() => navigate('/chats?new=1')}>
              <span className="quick-ic"><Plus size={19} /></span>
              <span><b>{t('home.quickNewChat')}</b><small>{t('chats.startDirect')}</small></span>
            </button>
            <button type="button" className="quick-card quick-mint" onClick={() => navigate('/games')}>
              <span className="quick-ic"><Gamepad2 size={19} /></span>
              <span><b>{t('home.quickPlay')}</b><small>{t('games.subtitle')}</small></span>
            </button>
            <button type="button" className="quick-card quick-peach" onClick={() => navigate('/friends?tab=search')}>
              <span className="quick-ic"><UserPlus size={19} /></span>
              <span><b>{t('home.quickFindFriends')}</b><small>{t('friends.searchHint')}</small></span>
            </button>
          </div>
        </div>
        <div className="hero-starter">
          <div className="hero-starter-top">
            <span className="hero-starter-label"><Sparkles size={14} /> {t('home.starterTitle')}</span>
            <button type="button" className="icon-btn icon-btn-sm" aria-label={t('common.regenerate')} onClick={() => setStarter(pickRandom(starterPool, starter ?? undefined))}>
              <RefreshCw size={15} />
            </button>
          </div>
          <p className="hero-starter-text">{starter ? contentText(starter, lang) : ''}</p>
          <div className="hero-starter-foot">
            <span className="hero-starter-quote">“{t('brand.meaning')}”</span>
            <span className="wind-lines" aria-hidden="true"><i /><i /><i /></span>
          </div>
        </div>
      </section>

      {quiet && (
        <div className="quiet-banner"><MoonStar size={15} /><span>{t('home.becauseQuiet', { time: settings?.quiet_end || '08:00' })}</span></div>
      )}

      <div className="home-columns">
        <section className="home-block">
          <div className="daily-card">
            <div className="grow">
              <span className="daily-card-label"><Heart size={12} /> {t('home.dailyTitle')}</span>
              <p className="daily-card-text">{dailyLine}</p>
            </div>
            <span className="daily-card-mark" aria-hidden="true"><Wind size={17} /></span>
          </div>
          <div className="section-head">
            <h2>{t('home.recentChats')}</h2>
            <button type="button" className="link" onClick={() => navigate('/chats')}>{t('common.viewAll')} <ArrowRight size={13} /></button>
          </div>
          {loadingConvs ? <div className="page-loader" style={{ minHeight: 120 }}><Spinner /><span>{t('common.loading')}</span></div> : convsError ? (
            <ErrorState message={t('errors.network')} onRetry={() => void refetchConvs()} retryLabel={t('common.retry')} />
          ) : recent.length === 0 ? (
            <EmptyState icon={<MessageCircle size={25} />} title={t('home.noChats')} body={t('home.noChatsBody')} action={<Button size="sm" icon={<Plus size={15} />} onClick={() => navigate('/chats?new=1')}>{t('home.startChat')}</Button>} compact />
          ) : (
            <div className="convo-cards">
              {recent.map((c) => {
                const online = c.kind === 'direct' && c.other ? isOnline(presence?.[c.other.id]) : undefined;
                const preview = c.lastMessage ? (c.lastMessage.deleted_at ? t('chats.deleted') : c.lastMessage.kind === 'text' ? c.lastMessage.body : c.lastMessage.kind === 'poll' ? `📊 ${c.lastMessage.body}` : c.lastMessage.kind === 'voice' ? `🎙️ ${t('chats.voice')}` : c.lastMessage.kind === 'image' ? `📷 ${t('chats.photo')}` : c.lastMessage.kind === 'video' ? `🎬 ${t('chats.video')}` : `📎 ${t('chats.file')}`) : t('chats.noMessages');
                return (
                  <button key={c.id} type="button" className="convo-card" onClick={() => navigate(`/chats/${c.id}`)}>
                    <div className="convo-card-top">
                      {c.kind === 'group' ? (
                        <span className="avatar group-avatar" style={{ width: 48, height: 48 }}>
                          {c.avatar_url ? <img src={c.avatar_url} alt="" /> : <span className="avatar-fallback tone-lavender"><Users size={20} /></span>}
                        </span>
                      ) : <Avatar name={c.titleResolved} src={c.other?.avatar_url} size={48} online={online} />}
                      <span className="convo-card-meta">
                        <b className="truncate">{c.titleResolved}</b>
                        <small>{c.lastMessage ? timeAgo(c.lastMessage.created_at, lang) : c.kind === 'group' ? `${c.members.length} ${t('common.members')}` : `@${c.other?.username || ''}`}</small>
                      </span>
                      {c.unread > 0 && <span className="unread-badge">{c.unread > 99 ? '99+' : c.unread}</span>}
                    </div>
                    <p className="convo-preview clamp-2">{preview}</p>
                    {c.kind === 'group' && (
                      <div className="mini-stack">
                        {c.members.slice(0, 4).map((m) => <Avatar key={m.user_id} name={m.profile.display_name} src={m.profile.avatar_url} size={20} />)}
                        <span>{c.members.length} {t('common.members')}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <aside className="home-side">
          <section className="home-block">
            <div className="section-head">
              <h2>{t('home.friendActivity')}</h2>
              {onlineFriends.length > 0 && <Badge tone="mint">{t('home.friendsOnline', { count: onlineFriends.length })}</Badge>}
            </div>
            <div className="card card-pad activity-card">
              {onlineFriends.length === 0 ? (
                <div className="activity-empty">
                  <span className="mini-orbit"><Wind size={18} /></span>
                  <p>{t('home.noActivity')}</p>
                  <Button size="sm" variant="secondary" icon={<Search size={14} />} onClick={() => navigate('/friends?tab=search')}>{t('home.quickFindFriends')}</Button>
                </div>
              ) : (
                <div className="activity-list">
                  {onlineFriends.slice(0, 5).map((f) => (
                    <button key={f.id} type="button" className="activity-row" onClick={() => navigate('/friends')}>
                      <Avatar name={f.display_name} src={f.avatar_url} size={38} online />
                      <span className="grow"><b>{f.display_name}</b><small>{f.status_text || t('common.online')}</small></span>
                      <span className="online-chip" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="home-block">
            <div className="section-head">
              <h2>{t('home.groups')}</h2>
              <button type="button" className="link" onClick={() => navigate('/chats?new=group')}><Plus size={13} /> {t('home.newCircle')}</button>
            </div>
            {circles.length === 0 ? (
              <div className="card card-pad circle-empty"><Users size={20} /><span>{t('home.noGroups')}</span><button type="button" className="text-link" onClick={() => navigate('/chats?new=group')}>{t('home.newCircle')}</button></div>
            ) : (
              <div className="card circle-list">
                {circles.map((c) => (
                  <button key={c.id} type="button" className="circle-row" onClick={() => navigate(`/chats/${c.id}`)}>
                    <span className="avatar group-avatar" style={{ width: 38, height: 38 }}>
                      {c.avatar_url ? <img src={c.avatar_url} alt="" /> : <span className="avatar-fallback tone-mint"><Users size={17} /></span>}
                    </span>
                    <span className="grow"><b>{c.titleResolved}</b><small>{c.lastMessage ? `${c.lastMessage.body.slice(0, 48)}` : `${c.members.length} ${t('common.members')}`}</small></span>
                    {c.unread > 0 && <span className="unread-dot" />}
                  </button>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      {lastGameDef && (
        <section className="home-block continue-block">
          <div className="section-head"><h2>{t('home.continuePlaying')}</h2></div>
          <div className="continue-card">
            <span className={`game-emoji game-${lastGameDef.accent}`}>{lastGameDef.emoji}</span>
            <div className="grow"><b>{gameTitle(lastGameDef, lang)}</b><p>{gameTagline(lastGameDef, lang)}</p></div>
            <Button size="sm" icon={<ArrowRight size={15} />} onClick={() => navigate(`/games/${lastGameDef.key}`)}>{t('games.play')}</Button>
          </div>
        </section>
      )}

      <section className="home-block">
        <div className="section-head">
          <h2>{t('home.suggestedGames')}</h2>
          <button type="button" className="link" onClick={() => navigate('/games')}>{t('common.viewAll')} <ArrowRight size={13} /></button>
        </div>
        <div className="game-strip">
          {suggested.map((g) => (
            <button key={g.key} type="button" className="game-mini" onClick={() => navigate(`/games/${g.key}`)}>
              <span className={`game-emoji game-${g.accent}`}>{g.emoji}</span>
              <span className="grow"><b>{gameTitle(g, lang)}</b><small>{gameTagline(g, lang)}</small></span>
              <span className="game-mini-meta">{g.minutes}′</span>
            </button>
          ))}
        </div>
      </section>

      <footer className="home-foot">
        <span>{t('brand.tagline')}</span>
        <span>·</span>
        <span>{t('brand.sharedE')}</span>
      </footer>
    </div>
  );
}
