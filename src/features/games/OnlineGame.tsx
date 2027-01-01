import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Check, Copy, Crown, DoorOpen, Gamepad2, RefreshCw, RotateCcw, Send, Sparkles, Trophy, Users,
} from 'lucide-react';
import { Avatar, Badge, Button, Spinner } from '../../components/ui';
import { useT } from '../../i18n';
import { cn, copyToClipboard, getErrorMessage } from '../../lib/utils';
import { toast } from '../../stores/ui';
import { CATALOG, gameTitle } from './catalog';
import type { GamePlayer, GameRoom, TriviaQuestion } from '../../types';

interface Props {
  room: GameRoom;
  players: GamePlayer[];
  uid: string;
  busy: boolean;
  onAction: (action: Record<string, unknown>) => Promise<void>;
  onRematch: () => Promise<void>;
  onExit: () => void;
}

interface BaseState {
  players: string[];
  turn?: number;
  winner?: string | null;
  ended_reason?: string;
}
interface TicState extends BaseState { board: string[]; winning_line: number[] | null }
interface C4State extends BaseState { board: number[]; winning_cells: number[] | null }
interface RpsState extends BaseState { round: number; picks: Record<string, string>; scores: Record<string, number>; round_winner: string | null; round_result: string | null }
interface GuessState extends BaseState { low: number; high: number; secret: number; last_guess: number | null; last_result: string | null; last_player: string | null }
interface TriviaState extends BaseState { question_index: number; questions: TriviaQuestion[]; answers: Record<string, number>; scores: Record<string, number> }
interface StoryState extends BaseState { lines: { author: string; text: string }[]; max_lines: number }

const RPS_PICKS: [string, string, string][] = [
  ['rock', '✊', 'Rock'], ['paper', '✋', 'Paper'], ['scissors', '✌️', 'Scissors'],
];

export function OnlineGame({ room, players, uid, busy, onAction, onRematch, onExit }: Props) {
  const { t, lang } = useT();
  const game = CATALOG[room.game_key];
  const playerName = (id: string | null | undefined) => {
    if (!id) return '';
    return players.find((p) => p.user_id === id)?.profile?.display_name || t('games.players', { count: 1 });
  };
  const player = (id: string) => players.find((p) => p.user_id === id);
  const s = room.state as unknown as Record<string, unknown>;
  const base = s as unknown as BaseState;
  const winnerId = (s.winner as string | null | undefined) ?? null;
  const isHost = room.host_id === uid;
  const finished = room.status === 'finished';
  const playing = room.status === 'playing';

  const resultTitle = finished
    ? winnerId === 'draw' ? t('games.draw')
      : winnerId === 'complete' ? t('games.storyFinished')
        : winnerId ? (winnerId === uid ? t('games.youWon') : t('games.youLost')) : t('games.finished')
    : '';
  const resultSub = finished && winnerId && !['draw', 'complete'].includes(winnerId)
    ? `${t('games.winner')}: ${playerName(winnerId)}`
    : finished && winnerId === 'draw' ? t('games.draw')
      : finished && s.ended_reason === 'forfeit' ? `${t('games.finished')} · ${playerName(winnerId)}` : '';

  const Scoreboard = () => (
    <div className="online-scoreboard">
      {(base.players ?? []).map((id, idx) => {
        const p = player(id);
        const score = room.game_key === 'trivia_battle' && s.scores ? (s as unknown as TriviaState).scores[id] ?? 0
          : room.game_key === 'rock_paper_scissors' && s.scores ? (s as unknown as RpsState).scores[id] ?? 0
            : p?.score ?? 0;
        const active = playing && room.game_key !== 'rock_paper_scissors' && base.turn !== undefined && (base.players ?? [])[base.turn] === id;
        return (
          <div key={id} className={cn('score-chip', active && 'is-active', id === uid && 'is-me')}>
            <Avatar name={p?.profile?.display_name || 'P'} src={p?.profile?.avatar_url} size={34} />
            <div className="grow"><b className="truncate">{id === uid ? `${p?.profile?.display_name || ''} (${t('common.you')})` : p?.profile?.display_name || ''}</b><small>{active ? t('games.yourTurn').replace(t('games.yourTurn'), t('games.turn')) : room.game_key === 'tic_tac_toe' ? (idx === 0 ? 'X' : 'O') : ''}</small></div>
            <span className="score-num">{score}</span>
          </div>
        );
      })}
    </div>
  );

  let body: React.ReactNode = null;
  if (room.game_key === 'tic_tac_toe') {
    const st = s as unknown as TicState;
    const team = (st.players ?? []).indexOf(uid);
    const myTurn = playing && st.turn !== undefined && st.players[st.turn] === uid;
    body = (
      <>
        <Scoreboard />
        <p className="game-turn-line">{finished ? t('games.finished') : myTurn ? t('games.yourTurn') : t('games.theirTurn')} <span className="turn-symbol">{team === 0 ? 'X' : 'O'}</span></p>
        <div className="ttt-board">
          {(st.board ?? []).map((cell, i) => (
            <button key={i} type="button" className={cn('ttt-cell', cell && 'is-filled', cell === 'X' && 'mark-x', cell === 'O' && 'mark-o', st.winning_line?.includes(i) && 'is-win', cell && 'is-last')} disabled={!myTurn || Boolean(cell) || finished || busy} onClick={() => void onAction({ type: 'move', cell: i }).catch(() => {})}>
              {cell}
            </button>
          ))}
        </div>
      </>
    );
  } else if (room.game_key === 'connect_four') {
    const st = s as unknown as C4State;
    const myTurn = playing && st.turn !== undefined && st.players[st.turn] === uid;
    const val = (idx: number) => Number((st.board ?? [])[idx] ?? 0);
    body = (
      <>
        <Scoreboard />
        <p className="game-turn-line">{finished ? t('games.finished') : myTurn ? t('games.yourTurn') : t('games.theirTurn')}</p>
        <div className="c4-board">
          {Array.from({ length: 7 }).map((_, col) => {
            const full = val(col) !== 0;
            return (
              <button key={col} type="button" className={cn('c4-col', !myTurn && 'is-disabled')} disabled={!myTurn || full || finished || busy} onClick={() => void onAction({ type: 'drop', column: col }).catch(() => {})} aria-label={`${t('games.chooseColumn')} ${col + 1}`}>
                {Array.from({ length: 6 }).map((__, row) => {
                  const idx = row * 7 + col;
                  const v = val(idx);
                  return <span key={idx} className={cn('c4-cell', v === 1 && 'p1', v === 2 && 'p2', st.winning_cells?.includes(idx) && 'is-win')} />;
                })}
              </button>
            );
          })}
        </div>
        <p className="game-help-line">{myTurn ? t('games.chooseColumn') : (finished ? '' : t('games.theirTurn'))}</p>
      </>
    );
  } else if (room.game_key === 'rock_paper_scissors') {
    const st = s as unknown as RpsState;
    const picks = st.picks ?? {};
    const myPick = picks[uid];
    const other = (st.players ?? []).find((id) => id !== uid);
    const waitingOther = Boolean(myPick && other && !picks[other]);
    body = (
      <>
        <Scoreboard />
        <div className="rps-head">
          <Badge tone="lavender">{t('games.round', { n: st.round ?? 1 })}</Badge>
          {st.round_winner && (
            <Badge tone={st.round_winner === 'tie' ? 'neutral' : 'mint'}>
              {st.round_winner === 'tie' ? t('games.draw') : `${t('games.winner')}: ${st.round_winner === uid ? t('common.you') : playerName(st.round_winner)}`}
            </Badge>
          )}
        </div>
        <div className="rps-choices">
          {RPS_PICKS.map(([key, emoji]) => (
            <button key={key} type="button" className={cn('rps-btn', myPick === key && 'is-picked')} disabled={Boolean(myPick) || finished || !playing || busy} onClick={() => void onAction({ type: 'pick', pick: key }).catch(() => {})}>
              <span>{emoji}</span>
              <b>{key === 'rock' ? (lang.startsWith('zh') ? '石头' : 'Rock') : key === 'paper' ? (lang.startsWith('zh') ? '布' : 'Paper') : (lang.startsWith('zh') ? '剪刀' : 'Scissors')}</b>
            </button>
          ))}
        </div>
        <p className="game-turn-line">{finished ? t('games.finished') : waitingOther ? t('games.theirTurn') : myPick ? t('games.waitingForPlayers') : t('games.choosePick')}</p>
      </>
    );
  } else if (room.game_key === 'guess_number') {
    const st = s as unknown as GuessState;
    const myTurn = playing && st.turn !== undefined && st.players[st.turn] === uid;
    const [guessText, setGuessText] = useState('');
    const submit = async () => {
      const n = Number(guessText);
      if (!Number.isInteger(n) || n < 1 || n > 100) { toast(t('games.guessHint', { low: st.low, high: st.high }), 'error'); return; }
      try { await onAction({ type: 'guess', guess: n }); setGuessText(''); } catch { /* handled */ }
    };
    body = (
      <>
        <Scoreboard />
        <div className="guess-panel card-soft">
          <div className="guess-range"><span>{st.low}</span><span className="guess-range-bar"><i style={{ width: `${Math.max(4, Math.min(100, ((st.high - st.low + 1) / 100) * 100))}%` }} /></span><span>{st.high}</span></div>
          {st.last_guess !== null && st.last_guess !== undefined && (
            <div className={cn('guess-last', st.last_result === 'correct' && 'is-correct')}>
              <small>{st.last_player === uid ? t('common.you') : playerName(st.last_player)} · {st.last_guess}</small>
              <b>{st.last_result === 'correct' ? `🎉 ${t('games.correctGuess')}` : st.last_result === 'higher' ? t('games.higher') : t('games.lower')}</b>
            </div>
          )}
          {finished ? (
            <p className="game-help-line">{t('games.secretWas', { n: st.secret })}</p>
          ) : (
            <div className="guess-input-row">
              <input className="input" type="number" inputMode="numeric" min={1} max={100} value={guessText} disabled={!myTurn || busy} placeholder={t('games.guessHint', { low: st.low, high: st.high })} onChange={(e) => setGuessText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void submit(); }} />
              <Button disabled={!myTurn || busy} loading={busy && myTurn} onClick={() => void submit()}>{t('games.guess')}</Button>
            </div>
          )}
          <p className="game-turn-line">{finished ? t('games.finished') : myTurn ? t('games.yourTurn') : t('games.theirTurn')}</p>
        </div>
      </>
    );
  } else if (room.game_key === 'trivia_battle') {
    const st = s as unknown as TriviaState;
    const questions = st.questions ?? [];
    const qi = Math.min(st.question_index ?? 0, questions.length - 1);
    const q = questions[qi];
    const myAnswer = st.answers?.[uid];
    const myTurn = playing && st.turn !== undefined && st.players[st.turn] === uid;
    const canAnswer = playing && myTurn && myAnswer === undefined && !finished;
    const correctIdx = q?.answer ?? -1;
    body = (
      <>
        <Scoreboard />
        {q && (
          <div className="trivia-panel card-soft">
            <div className="trivia-head"><Badge tone="sky">{t('games.question', { n: qi + 1, total: questions.length })}</Badge>{myTurn && !finished && <Badge tone="lavender">{t('games.yourTurn')}</Badge>}</div>
            <h3>{q.prompt}</h3>
            <div className="trivia-options">
              {(q.options ?? []).map((opt, idx) => {
                const chosen = myAnswer === idx;
                const showCorrect = myAnswer !== undefined && idx === correctIdx;
                return (
                  <button key={idx} type="button" className={cn('trivia-option', chosen && 'is-chosen', showCorrect && 'is-correct')} disabled={!canAnswer || busy} onClick={() => void onAction({ type: 'answer', option: idx }).catch(() => {})}>
                    <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                    <span>{opt}</span>
                    {chosen && <Check size={16} />}
                  </button>
                );
              })}
            </div>
            <p className="game-turn-line">{finished ? t('games.finished') : canAnswer ? t('games.chooseAnswer') : myAnswer !== undefined ? `${t('games.answerLocked')} · ${t('games.theirTurn')}` : t('games.theirTurn')}</p>
          </div>
        )}
      </>
    );
  } else if (room.game_key === 'story') {
    const st = s as unknown as StoryState;
    const lines = st.lines ?? [];
    const myTurn = playing && st.turn !== undefined && st.players[st.turn] === uid;
    const [line, setLine] = useState('');
    const submit = async () => {
      if (!line.trim()) { toast(t('games.storyPrompt'), 'error'); return; }
      try { await onAction({ type: 'line', line: line.trim() }); setLine(''); } catch { /* handled */ }
    };
    body = (
      <div className="story-panel">
        <div className="story-lines card-soft">
          {lines.length === 0 && <p className="muted small center">{t('games.waitingForPlayers').replace(t('games.waitingForPlayers'), t('games.storyPrompt'))}</p>}
          {lines.map((l, idx) => (
            <div key={idx} className={cn('story-line', l.author === uid && 'is-me')}>
              <span className="story-line-num">{idx + 1}</span>
              <div><b>{l.author === uid ? t('common.you') : playerName(l.author)}</b><p>{l.text}</p></div>
            </div>
          ))}
        </div>
        {!finished && (
          <div className="story-compose">
            <textarea className="input textarea" rows={2} value={line} disabled={!myTurn || busy} maxLength={280} placeholder={myTurn ? t('games.storyPrompt') : t('games.theirTurn')} onChange={(e) => setLine(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void submit(); } }} />
            <Button disabled={!myTurn || busy} loading={busy && myTurn} icon={<Send size={15} />} onClick={() => void submit()}>{t('common.send')}</Button>
          </div>
        )}
        <p className="game-turn-line">{lines.length}/{st.max_lines ?? 10} · {myTurn ? t('games.yourTurn') : t('games.theirTurn')}</p>
      </div>
    );
  } else {
    body = <p className="muted">Unknown game.</p>;
  }

  if (!game) return null;

  return (
    <div className="online-game">
      {finished && (
        <div className={cn('result-banner', winnerId === uid && 'is-win')}>
          <span className="result-ic">{winnerId === uid ? <Trophy size={22} /> : <Sparkles size={22} />}</span>
          <div className="grow"><b>{resultTitle}</b>{resultSub && <p>{resultSub}</p>}</div>
          <div className="row wrap result-actions">
            {isHost && <Button size="sm" icon={<RotateCcw size={14} />} loading={busy} onClick={() => void onRematch()}>{t('games.rematch')}</Button>}
            <Button size="sm" variant="secondary" icon={<DoorOpen size={14} />} onClick={onExit}>{t('games.backToLibrary')}</Button>
          </div>
        </div>
      )}
      {body}
    </div>
  );
}

export function GameRoomLobby({
  room, players, uid, busy, onToggleReady, onStart, onRematch, onLeave,
}: {
  room: GameRoom; players: GamePlayer[]; uid: string; busy: boolean;
  onToggleReady: (ready: boolean) => Promise<void>; onStart: () => Promise<void>; onRematch: () => Promise<void>; onLeave: () => Promise<void>;
}) {
  const { t, lang } = useT();
  const game = CATALOG[room.game_key];
  const me = players.find((p) => p.user_id === uid);
  const isHost = room.host_id === uid;
  const allReady = players.length >= 2 && players.every((p) => p.ready);
  const need = game ? Math.max(2, game.playersMin) : 2;
  const finished = room.status === 'finished';

  if (finished) {
    return (
      <div className="lobby-wrap">
        <div className="lobby-card card card-pad">
          <div className="result-banner is-win" style={{ marginBottom: 14 }}>
            <span className="result-ic"><Trophy size={22} /></span>
            <div className="grow"><b>{t('games.finished')}</b><p>{t('games.rematch')}</p></div>
          </div>
          {isHost ? <Button full icon={<RotateCcw size={16} />} loading={busy} onClick={() => void onRematch()}>{t('games.rematch')}</Button> : <p className="form-note center">{t('games.waitingForHost')}</p>}
          <Button full variant="ghost" icon={<DoorOpen size={16} />} loading={busy} onClick={() => void onLeave()}>{t('games.leaveRoom')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="lobby-wrap">
      <div className="lobby-card card">
        <div className="lobby-head">
          <span className={`game-emoji game-${game?.accent || 'lavender'}`}>{game?.emoji}</span>
          <div><h2>{game ? gameTitle(game, lang) : room.game_key}</h2><p>{t('games.waitingRoom')} · {t('games.players', { count: players.length })}/{room.max_players}</p></div>
        </div>
        <button type="button" className="room-code-box" onClick={() => { void copyToClipboard(room.code).then((ok) => toast(ok ? t('toast.copied') : t('errors.generic'), ok ? 'success' : 'error')); }}>
          <small>{t('games.roomCode')}</small>
          <b>{room.code}</b>
          <span><Copy size={14} /> {t('games.copyCode')}</span>
        </button>
        <p className="form-note center">{t('games.inviteHint')}</p>
        <div className="lobby-players">
          {players.map((p) => (
            <div key={p.user_id} className={cn('lobby-player', p.ready && 'is-ready')}>
              <Avatar name={p.profile?.display_name || 'P'} src={p.profile?.avatar_url} size={42} />
              <div className="grow"><b>{p.profile?.display_name || 'Player'}{p.user_id === uid ? ` (${t('common.you')})` : ''}</b><span className="small muted">@{p.profile?.username || 'player'}</span></div>
              {p.user_id === room.host_id && <Badge tone="peach"><Crown size={11} /> {t('games.host')}</Badge>}
              <Badge tone={p.ready ? 'mint' : 'neutral'}>{p.ready ? <><Check size={11} /> {t('games.ready')}</> : t('games.notReady')}</Badge>
            </div>
          ))}
          {Array.from({ length: Math.max(0, need - players.length) }).map((_, i) => (
            <div key={`empty-${i}`} className="lobby-player is-empty"><span className="empty-seat"><Users size={17} /></span><span className="small muted">{t('games.waitingForPlayers')}</span></div>
          ))}
        </div>
        <div className="lobby-actions">
          {me && <Button variant={me.ready ? 'secondary' : 'primary'} full loading={busy && !isHost} onClick={() => void onToggleReady(!me.ready)}>{me.ready ? t('games.notReady') : t('games.ready')}</Button>}
          {isHost && (
            <>
              <Button full icon={<Gamepad2 size={16} />} disabled={!allReady || busy} loading={busy && isHost} onClick={() => void onStart()}>{t('games.startGame')}</Button>
              {!allReady && <p className="form-note center">{players.length < 2 ? t('games.waitingForPlayers') : t('games.needReady')}</p>}
            </>
          )}
          {!isHost && <p className="form-note center">{t('games.waitingForHost')}</p>}
          <Button variant="ghost" full icon={<DoorOpen size={16} />} onClick={() => void onLeave()}>{t('games.leaveRoom')}</Button>
        </div>
      </div>
    </div>
  );
}
