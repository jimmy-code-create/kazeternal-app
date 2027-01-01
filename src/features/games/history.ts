export interface GameHistoryEntry {
  key: string;
  at: string;
  result: string;
  mode: 'solo' | 'local' | 'online';
}

export function rememberLastGame(key: string): void {
  try { localStorage.setItem('kazeternal-last-game', JSON.stringify({ key, at: new Date().toISOString() })); } catch { /* ignore */ }
}

export function getGameHistory(key?: string): GameHistoryEntry[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('kazeternal-game-history') || '[]') as GameHistoryEntry[];
    const list = Array.isArray(parsed) ? parsed.filter((x) => x && typeof x.key === 'string') : [];
    return (key ? list.filter((x) => x.key === key) : list).slice(0, 12);
  } catch { return []; }
}

export function addGameHistory(entry: GameHistoryEntry): void {
  try {
    const next = [entry, ...getGameHistory().filter((x) => !(x.key === entry.key && x.at === entry.at))].slice(0, 30);
    localStorage.setItem('kazeternal-game-history', JSON.stringify(next));
  } catch { /* ignore */ }
}
