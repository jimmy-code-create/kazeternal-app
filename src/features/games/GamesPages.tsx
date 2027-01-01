import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Clock3, DoorOpen, Gamepad2, History, Play, Plus, Shuffle, Sparkles, Users,
} from 'lucide-react';
import { Badge, Button, EmptyState, ErrorState, Input, PageLoader } from '../../components/ui';
import { useT } from '../../i18n';
import { supabase, uniqueChannel } from '../../lib/supabase';
import { getErrorMessage } from '../../lib/utils';
import { useAuthStore } from '../../stores/auth';
import { toast } from '../../stores/ui';
import type { GamePlayer, GameRoom } from '../../types';
import { CATALOG, CATEGORY_META, GAMES, gameDesc, gameHow, gameTagline, gameTitle, type GameCategory, type GameDef } from './catalog';
import { GameRoomLobby, OnlineGame } from './OnlineGame';
import { LocalGame } from './LocalGame';
import { addGameHistory, getGameHistory, rememberLastGame } from './history';

function modeLabel(g: GameDef, t: (k: string, v?: Record<string, string | number>) => string): string[] {
  const out: string[] = [];
  if (g.modes.includes('solo') && g.playersMin <= 1) out.push(t('games.singlePlayer'));
  if (g.modes.includes('local') || (g.modes.includes('solo') && g.playersMin > 1)) out.push(t('games.passPlay'));
  if (g.modes.includes('online')) out.push(t('games.multiplayer'));
  return out;
}

function timeAgo(iso: string, lang: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(lang, { month: 'short', day: 'numeric' });
}

/* ================== Games library ================== */
export function GamesScreen() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const featured = GAMES.filter((g) => g.featured);
  const [heroIdx, setHeroIdx] = useState(0);
  const hero = featured.length > 0 ? featured[heroIdx % featured.length] : null;
  const [history] = useState(() => getGameHistory());
  const categories: GameCategory[] = ['conversation', 'word', 'multiplayer'];

  if (GAMES.length === 0) {
    return (
      <div className="page games-page">
        <div className="page-title-row">
          <div><h1 className="page-h1">{t('games.title')}</h1><p className="page-sub">{t('games.subtitle')}</p></div>
        </div>
        <EmptyState
          icon={<Gamepad2 size={26} />}
          title={t('games.emptyTitle')}
          body={t('games.emptyBody')}
          action={<Button onClick={() => navigate('/')}>{t('games.backHome')}</Button>}
        />
      </div>
    );
  }

  return (
    <div className="page games-page">
      <div className="page-title-row">
        <div><h1 className="page-h1">{t('games.title')}</h1><p className="page-sub">{t('games.subtitle')}</p></div>
        <span className="page-deco">{hero ? CATALOG[hero.key]?.emoji : null}</span>
      </div>

      {hero && (
        <section className={`games-hero accent-${hero.accent}`}>
          <div className="games-hero-glow" aria-hidden="true" />
          <div className="games-hero-copy">
            <Badge tone={hero.accent}>{t('games.featured')}</Badge>
            <h2>{gameTitle(hero, lang)}</h2>
            <p>{gameTagline(hero, lang)}</p>
            <div className="games-hero-actions">
              <Button icon={<Play size={16} />} onClick={() => navigate(`/games/${hero.key}`)}>{t('games.playNow')}</Button>
              <button type="button" className="hero-shuffle" onClick={() => setHeroIdx((i) => (i + 1) % featured.length)} aria-label={t('games.shuffle')}><Shuffle size={17} /></button>
            </div>
          </div>
          <div className="games-hero-art" aria-hidden="true"><span>{hero.emoji}</span></div>
        </section>
      )}

      {history.length > 0 && (
        <section className="games-section">
          <div className="section-head"><h2><History size={17} /> {t('games.history')}</h2></div>
          <div className="history-row">
            {history.slice(0, 6).map((h, i) => {
              const g = CATALOG[h.key];
              if (!g) return null;
              return (
                <button key={`${h.key}-${h.at}-${i}`} type="button" className="history-card" onClick={() => navigate(`/games/${g.key}`)}>
                  <span className={`history-emoji accent-${g.accent}`}>{g.emoji}</span>
                  <span className="grow"><b>{gameTitle(g, lang)}</b><small>{h.result} · {timeAgo(h.at, lang)}</small></span>
                  <ArrowRight size={15} className="muted" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {categories.map((cat) => {
        const list = GAMES.filter((g) => g.category === cat);
        const meta = CATEGORY_META[cat];
        return (
          <section key={cat} className="games-section">
            <div className="section-head"><h2>{lang.startsWith('zh') ? meta.zh : meta.en}</h2><span className="section-count">{list.length}</span></div>
            {list.length === 0 ? (
              <EmptyState
                compact
                icon={<Gamepad2 size={24} />}
                title={t('games.emptyTitle')}
                body={t('games.emptyBody')}
                action={<Button size="sm" variant="secondary" onClick={() => navigate('/')}>{t('games.backHome')}</Button>}
              />
            ) : (
              <div className="games-grid">
                {list.map((g) => (
                  <button key={g.key} type="button" className={`game-card accent-${g.accent}`} onClick={() => navigate(`/games/${g.key}`)}>
                    <span className={`game-card-emoji game-${g.accent}`}>{g.emoji}</span>
                    <b className="game-card-title">{gameTitle(g, lang)}</b>
                    <p className="game-card-tag">{gameTagline(g, lang)}</p>
                    <div className="game-card-foot">
                      <span><Users size={12} /> {g.playersMin === g.playersMax ? g.playersMin : `${g.playersMin}–${g.playersMax}`}</span>
                      <span><Clock3 size={12} /> {t('games.minutesShort', { min: g.minutes })}</span>
                      <span className="game-card-modes">{modeLabel(g, t).slice(0, 2).map((m) => <i key={m}>{m}</i>)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/* ================== Game detail ================== */
export function GameDetailPage() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useT();
  const g = key ? CATALOG[key] : undefined;
  const [playing, setPlaying] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState<'create' | 'join' | null>(null);
  const [history, setHistory] = useState(() => getGameHistory(key));

  if (!g) {
    return (
      <div className="page page-mid">
        <EmptyState icon={<Gamepad2 size={26} />} title={t('games.title')} body={t('games.roomNotFound')} action={<Button onClick={() => navigate('/games')}>{t('games.backToLibrary')}</Button>} />
      </div>
    );
  }

  const hasLocal = Boolean(g.localKind);
  const hasOnline = Boolean(g.modes.includes('online'));
  const startLocal = () => {
    rememberLastGame(g.key);
    setPlaying(true);
  };

  if (playing && g.localKind) {
    return <LocalGame game={g} onExit={() => { setPlaying(false); setHistory(getGameHistory(g.key)); }} />;
  }

  const createRoom = async () => {
    setBusy('create');
    try {
      const { data, error } = await supabase.rpc('create_game_room', { p_game: g.key, p_max: g.onlineMax ?? 2 });
      if (error) { toast(getErrorMessage(error), 'error'); return; }
      if (typeof data === 'string' && data) { rememberLastGame(g.key); navigate(`/games/room/${data}`); }
      else toast(t('errors.generic'), 'error');
    } catch (e) { toast(getErrorMessage(e), 'error'); } finally { setBusy(null); }
  };

  const joinRoom = async () => {
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) { toast(t('games.enterCode'), 'error'); return; }
    setBusy('join');
    try {
      const { data, error } = await supabase.rpc('join_game_room', { p_code: code });
      if (error) { toast(getErrorMessage(error), 'error'); return; }
      if (typeof data === 'string' && data) { rememberLastGame(g.key); navigate(`/games/room/${data}`); }
      else toast(t('games.roomNotFound'), 'error');
    } catch (e) { toast(getErrorMessage(e), 'error'); } finally { setBusy(null); }
  };

  return (
    <div className="page page-mid game-detail-page">
      <button type="button" className="back-link" onClick={() => navigate('/games')}><ArrowLeft size={16} /> {t('games.backToLibrary')}</button>

      <div className={`game-detail-hero accent-${g.accent}`}>
        <div className="game-detail-glow" aria-hidden="true" />
        <span className={`game-emoji-big game-${g.accent}`}>{g.emoji}</span>
        <Badge tone={g.accent}>{lang.startsWith('zh') ? CATEGORY_META[g.category].zh : CATEGORY_META[g.category].en}</Badge>
        <h1>{gameTitle(g, lang)}</h1>
        <p className="detail-tagline">{gameTagline(g, lang)}</p>
        <div className="detail-meta">
          <span><Users size={14} /> {g.playersMin === g.playersMax ? t('games.players', { count: g.playersMin }) : `${g.playersMin}–${g.playersMax} ${t('games.players', { count: g.playersMax }).replace(String(g.playersMax), '').replace(/\s+/g, '')}`}</span>
          <span><Clock3 size={14} /> {t('games.duration', { min: g.minutes })}</span>
          {modeLabel(g, t).map((m) => <Badge key={m} tone="neutral">{m}</Badge>)}
        </div>
      </div>

      <div className="game-detail-grid">
        <div className="stack">
          <section className="card card-pad">
            <h3 className="panel-title">{t('games.about')}</h3>
            <p className="panel-body">{gameDesc(g, lang)}</p>
          </section>
          <section className="card card-pad">
            <h3 className="panel-title">{t('games.howToPlay')}</h3>
            <ol className="how-list">{gameHow(g, lang).map((step, i) => <li key={i}><span>{i + 1}</span><p>{step}</p></li>)}</ol>
          </section>
          {history.length > 0 && (
            <section className="card card-pad">
              <h3 className="panel-title">{t('games.history')}</h3>
              <div className="stack-sm">
                {history.slice(0, 5).map((h, i) => <div key={`${h.at}-${i}`} className="history-line"><History size={14} className="muted" /><span className="grow">{h.result}</span><small className="muted">{timeAgo(h.at, lang)}</small></div>)}
              </div>
            </section>
          )}
        </div>

        <aside className="stack">
          {hasLocal && (
            <div className={`play-panel card card-pad accent-${g.accent}`}>
              <span className={`play-panel-emoji game-${g.accent}`}>{g.emoji}</span>
              <h3 className="panel-title">{g.playersMin > 1 ? t('games.passPlay') : t('games.playNow')}</h3>
              <p className="panel-body small">{g.playersMin > 1 ? t('games.soloHint') : gameTagline(g, lang)}</p>
              <Button full size="lg" icon={<Play size={17} />} onClick={startLocal}>{g.playersMin > 1 ? t('games.passPlay') : t('games.playNow')}</Button>
            </div>
          )}

          {hasOnline && (
            <div className="online-panel card card-pad">
              <h3 className="panel-title"><Sparkles size={16} /> {t('games.playWithFriend')}</h3>
              <p className="panel-body small">{t('games.inviteHint')}</p>
              <Button full icon={<Plus size={16} />} loading={busy === 'create'} disabled={busy !== null} onClick={() => void createRoom()}>{t('games.createRoom')}</Button>
              <div className="join-divider"><span>{t('games.joinRoom')}</span></div>
              <div className="join-row">
                <Input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} placeholder={t('games.enterCode')} maxLength={6} onKeyDown={(e) => { if (e.key === 'Enter') void joinRoom(); }} />
                <Button variant="secondary" loading={busy === 'join'} disabled={busy !== null || joinCode.trim().length < 4} onClick={() => void joinRoom()}>{t('games.join')}</Button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ================== Online room ================== */
export function GameRoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useT();
  const uid = useAuthStore((s) => s.user?.id);
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const recordedRef = useRef<string>('');

  const loadRoom = async () => {
    if (!roomId) return;
    const { data, error: err } = await supabase.from('game_rooms').select('*').eq('id', roomId).maybeSingle();
    if (err || !data) { setError(t('games.roomNotFound')); return; }
    setError(null);
    setRoom(data as GameRoom);
  };
  const loadPlayers = async () => {
    if (!roomId) return;
    const { data } = await supabase.from('game_players').select('*, profile:profiles(*)').eq('room_id', roomId).order('joined_at', { ascending: true });
    if (data) setPlayers(data as GamePlayer[]);
  };

  useEffect(() => {
    if (!roomId || !uid) return;
    let active = true;
    setLoading(true);
    void (async () => {
      await Promise.all([loadRoom(), loadPlayers()]);
      if (active) setLoading(false);
    })();
    const ch = uniqueChannel(`game-room-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rooms', filter: `id=eq.${roomId}` }, () => { void loadRoom(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_players', filter: `room_id=eq.${roomId}` }, () => { void loadPlayers(); })
      .subscribe();
    return () => { active = false; void supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, uid]);

  useEffect(() => {
    if (room?.status !== 'finished' || !room.finished_at || recordedRef.current === room.finished_at) return;
    recordedRef.current = room.finished_at;
    const st = room.state as { winner?: string | null };
    const result = st.winner === 'draw' ? t('games.draw')
      : st.winner === 'complete' ? t('games.storyFinished')
        : st.winner && st.winner === uid ? t('games.youWon') : t('games.youLost');
    addGameHistory({ key: room.game_key, at: room.finished_at, result, mode: 'online' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room]);

  const call = async (fn: () => PromiseLike<{ error: unknown }>, after?: () => void) => {
    setBusy(true);
    try {
      const { error: err } = await fn();
      if (err) throw err;
      await Promise.all([loadRoom(), loadPlayers()]);
      after?.();
    } catch (e) { toast(getErrorMessage(e), 'error'); } finally { setBusy(false); }
  };

  const act = async (action: Record<string, unknown>) => {
    if (!roomId) return;
    setBusy(true);
    try {
      const { data, error: err } = await supabase.rpc('game_action', { p_room: roomId, p_action: action });
      if (err) throw err;
      if (data && typeof data === 'object') setRoom((prev) => (prev ? { ...prev, state: data as Record<string, unknown> } : prev));
      await Promise.all([loadRoom(), loadPlayers()]);
    } catch (e) {
      toast(getErrorMessage(e), 'error');
      throw e;
    } finally { setBusy(false); }
  };

  const leave = async () => {
    if (!roomId) { navigate('/games'); return; }
    setBusy(true);
    try {
      const { error: err } = await supabase.rpc('leave_game_room', { p_room: roomId });
      if (err) { toast(getErrorMessage(err), 'error'); return; }
      navigate(room ? `/games/${room.game_key}` : '/games');
    } finally { setBusy(false); }
  };

  if (loading) return <PageLoader label={t('common.loading')} />;
  if (error || !room) {
    return (
      <div className="page page-mid">
        <ErrorState message={error || t('games.roomNotFound')} onRetry={() => { setLoading(true); void Promise.all([loadRoom(), loadPlayers()]).finally(() => setLoading(false)); }} retryLabel={t('common.retry')} />
        <div className="center" style={{ marginTop: 16 }}><Button variant="secondary" onClick={() => navigate('/games')}>{t('games.backToLibrary')}</Button></div>
      </div>
    );
  }

  const game = CATALOG[room.game_key];
  if (!game || !uid) {
    return <div className="page page-mid"><EmptyState icon={<Gamepad2 size={26} />} title={t('games.roomNotFound')} action={<Button onClick={() => navigate('/games')}>{t('games.backToLibrary')}</Button>} /></div>;
  }

  const statusLabel = room.status === 'waiting' ? t('games.waitingRoom') : room.status === 'playing' ? t('games.inProgress') : t('games.finished');

  return (
    <div className="page page-mid game-room-page">
      <div className="local-top">
        <button type="button" className="back-link" onClick={() => navigate(`/games/${game.key}`)}><ArrowLeft size={16} /> {t('games.backToLibrary')}</button>
        <Badge tone={room.status === 'playing' ? 'mint' : room.status === 'finished' ? 'neutral' : 'lavender'}>{statusLabel}</Badge>
      </div>
      <div className="local-head room-head">
        <span className={`game-emoji game-${game.accent}`}>{game.emoji}</span>
        <div><h1>{gameTitle(game, lang)}</h1><p>{gameTagline(game, lang)}</p></div>
        <button type="button" className="room-exit" title={t('games.leaveRoom')} aria-label={t('games.leaveRoom')} disabled={busy} onClick={() => void leave()}><DoorOpen size={18} /></button>
      </div>
      {room.status === 'waiting' ? (
        <GameRoomLobby
          room={room} players={players} uid={uid} busy={busy}
          onToggleReady={(ready) => call(() => supabase.rpc('set_game_ready', { p_room: room.id, p_ready: ready }))}
          onStart={() => call(() => supabase.rpc('start_game_room', { p_room: room.id }))}
          onRematch={() => call(() => supabase.rpc('rematch_game_room', { p_room: room.id }))}
          onLeave={leave}
        />
      ) : (
        <OnlineGame
          room={room} players={players} uid={uid} busy={busy}
          onAction={act}
          onRematch={() => call(() => supabase.rpc('rematch_game_room', { p_room: room.id }))}
          onExit={() => navigate(`/games/${game.key}`)}
        />
      )}
    </div>
  );
}

