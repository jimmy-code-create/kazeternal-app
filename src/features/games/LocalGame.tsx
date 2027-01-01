import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import {
  ArrowLeft, Check, Clock3, Eye, EyeOff, Heart, Lightbulb, Mic, RefreshCw, RotateCcw, Trophy, X,
} from 'lucide-react';
import { Badge, Button, Input } from '../../components/ui';
import { useT } from '../../i18n';
import { cn } from '../../lib/utils';
import {
  CATEGORY_LIST, DARE, DEEP_TALK, DRAW_WORDS, FRIENDSHIP, HYPOTHETICAL, MEMORY_SYMBOLS, MOST_LIKELY, NEVER_HAVE,
  PERSONALITY_QUIZ, Q20_DATA, RIDDLES, STORY_STARTERS, THIS_OR_THAT, TRIVIA, TRUTH, WORD_BANK, WORD_CHAIN_STARTERS,
  WOULD_YOU_RATHER, choiceText, contentText, pickRandom, riddleText, shuffle, triviaText,
} from './content';
import { gameHow, gameTagline, gameTitle, type GameDef } from './catalog';
import type { ChoiceItem, ContentItem } from '../../types';
import { addGameHistory } from './history';

function useDeck<T>(items: T[]) {
  const [deck, setDeck] = useState<T[]>(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const current = deck[index % deck.length];
  const next = () => {
    if (index + 1 >= deck.length) { setDeck(shuffle(items)); setIndex(0); } else setIndex((i) => i + 1);
  };
  const reset = () => { setDeck(shuffle(items)); setIndex(0); };
  return { current, index, total: deck.length, next, reset };
}

type Translator = (key: string, vars?: Record<string, string | number>) => string;

/* ================= Choice deck: Would You Rather / This or That ================= */
function ChoiceDeck({ items, isWyr, lang, t }: { items: ChoiceItem[]; isWyr: boolean; lang: string; t: Translator }) {
  const deck = useDeck(items);
  const [choice, setChoice] = useState<'a' | 'b' | null>(null);
  const item = deck.current;
  const raw = choiceText(item, lang);
  const a = isWyr ? raw.a.replace(/^Would you rather\s+/i, '').replace(/^你宁愿/, '') : raw.a;
  const b = isWyr ? raw.b.replace(/^or\s+/i, '').replace(/^，还是/, '') : raw.b;
  return (
    <div className="local-card card card-pad">
      <div className="local-progress"><Badge tone="lavender">{deck.index + 1} / {deck.total}</Badge><button type="button" className="text-link" onClick={() => { setChoice(null); deck.reset(); }}><RefreshCw size={13} /> {t('common.regenerate')}</button></div>
      <h2 className="local-question">{isWyr ? (lang.startsWith('zh') ? '你宁愿……' : 'Would you rather…') : (lang.startsWith('zh') ? '选这个，还是那个？' : 'This or that?')}</h2>
      <div className="choice-options">
        <button type="button" className={cn('choice-big choice-a', choice === 'a' && 'is-chosen', choice === 'b' && 'is-dim')} disabled={choice !== null} onClick={() => setChoice('a')}>
          <span className="choice-letter">A</span><span>{a}</span>
        </button>
        <div className="choice-or">{lang.startsWith('zh') ? '还是' : 'or'}</div>
        <button type="button" className={cn('choice-big choice-b', choice === 'b' && 'is-chosen', choice === 'a' && 'is-dim')} disabled={choice !== null} onClick={() => setChoice('b')}>
          <span className="choice-letter">B</span><span>{b}</span>
        </button>
      </div>
      {choice && (
        <div className="local-reveal">
          <p>{lang.startsWith('zh') ? '你选了：' : 'You chose: '}<b>{choice === 'a' ? a : b}</b></p>
          <Button icon={<Check size={16} />} onClick={() => { setChoice(null); deck.next(); }}>{t('common.next')}</Button>
        </div>
      )}
      <p className="local-footnote">{lang.startsWith('zh') ? '没有标准答案。选完以后，聊聊为什么。' : 'No wrong answers. After you choose, talk about why.'}</p>
    </div>
  );
}

/* ================= Truth or Dare ================= */
function TruthOrDare({ lang, t }: { lang: string; t: Translator }) {
  const [mode, setMode] = useState<'truth' | 'dare'>('truth');
  const [current, setCurrent] = useState<ContentItem | null>(() => pickRandom(TRUTH));
  const draw = (nextMode: 'truth' | 'dare') => {
    const pool = nextMode === 'truth' ? TRUTH : DARE;
    setMode(nextMode);
    setCurrent(pickRandom(pool, current ?? undefined));
  };
  return (
    <div className="local-card card card-pad">
      <div className="local-mode-switch">
        <button type="button" className={cn('mode-pill', mode === 'truth' && 'is-active')} onClick={() => draw('truth')}>{lang.startsWith('zh') ? '真心话' : 'Truth'}</button>
        <button type="button" className={cn('mode-pill', mode === 'dare' && 'is-active')} onClick={() => draw('dare')}>{lang.startsWith('zh') ? '大冒险' : 'Dare'}</button>
      </div>
      <div className={cn('prompt-stage', mode === 'truth' ? 'tone-truth' : 'tone-dare')}>
        <span className="prompt-badge">{mode === 'truth' ? '💬' : '🎈'} {mode === 'truth' ? (lang.startsWith('zh') ? '真心话' : 'Truth') : (lang.startsWith('zh') ? '大冒险' : 'Dare')}</span>
        <p className="prompt-text">{current ? contentText(current, lang) : ''}</p>
      </div>
      <Button full icon={<RefreshCw size={16} />} onClick={() => draw(mode)}>{t('common.regenerate')}</Button>
      <p className="local-footnote">{lang.startsWith('zh') ? '如果不想回答，可以轻轻说“跳过”。舒服最重要。' : 'If a card does not feel right, say “pass.” Comfort comes first.'}</p>
    </div>
  );
}

/* ================= Never Have I Ever ================= */
function NeverHave({ lang, t }: { lang: string; t: Translator }) {
  const deck = useDeck(NEVER_HAVE);
  const [answered, setAnswered] = useState<'have' | 'never' | null>(null);
  const [tally, setTally] = useState({ have: 0, never: 0 });
  const item = deck.current;
  return (
    <div className="local-card card card-pad">
      <div className="local-progress"><Badge tone="sky">{deck.index + 1} / {deck.total}</Badge><span className="small muted">{lang.startsWith('zh') ? `我有过 ${tally.have} · 从没有 ${tally.never}` : `I have ${tally.have} · Never ${tally.never}`}</span></div>
      <div className="prompt-stage tone-sky"><span className="prompt-badge">🙈 {lang.startsWith('zh') ? '我从未…' : 'Never have I ever…'}</span><p className="prompt-text">{contentText(item, lang)}</p></div>
      {answered ? (
        <div className="local-reveal"><p>{answered === 'have' ? (lang.startsWith('zh') ? '谢谢你的坦白。想讲讲背后的故事吗？' : 'Thank you for sharing. Want to tell the story?') : (lang.startsWith('zh') ? '厉害，或者只是还没遇到对的机会。' : 'Impressive — or just the right chance has not come yet.')}</p><Button icon={<Check size={16} />} onClick={() => { setAnswered(null); deck.next(); }}>{t('common.next')}</Button></div>
      ) : (
        <div className="local-two-buttons">
          <Button size="lg" onClick={() => { setAnswered('have'); setTally((x) => ({ ...x, have: x.have + 1 })); }}>{lang.startsWith('zh') ? '我有过' : 'I have'}</Button>
          <Button size="lg" variant="secondary" onClick={() => { setAnswered('never'); setTally((x) => ({ ...x, never: x.never + 1 })); }}>{lang.startsWith('zh') ? '从没有' : 'Never'}</Button>
        </div>
      )}
    </div>
  );
}

/* ================= Two Truths and a Lie ================= */
function TwoTruths({ lang, t }: { lang: string; t: Translator }) {
  const zh = lang.startsWith('zh');
  const [step, setStep] = useState<'write' | 'guess' | 'reveal'>('write');
  const [statements, setStatements] = useState(['', '', '']);
  const [lie, setLie] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [error, setError] = useState('');
  const submitWrite = () => {
    if (statements.some((s) => !s.trim())) { setError(zh ? '请把三句话都写完。' : 'Fill in all three statements first.'); return; }
    setError(''); setGuess(null); setStep('guess');
  };
  const pickGuess = (idx: number) => { setGuess(idx); setStep('reveal'); };
  const reset = () => { setStatements(['', '', '']); setLie(0); setGuess(null); setError(''); setStep('write'); };
  return (
    <div className="local-card card card-pad stack">
      {step === 'write' && (
        <>
          <h2 className="local-question">{zh ? '写下两句真话，一句谎言' : 'Two truths, one lie'}</h2>
          <p className="muted small">{zh ? '关于你自己的三句话。选一句编的，然后把手机递给朋友。' : 'Three things about you. Pick one to make up, then pass the phone to a friend.'}</p>
          {error && <div className="form-error">{error}</div>}
          {statements.map((s, idx) => (
            <div key={idx} className="truth-input-row">
              <button type="button" className={cn('lie-dot', lie === idx && 'is-lie')} onClick={() => setLie(idx)} aria-label={zh ? '标记为谎言' : 'Mark as the lie'}>{lie === idx ? 'L' : idx + 1}</button>
              <Input value={s} onChange={(e) => setStatements((prev) => prev.map((p, i) => (i === idx ? e.target.value : p)))} placeholder={idx === lie ? (zh ? '这一句是编的…' : 'This one is made up…') : (zh ? `第 ${idx + 1} 句真话…` : `True statement ${idx + 1}…`)} maxLength={90} />
            </div>
          ))}
          <p className="local-footnote">{zh ? '点左边的字母，把那一句标记为谎言。' : 'Tap the letter on the left to mark the lie.'}</p>
          <Button full icon={<Check size={16} />} onClick={submitWrite}>{zh ? '写好了，递给朋友' : 'Done — pass to a friend'}</Button>
        </>
      )}
      {step === 'guess' && (
        <>
          <h2 className="local-question">{zh ? '哪一句是谎言？' : 'Which one is the lie?'}</h2>
          <p className="muted small">{zh ? '把手机交给朋友，让对方来猜。' : 'Hand the phone over and let them guess.'}</p>
          <div className="stack-sm">
            {statements.map((s, idx) => <button key={idx} type="button" className="guess-statement" onClick={() => pickGuess(idx)}><span className="choice-letter">{String.fromCharCode(65 + idx)}</span><span>{s}</span></button>)}
          </div>
        </>
      )}
      {step === 'reveal' && (
        <>
          <div className={cn('result-mini', guess === lie && 'is-win')}>
            <span className="result-emoji">{guess === lie ? '🎉' : '🙂'}</span>
            <b>{guess === lie ? (zh ? '猜中了！就是这句。' : 'You spotted the lie!') : (zh ? '差一点！谎言是另一句。' : 'Close! The lie was another one.')}</b>
          </div>
          <div className="stack-sm">
            {statements.map((s, idx) => (
              <div key={idx} className={cn('statement-reveal', idx === lie && 'is-lie')}>
                <span className="choice-letter">{String.fromCharCode(65 + idx)}</span><span>{s}</span><Badge tone={idx === lie ? 'peach' : 'mint'}>{idx === lie ? (zh ? '谎言' : 'Lie') : (zh ? '真话' : 'Truth')}</Badge>
              </div>
            ))}
          </div>
          <Button full icon={<RotateCcw size={16} />} onClick={reset}>{zh ? '换一个人来写' : 'Play again'}</Button>
        </>
      )}
    </div>
  );
}

/* ================= 20 Questions ================= */
function TwentyQuestions({ lang, t, onResult }: { lang: string; t: Translator; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const [secret, setSecret] = useState(() => pickRandom(Q20_DATA.objects)!);
  const [asked, setAsked] = useState<number[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const used = asked.length + wrong.length;
  const candidates = Q20_DATA.objects.filter((o) => !wrong.includes(o.en) && asked.every((i) => (o.a[i] === 1) === (secret.a[i] === 1)));
  const ask = (idx: number) => {
    if (status !== 'playing' || asked.includes(idx) || used >= 20) return;
    const next = [...asked, idx];
    setAsked(next);
    if (next.length + wrong.length >= 20) { setStatus('lost'); onResult('lost'); }
  };
  const guess = (obj: typeof Q20_DATA.objects[number]) => {
    if (status !== 'playing' || wrong.includes(obj.en)) return;
    if (obj.en === secret.en) { setStatus('won'); onResult('won'); return; }
    const next = [...wrong, obj.en];
    setWrong(next);
    if (asked.length + next.length >= 20) { setStatus('lost'); onResult('lost'); }
  };
  const reset = () => { setSecret(pickRandom(Q20_DATA.objects)!); setAsked([]); setWrong([]); setStatus('playing'); };
  const pool = [...candidates, ...Q20_DATA.objects.filter((o) => !candidates.includes(o) && !wrong.includes(o.en))].slice(0, zh ? 6 : 6);
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="sky">{zh ? `已用 ${used} / 20` : `${used} / 20 used`}</Badge><button type="button" className="text-link" onClick={reset}><RotateCcw size={13} /> {zh ? '重新开始' : 'Restart'}</button></div>
      {status !== 'playing' ? (
        <div className={cn('result-mini', status === 'won' && 'is-win')}>
          <span className="result-emoji">{status === 'won' ? '🎉' : '🌙'}</span>
          <b>{status === 'won' ? (zh ? `猜中了！我心里想的是「${secret.zh}」。` : `You got it! I was thinking of “${secret.en}”.`) : (zh ? `二十个问题用完了。答案是「${secret.zh}」。` : `Twenty questions used. The answer was “${secret.en}”.`)}</b>
          <Button onClick={reset}>{zh ? '再玩一次' : 'Play again'}</Button>
        </div>
      ) : (
        <>
          <h2 className="local-question">{zh ? '我心里想了一样东西…' : 'I am thinking of something…'}</h2>
          <p className="muted small">{zh ? '问是非题，缩小范围，然后猜出它。' : 'Ask yes-or-no questions, narrow it down, then make a guess.'}</p>
          <div className="q20-questions">
            {Q20_DATA.attributes.map((a, idx) => {
              const isAsked = asked.includes(idx);
              const answer = isAsked ? secret.a[idx] === 1 : null;
              return (
                <button key={idx} type="button" className={cn('q20-q', isAsked && (answer ? 'is-yes' : 'is-no'))} disabled={isAsked} onClick={() => ask(idx)}>
                  <span>{zh ? a[1] : a[0]}</span>
                  {isAsked && <b>{answer ? (zh ? '是' : 'Yes') : (zh ? '不是' : 'No')}</b>}
                </button>
              );
            })}
          </div>
          <div>
            <span className="field-label" style={{ marginBottom: 7, display: 'block' }}>{zh ? '你觉得是什么？' : 'What do you think it is?'}</span>
            <div className="q20-guesses">
              {pool.map((o) => <button key={o.en} type="button" className="select-chip" onClick={() => guess(o)}>{zh ? o.zh : o.en}</button>)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ================= Emoji Story ================= */
function EmojiStory({ lang }: { lang: string }) {
  const zh = lang.startsWith('zh');
  const deck = useDeck(STORY_STARTERS);
  const [lines, setLines] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const prompt = contentText(deck.current, lang);
  const add = (extra = '') => {
    const value = (input + extra).trim();
    if (!value) return;
    setLines((prev) => [...prev, value]); setInput('');
  };
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="lavender">{zh ? 'Emoji 故事' : 'Emoji story'}</Badge><button type="button" className="text-link" onClick={() => { setLines([]); setInput(''); deck.next(); }}><RefreshCw size={13} /> {zh ? '换一个开头' : 'New opening'}</button></div>
      <div className="prompt-stage tone-lavender"><span className="prompt-badge">✨ {zh ? '故事开头' : 'Opening line'}</span><p className="prompt-text">{prompt}</p></div>
      {lines.length > 0 && <div className="story-so-far">{lines.map((line, i) => <p key={i}>{line}</p>)}</div>}
      <textarea className="input textarea" rows={2} value={input} maxLength={240} placeholder={zh ? '加上一两句，还有一两个 emoji…' : 'Add a sentence or two, and an emoji or two…'} onChange={(e) => setInput(e.target.value)} />
      <div className="emoji-quick">{['🌬️', '💌', '🌙', '✨', '🌊', '🌸', '🕯️', '🪶'].map((e) => <button key={e} type="button" onClick={() => setInput((v) => v + e)}>{e}</button>)}</div>
      <Button full icon={<Check size={16} />} onClick={() => add()}>{zh ? '接上这一句' : 'Add this line'}</Button>
      <p className="local-footnote">{zh ? '每写完一句，就把手机传给下一个人。' : 'After each line, pass the phone to the next storyteller.'}</p>
    </div>
  );
}

/* ================= Personality Quiz ================= */
function PersonalityQuiz({ lang, t, onResult }: { lang: string; t: Translator; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const questions = PERSONALITY_QUIZ.questions;
  const [step, setStep] = useState(0);
  const [tally, setTally] = useState<Record<string, number>>({});
  const [resultType, setResultType] = useState<string | null>(null);
  const choose = (type: string) => {
    const next = { ...tally, [type]: (tally[type] || 0) + 1 };
    setTally(next);
    if (step + 1 >= questions.length) {
      const best = Object.entries(next).sort((a, b) => b[1] - a[1])[0][0];
      setResultType(best); onResult(best);
    } else setStep(step + 1);
  };
  const reset = () => { setStep(0); setTally({}); setResultType(null); };
  const EMOJI: Record<string, string> = { wind: '🌬️', tide: '🌊', ember: '🔥', moon: '🌙' };
  if (resultType) {
    const r = PERSONALITY_QUIZ.results[resultType];
    return (
      <div className="local-card card card-pad stack quiz-result">
        <span className="quiz-result-emoji">{EMOJI[resultType]}</span>
        <Badge tone="lavender">{zh ? '你的元素' : 'Your element'}</Badge>
        <h2>{zh ? r.zh : r.en}</h2>
        <p>{zh ? r.descZh : r.descEn}</p>
        <Button icon={<RotateCcw size={16} />} onClick={reset}>{zh ? '再测一次' : 'Take it again'}</Button>
      </div>
    );
  }
  const q = questions[step];
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="sky">{step + 1} / {questions.length}</Badge><div className="quiz-dots">{questions.map((_, i) => <i key={i} className={cn(i <= step && 'is-on')} />)}</div></div>
      <h2 className="local-question">{zh ? q.zh : q.en}</h2>
      <div className="choice-options">
        {q.options.map((o, idx) => (
          <button key={idx} type="button" className={cn('choice-big', idx === 0 ? 'choice-a' : 'choice-b')} onClick={() => choose(o.type)}>
            <span className="choice-letter">{idx === 0 ? 'A' : 'B'}</span><span>{zh ? o.zh : o.en}</span>
          </button>
        ))}
      </div>
      <p className="local-footnote">{t('games.soloHint')}</p>
    </div>
  );
}

/* ================= Word Chain ================= */
function WordChain({ lang }: { lang: string }) {
  const zh = lang.startsWith('zh');
  const [chain, setChain] = useState<string[]>(() => [pickRandom(WORD_CHAIN_STARTERS)!]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const last = chain[chain.length - 1];
  const required = last.slice(-1).toUpperCase();
  const add = () => {
    const word = input.trim().toUpperCase();
    if (!/^[A-Z]{2,30}$/.test(word)) { setError(zh ? '请输入一个英文单词（至少 2 个字母）。' : 'Enter an English word with at least 2 letters.'); return; }
    if (word[0] !== required) { setError(zh ? `新单词必须以 ${required} 开头。` : `The new word must start with ${required}.`); return; }
    if (chain.includes(word)) { setError(zh ? '这个词已经用过啦。' : 'You already used that word.'); return; }
    setChain((prev) => [...prev, word]); setInput(''); setError('');
  };
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="mint">{zh ? `链条长度 ${chain.length}` : `Chain length ${chain.length}`}</Badge><button type="button" className="text-link" onClick={() => { setChain([pickRandom(WORD_CHAIN_STARTERS)!]); setInput(''); setError(''); }}><RotateCcw size={13} /> {zh ? '换一个开头' : 'New chain'}</button></div>
      <div className="chain-current"><small>{zh ? '当前单词' : 'Current word'}</small><b>{last}</b><span>{zh ? '下一个词要以' : 'Next word starts with'} <em>{required}</em></span></div>
      {error && <div className="form-error">{error}</div>}
      <div className="row">
        <Input value={input} onChange={(e) => setInput(e.target.value.toUpperCase())} placeholder={zh ? `以 ${required} 开头的单词…` : `A word starting with ${required}…`} maxLength={30} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
        <Button onClick={add}>{lang.startsWith('zh') ? '接上' : 'Add'}</Button>
      </div>
      <div className="chain-list">
        {[...chain].reverse().map((w, i) => <span key={`${w}-${i}`} className={cn('chain-chip', i === 0 && 'is-current')}>{w}</span>)}
      </div>
    </div>
  );
}

/* ================= Word Association ================= */
function WordAssociation({ lang }: { lang: string }) {
  const zh = lang.startsWith('zh');
  const [chain, setChain] = useState<string[]>(() => [pickRandom(WORD_CHAIN_STARTERS)!]);
  const [input, setInput] = useState('');
  const current = chain[chain.length - 1];
  const add = () => {
    const w = input.trim();
    if (!w || w === current) return;
    setChain((prev) => [...prev, w]); setInput('');
  };
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="peach">{zh ? '跟着第一感觉' : 'Follow the first thought'}</Badge><button type="button" className="text-link" onClick={() => { setChain([pickRandom(WORD_CHAIN_STARTERS)!]); setInput(''); }}><RotateCcw size={13} /> {zh ? '重新开始' : 'Restart'}</button></div>
      <div className="chain-current"><small>{zh ? '这个词让你想到什么？' : 'What does this word remind you of?'}</small><b>{current}</b></div>
      <div className="row">
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={zh ? '写下第一个想到的词…' : 'Type the first word that comes to mind…'} maxLength={40} autoFocus onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
        <Button onClick={add}>{zh ? '接上' : 'Next'}</Button>
      </div>
      <div className="chain-list">
        {[...chain].reverse().map((w, i) => <span key={`${w}-${i}`} className={cn('chain-chip', i === 0 && 'is-current')}>{w}</span>)}
      </div>
    </div>
  );
}

/* ================= Hangman ================= */
function Hangman({ lang, onResult }: { lang: string; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const [item, setItem] = useState(() => pickRandom(WORD_BANK)!);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const word = item.word;
  const wrong = [...guessed].filter((l) => !word.includes(l)).length;
  const won = word.split('').every((l) => guessed.has(l));
  const lost = wrong >= 6;
  const over = won || lost;
  const guess = (letter: string) => {
    if (over || guessed.has(letter)) return;
    const next = new Set(guessed); next.add(letter);
    setGuessed(next);
    const nextWrong = [...next].filter((l) => !word.includes(l)).length;
    const nextWon = word.split('').every((l) => next.has(l));
    if (nextWon) onResult('won');
    else if (nextWrong >= 6) onResult('lost');
  };
  const nextWord = () => { setItem(pickRandom(WORD_BANK, item)!); setGuessed(new Set()); };
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone={lost ? 'danger' : won ? 'mint' : 'lavender'}>{zh ? `剩余机会 ${6 - wrong}` : `${6 - wrong} chances left`}</Badge><button type="button" className="text-link" onClick={nextWord}><RefreshCw size={13} /> {zh ? '换一个词' : 'New word'}</button></div>
      <p className="hangman-hint"><Lightbulb size={15} /> {zh ? item.hintZh : item.hintEn}</p>
      <div className="hangman-stage">
        <svg viewBox="0 0 160 150" className="hangman-svg" aria-hidden="true">
          <line x1="20" y1="138" x2="105" y2="138" /><line x1="42" y1="138" x2="42" y2="16" /><line x1="42" y1="16" x2="102" y2="16" /><line x1="102" y1="16" x2="102" y2="36" />
          {wrong >= 1 && <circle cx="102" cy="50" r="14" />}
          {wrong >= 2 && <line x1="102" y1="64" x2="102" y2="100" />}
          {wrong >= 3 && <line x1="102" y1="74" x2="84" y2="90" />}
          {wrong >= 4 && <line x1="102" y1="74" x2="120" y2="90" />}
          {wrong >= 5 && <line x1="102" y1="100" x2="86" y2="124" />}
          {wrong >= 6 && <line x1="102" y1="100" x2="118" y2="124" />}
        </svg>
        <div className="hangman-word">
          {word.split('').map((l, i) => <span key={i} className={cn((guessed.has(l) || lost) && 'is-revealed', lost && !guessed.has(l) && 'is-missed')}>{guessed.has(l) || lost ? l : ''}</span>)}
        </div>
      </div>
      {over && <div className={cn('result-mini', won && 'is-win')}><span className="result-emoji">{won ? '🎉' : '💭'}</span><b>{won ? (zh ? '猜中了！' : 'You found the word!') : (zh ? `答案是 ${word}` : `The word was ${word}`)}</b><Button size="sm" onClick={nextWord}>{zh ? '下一个词' : 'Next word'}</Button></div>}
      <div className="letter-grid">
        {letters.map((l) => {
          const isGuessed = guessed.has(l);
          const good = isGuessed && word.includes(l);
          const bad = isGuessed && !word.includes(l);
          return <button key={l} type="button" className={cn('letter-btn', good && 'is-good', bad && 'is-bad')} disabled={isGuessed || over} onClick={() => guess(l)}>{l}</button>;
        })}
      </div>
    </div>
  );
}

/* ================= Guess the Word ================= */
function GuessWord({ lang, onResult }: { lang: string; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const [item, setItem] = useState(() => pickRandom(WORD_BANK)!);
  const [guess, setGuess] = useState('');
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const submit = () => {
    if (status !== 'playing' || !guess.trim()) return;
    if (guess.trim().toUpperCase() === item.word) { setStatus('won'); onResult('won'); return; }
    const n = tries + 1; setTries(n);
    if (n >= 3) { setStatus('lost'); onResult('lost'); }
  };
  const next = () => { setItem(pickRandom(WORD_BANK, item)!); setGuess(''); setTries(0); setStatus('playing'); };
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="sky">{zh ? `第 ${tries + 1} / 3 次` : `Try ${tries + 1} / 3`}</Badge><button type="button" className="text-link" onClick={next}><RefreshCw size={13} /> {zh ? '换一个词' : 'New word'}</button></div>
      <div className="prompt-stage tone-sky"><span className="prompt-badge">💡 {zh ? '线索' : 'Clue'}</span><p className="prompt-text">{zh ? item.hintZh : item.hintEn}</p></div>
      {status === 'playing' ? (
        <div className="row">
          <Input value={guess} onChange={(e) => setGuess(e.target.value.toUpperCase())} placeholder={zh ? '输入英文单词…' : 'Type the word…'} maxLength={40} autoFocus onKeyDown={(e) => { if (e.key === 'Enter') submit(); }} />
          <Button onClick={submit}>{zh ? '猜' : 'Guess'}</Button>
        </div>
      ) : (
        <div className={cn('result-mini', status === 'won' && 'is-win')}><span className="result-emoji">{status === 'won' ? '🎉' : '🌙'}</span><b>{status === 'won' ? (zh ? `答对了：${item.word}` : `Correct: ${item.word}`) : (zh ? `答案是：${item.word}` : `The word was: ${item.word}`)}</b><Button size="sm" onClick={next}>{zh ? '再猜一个' : 'Next word'}</Button></div>
      )}
      <div className="tries-row">{[0, 1, 2].map((i) => <i key={i} className={cn(i < tries && 'is-used', status === 'won' && i === tries && 'is-good')} />)}</div>
    </div>
  );
}

/* ================= Riddles ================= */
function RiddleDeck({ lang, t }: { lang: string; t: Translator }) {
  const deck = useDeck(RIDDLES);
  const [show, setShow] = useState(false);
  const item = deck.current; const r = riddleText(item, lang);
  return (
    <div className="local-card card card-pad">
      <div className="local-progress"><Badge tone="lavender">{deck.index + 1} / {deck.total}</Badge><button type="button" className="text-link" onClick={() => { setShow(false); deck.reset(); }}><RefreshCw size={13} /> {t('common.regenerate')}</button></div>
      <div className="prompt-stage tone-lavender"><span className="prompt-badge">🧩 {lang.startsWith('zh') ? '谜语' : 'Riddle'}</span><p className="prompt-text">{r.q}</p></div>
      {show ? (
        <div className="local-reveal">
          <p>{lang.startsWith('zh') ? '答案：' : 'Answer: '}<b>{r.answer}</b></p>
          <Button icon={<Check size={16} />} onClick={() => { setShow(false); deck.next(); }}>{t('common.next')}</Button>
        </div>
      ) : <Button full icon={<Eye size={16} />} onClick={() => setShow(true)}>{lang.startsWith('zh') ? '揭晓答案' : 'Show answer'}</Button>}
    </div>
  );
}

/* ================= Categories ================= */
function Categories({ lang, onResult }: { lang: string; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const makeRound = () => ({ letter: 'ABCDEFGHIJKLMNOPRSTW'[Math.floor(Math.random() * 19)], category: CATEGORY_LIST[Math.floor(Math.random() * CATEGORY_LIST.length)] });
  const [round, setRound] = useState(makeRound);
  const [time, setTime] = useState(60);
  const [running, setRunning] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const finished = time <= 0 && !running && items.length > 0;

  useEffect(() => {
    if (!running) return;
    if (time <= 0) { setRunning(false); onResult(`${items.length}`); return; }
    const timer = window.setTimeout(() => setTime((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, time]);

  const add = () => {
    if (!running) return;
    const value = input.trim();
    setError('');
    if (!value) return;
    if (value[0].toUpperCase() !== round.letter) { setError(zh ? `要以字母 ${round.letter} 开头。` : `Start with the letter ${round.letter}.`); return; }
    if (items.some((x) => x.toLowerCase() === value.toLowerCase())) { setError(zh ? '这一项已经写过了。' : 'You already listed that.'); return; }
    setItems((prev) => [...prev, value]); setInput('');
  };
  const newRound = () => { setRound(makeRound()); setTime(60); setRunning(false); setItems([]); setInput(''); setError(''); };
  return (
    <div className="local-card card card-pad stack">
      <div className="cat-head">
        <span className="cat-letter">{round.letter}</span>
        <div className="grow"><small>{zh ? '类别' : 'Category'}</small><b>{zh ? round.category[1] : round.category[0]}</b></div>
        <div className={cn('cat-timer', time <= 10 && running && 'is-low')}><Clock3 size={16} /> {time}s</div>
      </div>
      {!running ? (
        <Button full size="lg" onClick={() => { if (time <= 0) newRound(); setRunning(true); }}>{time <= 0 ? (zh ? '新一轮' : 'New round') : items.length > 0 ? (zh ? '继续' : 'Resume') : (zh ? '开始计时' : 'Start timer')}</Button>
      ) : (
        <>
          {error && <div className="form-error">{error}</div>}
          <div className="row"><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={zh ? `以 ${round.letter} 开头…` : `Starts with ${round.letter}…`} autoFocus onKeyDown={(e) => { if (e.key === 'Enter') add(); }} /><Button onClick={add}>{zh ? '加' : 'Add'}</Button></div>
        </>
      )}
      {items.length > 0 && <div className="chain-list">{items.map((it, i) => <span key={`${it}-${i}`} className="chain-chip">{it}</span>)}</div>}
      {finished && <div className="result-mini is-win"><span className="result-emoji">⏱️</span><b>{zh ? `时间到！你写出了 ${items.length} 个。` : `Time! You named ${items.length}.`}</b><Button size="sm" onClick={newRound}>{zh ? '再来一轮' : 'New round'}</Button></div>}
      <p className="local-footnote">{zh ? '限时 60 秒。输入英文单词，每写完一个按回车。' : '60 seconds. Type an item and press Enter after each one.'}</p>
    </div>
  );
}

/* ================= Trivia Solo ================= */
function TriviaSolo({ lang, t, onResult }: { lang: string; t: Translator; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const [deck, setDeck] = useState(() => shuffle(TRIVIA).slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = deck[idx];
  const txt = triviaText(q, lang);
  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (idx + 1 >= deck.length) { setDone(true); onResult(`${score}/${deck.length}`); }
    else { setIdx((i) => i + 1); setSelected(null); }
  };
  const restart = () => { setDeck(shuffle(TRIVIA).slice(0, 10)); setIdx(0); setSelected(null); setScore(0); setDone(false); };
  if (done) {
    const pct = Math.round((score / deck.length) * 100);
    return (
      <div className="local-card card card-pad stack quiz-result">
        <span className="quiz-result-emoji">🏆</span>
        <Badge tone="mint">{t('games.finished')}</Badge>
        <h2>{score} / {deck.length}</h2>
        <p>{pct >= 80 ? (zh ? '太厉害了，今天的知识之星就是你。' : 'Brilliant — you are today’s trivia star.') : pct >= 50 ? (zh ? '不错！再来一局，说不定就满分了。' : 'Not bad! One more round and you might ace it.') : (zh ? '重在开心。再来一局试试看？' : 'The fun is the point. Give it another go?')}</p>
        <Button icon={<RotateCcw size={16} />} onClick={restart}>{zh ? '再来一局' : 'Play again'}</Button>
      </div>
    );
  }
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="sky">{t('games.question', { n: idx + 1, total: deck.length })}</Badge><Badge tone="mint">{t('games.score')} {score}</Badge></div>
      <h2 className="local-question">{txt.q}</h2>
      <div className="trivia-options">
        {txt.options.map((opt, i) => {
          const isPicked = selected === i;
          const reveal = selected !== null;
          const good = reveal && i === q.answer;
          const bad = isPicked && i !== q.answer;
          return <button key={i} type="button" className={cn('trivia-option', good && 'is-correct', bad && 'is-wrong', isPicked && 'is-chosen')} disabled={selected !== null} onClick={() => choose(i)}><span className="option-letter">{String.fromCharCode(65 + i)}</span><span>{opt}</span>{good && <Check size={16} />}{bad && <X size={16} />}</button>;
        })}
      </div>
      {selected !== null && (
        <div className="local-reveal">
          <p>{selected === q.answer ? `🎉 ${t('games.correct')}` : `🌙 ${t('games.wrong')} · ${txt.options[q.answer]}`}</p>
          <Button icon={<Check size={16} />} onClick={next}>{idx + 1 >= deck.length ? t('games.finished') : t('common.next')}</Button>
        </div>
      )}
    </div>
  );
}

/* ================= Memory Match ================= */
function MemoryMatch({ lang, onResult }: { lang: string; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const makeCards = () => {
    const symbols = shuffle(MEMORY_SYMBOLS).slice(0, 6);
    return shuffle([...symbols, ...symbols]).map((symbol, id) => ({ id, symbol }));
  };
  const [cards, setCards] = useState(makeCards);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const lock = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const done = matched.size === cards.length && cards.length > 0;

  useEffect(() => {
    if (!started || done) return;
    timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timerRef.current);
  }, [started, done]);

  const reset = () => { setCards(makeCards()); setFlipped([]); setMatched(new Set()); setMoves(0); setSeconds(0); setStarted(false); lock.current = false; };
  const click = (i: number) => {
    if (lock.current || flipped.includes(i) || matched.has(i) || done) return;
    if (!started) setStarted(true);
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      if (cards[next[0]].symbol === cards[next[1]].symbol) {
        const nm = new Set(matched); nm.add(next[0]); nm.add(next[1]);
        setMatched(nm); setFlipped([]);
        if (nm.size === cards.length) onResult(`${moves + 1} moves`);
      } else {
        lock.current = true;
        window.setTimeout(() => { setFlipped([]); lock.current = false; }, 760);
      }
    }
  };
  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="lavender">{zh ? `${moves} 步` : `${moves} moves`}</Badge><span className="small muted"><Clock3 size={12} style={{ verticalAlign: -2 }} /> {seconds}s</span></div>
      <div className="memory-grid">
        {cards.map((c, i) => {
          const open = flipped.includes(i) || matched.has(i);
          return <button key={c.id} type="button" className={cn('memory-card', open && 'is-open', matched.has(i) && 'is-matched')} onClick={() => click(i)} aria-label={open ? c.symbol : (zh ? '翻开卡片' : 'Flip card')}><span>{open ? c.symbol : '✦'}</span></button>;
        })}
      </div>
      {done ? (
        <div className="result-mini is-win"><span className="result-emoji">🎉</span><b>{zh ? `全部配对！用了 ${moves} 步、${seconds} 秒。` : `All matched in ${moves} moves and ${seconds}s.`}</b><Button size="sm" icon={<RotateCcw size={14} />} onClick={reset}>{zh ? '再玩一次' : 'Play again'}</Button></div>
      ) : <Button variant="secondary" icon={<RotateCcw size={15} />} onClick={reset}>{zh ? '重新洗牌' : 'Shuffle'}</Button>}
    </div>
  );
}

/* ================= Drawing & Guessing ================= */
function DrawGuess({ lang, t, onResult }: { lang: string; t: Translator; onResult: (r: string) => void }) {
  const zh = lang.startsWith('zh');
  const [words] = useState(() => shuffle(DRAW_WORDS));
  const [wordIdx, setWordIdx] = useState(0);
  const [stage, setStage] = useState<'peek' | 'draw' | 'guess' | 'result'>('peek');
  const [guess, setGuess] = useState('');
  const [correct, setCorrect] = useState(false);
  const [error, setError] = useState('');
  const word = words[wordIdx % words.length];
  const wordText = zh ? word[1] : word[0];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const fillPaper = () => {
    const c = canvasRef.current; const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    ctx.fillStyle = '#fffdf8'; ctx.fillRect(0, 0, c.width, c.height);
  };
  useEffect(() => { if (stage === 'draw') fillPaper(); }, [stage, wordIdx]);
  const clearCanvas = () => { fillPaper(); };

  const pos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget; const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
  };
  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = pos(e); lastPoint.current = p;
    const ctx = e.currentTarget.getContext('2d');
    if (ctx) { ctx.fillStyle = '#2b2438'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); }
  };
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const p = pos(e); const prev = lastPoint.current; const ctx = e.currentTarget.getContext('2d');
    if (ctx && prev) { ctx.strokeStyle = '#2b2438'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
    lastPoint.current = p;
  };
  const up = () => { drawing.current = false; lastPoint.current = null; };

  const submitGuess = () => {
    const g = guess.trim();
    if (!g) return;
    if (g.toLowerCase() === word[0].toLowerCase() || g === word[1]) {
      setCorrect(true); setStage('result'); setError(''); onResult('guessed');
    } else { setError(zh ? '还不对，再想一想。' : 'Not yet — try once more.'); }
  };
  const nextWord = () => { setWordIdx((i) => i + 1); setStage('peek'); setGuess(''); setCorrect(false); setError(''); };

  return (
    <div className="local-card card card-pad stack">
      <div className="local-progress"><Badge tone="peach">{stage === 'peek' ? (zh ? '画的人看' : 'Only the drawer looks') : stage === 'draw' ? (zh ? '画画中' : 'Drawing') : stage === 'guess' ? (zh ? '来猜吧' : 'Guess it') : (zh ? '答案' : 'Answer')}</Badge><span className="small muted">{zh ? '一台设备就能玩' : 'One device, pass it around'}</span></div>
      {stage === 'peek' && (
        <div className="draw-peek">
          <p className="muted small">{zh ? '把手机拿给画画的人，别让猜的人看到。' : 'Show the phone to the drawer — keep it away from the guessers.'}</p>
          <button type="button" className="peek-word" onClick={() => setStage('draw')}><Eye size={18} /><span>{wordText}</span></button>
          <p className="local-footnote">{zh ? '轻轻点一下词语，开始画画。' : 'Tap the word when you are ready to draw.'}</p>
        </div>
      )}
      {(stage === 'draw' || stage === 'guess') && (
        <>
          {stage === 'draw' && <p className="draw-word-reminder">{zh ? '画的是：' : 'Draw: '}<b>{wordText}</b></p>}
          <canvas ref={canvasRef} width={600} height={400} className="draw-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} />
          {stage === 'draw' ? (
            <div className="row wrap">
              <Button variant="secondary" icon={<RotateCcw size={15} />} onClick={clearCanvas}>{zh ? '清空' : 'Clear'}</Button>
              <Button className="grow" icon={<Check size={15} />} onClick={() => { setStage('guess'); setError(''); }}>{zh ? '画好了，让朋友猜' : 'Done — let them guess'}</Button>
            </div>
          ) : (
            <>
              {error && <div className="form-error">{error}</div>}
              <div className="row"><Input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder={zh ? '你猜画的是什么？' : 'What is it? Type your guess…'} autoFocus onKeyDown={(e) => { if (e.key === 'Enter') submitGuess(); }} /><Button onClick={submitGuess}>{t('games.guess')}</Button></div>
              <button type="button" className="text-link center-link" onClick={() => { setCorrect(false); setStage('result'); onResult('skipped'); }}>{zh ? '猜不出来，看答案' : 'Give up and show the answer'}</button>
            </>
          )}
        </>
      )}
      {stage === 'result' && (
        <div className={cn('result-mini', correct && 'is-win')}>
          <span className="result-emoji">{correct ? '🎨' : '🖌️'}</span>
          <b>{correct ? (zh ? `猜中了！答案就是「${wordText}」。` : `You got it — “${wordText}”!`) : (zh ? `答案是「${wordText}」。` : `The word was “${wordText}”.`)}</b>
          <Button size="sm" icon={<RotateCcw size={14} />} onClick={nextWord}>{zh ? '换一个词' : 'Next word'}</Button>
        </div>
      )}
    </div>
  );
}

/* ================= Main local game wrapper ================= */
export function LocalGame({ game, onExit }: { game: GameDef; onExit: () => void }) {
  const { t, lang } = useT();
  const kind = game.localKind;
  const onResult = (result: string) => {
    addGameHistory({ key: game.key, at: new Date().toISOString(), result, mode: game.modes.includes('online') ? 'online' : game.playersMin > 1 ? 'local' : 'solo' });
  };

  let content: ReactNode = null;
  if (kind === 'wyr') content = <ChoiceDeck items={WOULD_YOU_RATHER} isWyr lang={lang} t={t} />;
  else if (kind === 'this_or_that') content = <ChoiceDeck items={THIS_OR_THAT} isWyr={false} lang={lang} t={t} />;
  else if (kind === 'truth_or_dare') content = <TruthOrDare lang={lang} t={t} />;
  else if (kind === 'never_have') content = <NeverHave lang={lang} t={t} />;
  else if (kind === 'two_truths') content = <TwoTruths lang={lang} t={t} />;
  else if (kind === 'most_likely') content = <PromptDeck items={MOST_LIKELY} emoji="👉" tone="tone-peach" label={lang.startsWith('zh') ? '谁最可能…？' : 'Who is most likely to…?'} lang={lang} t={t} />;
  else if (kind === 'twenty_questions') content = <TwentyQuestions lang={lang} t={t} onResult={onResult} />;
  else if (kind === 'emoji_story') content = <EmojiStory lang={lang} />;
  else if (kind === 'conversation_starters') content = <ConversationStarters lang={lang} t={t} />;
  else if (kind === 'personality_quiz') content = <PersonalityQuiz lang={lang} t={t} onResult={onResult} />;
  else if (kind === 'word_chain') content = <WordChain lang={lang} />;
  else if (kind === 'word_association') content = <WordAssociation lang={lang} />;
  else if (kind === 'hangman') content = <Hangman lang={lang} onResult={onResult} />;
  else if (kind === 'guess_word') content = <GuessWord lang={lang} onResult={onResult} />;
  else if (kind === 'riddles') content = <RiddleDeck lang={lang} t={t} />;
  else if (kind === 'categories') content = <Categories lang={lang} onResult={onResult} />;
  else if (kind === 'trivia_solo') content = <TriviaSolo lang={lang} t={t} onResult={onResult} />;
  else if (kind === 'memory_match') content = <MemoryMatch lang={lang} onResult={onResult} />;
  else if (kind === 'draw_guess') content = <DrawGuess lang={lang} t={t} onResult={onResult} />;

  return (
    <div className="page page-mid local-page">
      <div className="local-top">
        <button type="button" className="text-link" onClick={onExit}><ArrowLeft size={16} /> {t('games.backToLibrary')}</button>
        <Badge>{game.playersMin === game.playersMax ? t('games.players', { count: game.playersMin }) : `${game.playersMin}–${game.playersMax} ${t('games.players', { count: game.playersMax }).replace(String(game.playersMax), '').trim()}`}</Badge>
      </div>
      <div className="local-head">
        <span className={`game-emoji game-${game.accent}`}>{game.emoji}</span>
        <div><h1>{gameTitle(game, lang)}</h1><p>{gameTagline(game, lang)}</p></div>
      </div>
      {content}
      <p className="local-footnote center">{(lang.startsWith('zh') ? gameHow(game, lang) : gameHow(game, lang))[0]}</p>
    </div>
  );
}

/* ================= Prompt deck (Most Likely To) ================= */
function PromptDeck({ items, emoji, tone, label, lang }: { items: ContentItem[]; emoji: string; tone: string; label: string; lang: string; t: Translator }) {
  const deck = useDeck(items);
  return (
    <div className="local-card card card-pad">
      <div className="local-progress"><Badge tone="peach">{deck.index + 1} / {deck.total}</Badge></div>
      <div className={cn('prompt-stage', tone)}><span className="prompt-badge">{emoji} {label}</span><p className="prompt-text">{contentText(deck.current, lang)}</p></div>
      <Button full icon={<RefreshCw size={16} />} onClick={deck.next}>{lang.startsWith('zh') ? '下一张' : 'Next card'}</Button>
      <p className="local-footnote">{lang.startsWith('zh') ? '读完题目，数到三，大家同时指向一个人。' : 'Read it out, count to three, and everyone points at once.'}</p>
    </div>
  );
}

/* ================= Conversation Starters ================= */
function ConversationStarters({ lang, t }: { lang: string; t: Translator }) {
  const pool = useMemo(() => [...FRIENDSHIP, ...DEEP_TALK, ...HYPOTHETICAL], []);
  const deck = useDeck(pool);
  const item = deck.current;
  return (
    <div className="local-card card card-pad">
      <div className="local-progress"><Badge tone="mint">{deck.index + 1} / {deck.total}</Badge><button type="button" className="text-link" onClick={deck.reset}><RefreshCw size={13} /> {t('common.regenerate')}</button></div>
      <div className="prompt-stage tone-mint"><span className="prompt-badge">💬 {t('home.starterTitle')}</span><p className="prompt-text">{contentText(item, lang)}</p></div>
      <Button full icon={<Check size={16} />} onClick={deck.next}>{t('common.next')}</Button>
      <p className="local-footnote">{lang.startsWith('zh') ? '轮流回答，不着急。每次多问一句“为什么”。' : 'Take turns. No rush. Ask one “why?” follow-up each time.'}</p>
    </div>
  );
}
