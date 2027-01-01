import wouldYouRatherJson from '../../content/wouldYouRather.json';
import thisOrThatJson from '../../content/thisOrThat.json';
import truthJson from '../../content/truth.json';
import dareJson from '../../content/dare.json';
import friendshipJson from '../../content/friendship.json';
import deepTalkJson from '../../content/deepTalk.json';
import hypotheticalJson from '../../content/hypothetical.json';
import riddlesJson from '../../content/riddles.json';
import triviaJson from '../../content/trivia.json';
import wordBankJson from '../../content/wordBank.json';
import neverHaveJson from '../../content/neverHave.json';
import mostLikelyJson from '../../content/mostLikely.json';
import storyStartersJson from '../../content/storyStarters.json';
import personalityQuizJson from '../../content/personalityQuiz.json';
import twentyQuestionsJson from '../../content/twentyQuestions.json';
import type { ChoiceItem, ContentItem, RiddleItem, TriviaItem } from '../../types';

export const WOULD_YOU_RATHER = wouldYouRatherJson as ChoiceItem[];
export const THIS_OR_THAT = thisOrThatJson as ChoiceItem[];
export const TRUTH = truthJson as ContentItem[];
export const DARE = dareJson as ContentItem[];
export const FRIENDSHIP = friendshipJson as ContentItem[];
export const DEEP_TALK = deepTalkJson as ContentItem[];
export const HYPOTHETICAL = hypotheticalJson as ContentItem[];
export const RIDDLES = riddlesJson as RiddleItem[];
export const TRIVIA = triviaJson as TriviaItem[];
export const NEVER_HAVE = neverHaveJson as ContentItem[];
export const MOST_LIKELY = mostLikelyJson as ContentItem[];
export const STORY_STARTERS = storyStartersJson as ContentItem[];

export interface WordBankItem { id: string; word: string; hintEn: string; hintZh: string }
export const WORD_BANK = wordBankJson as WordBankItem[];

export interface QuizOption { en: string; zh: string; type: 'wind' | 'tide' | 'ember' | 'moon' }
export interface QuizQuestion { id: string; en: string; zh: string; options: QuizOption[] }
export interface QuizResult { en: string; zh: string; descEn: string; descZh: string }
export const PERSONALITY_QUIZ = personalityQuizJson as { questions: QuizQuestion[]; results: Record<string, QuizResult> };

export const Q20_DATA = twentyQuestionsJson as { attributes: [string, string][]; objects: { en: string; zh: string; a: number[] }[] };

export const MEMORY_SYMBOLS = ['🌙', '🌊', '🍃', '🔥', '⭐', '🌸', '🪶', '🫧', '🌈', '☕', '🪐', '🕊️'];

export const DRAW_WORDS: [string, string][] = [
  ['Rainbow', '彩虹'], ['Teapot', '茶壶'], ['Astronaut', '宇航员'], ['Umbrella', '雨伞'], ['Sunflower', '向日葵'],
  ['Whale', '鲸鱼'], ['Lighthouse', '灯塔'], ['Bicycle', '自行车'], ['Cat', '猫'], ['Mountain', '山'],
  ['Birthday cake', '生日蛋糕'], ['Rocket', '火箭'], ['Guitar', '吉他'], ['Fish bowl', '鱼缸'], ['Hot air balloon', '热气球'],
  ['Paper airplane', '纸飞机'], ['Snowman', '雪人'], ['Ice cream', '冰淇淋'], ['Castle', '城堡'], ['Sailboat', '帆船'],
];

export const CATEGORY_LIST: [string, string][] = [
  ['Animals', '动物'], ['Food', '食物'], ['Places', '地方'], ['Things at home', '家里的东西'], ['Nature', '自然'],
  ['Colors', '颜色'], ['Movies or shows', '电影或节目'], ['Sports', '运动'], ['Jobs', '职业'], ['Musical instruments', '乐器'],
];

export const WORD_CHAIN_STARTERS = ['WIND', 'LOVE', 'HOME', 'STAR', 'RIVER', 'LIGHT', 'DREAM', 'BLOOM', 'CLOUD', 'HEART'];

export function pickRandom<T>(arr: T[], exclude?: T): T | null {
  if (arr.length === 0) return null;
  if (arr.length === 1) return arr[0];
  let pick = arr[Math.floor(Math.random() * arr.length)];
  let guard = 0;
  while (exclude !== undefined && pick === exclude && guard < 12) {
    pick = arr[Math.floor(Math.random() * arr.length)];
    guard += 1;
  }
  return pick;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function contentText(item: ContentItem, lang: string): string {
  return lang.startsWith('zh') ? item.zh : item.en;
}

export function choiceText(item: ChoiceItem, lang: string): { a: string; b: string } {
  return lang.startsWith('zh') ? { a: item.zhA, b: item.zhB } : { a: item.enA, b: item.enB };
}

export function riddleText(item: RiddleItem, lang: string): { q: string; answer: string } {
  return lang.startsWith('zh') ? { q: item.zh, answer: item.zhAnswer } : { q: item.en, answer: item.enAnswer };
}

export function triviaText(item: TriviaItem, lang: string): { q: string; options: string[] } {
  return lang.startsWith('zh') ? { q: item.zh, options: item.optionsZh } : { q: item.en, options: item.optionsEn };
}
