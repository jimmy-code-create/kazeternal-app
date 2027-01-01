export type GameCategory = 'conversation' | 'word' | 'multiplayer';
export type GameMode = 'solo' | 'local' | 'online';
export type LocalKind =
  | 'wyr' | 'this_or_that' | 'truth_or_dare' | 'never_have' | 'two_truths' | 'most_likely'
  | 'twenty_questions' | 'emoji_story' | 'conversation_starters' | 'personality_quiz'
  | 'word_chain' | 'word_association' | 'hangman' | 'guess_word' | 'riddles' | 'categories'
  | 'memory_match' | 'draw_guess' | 'trivia_solo';

export interface GameDef {
  key: string;
  titleEn: string;
  titleZh: string;
  taglineEn: string;
  taglineZh: string;
  descEn: string;
  descZh: string;
  howEn: string[];
  howZh: string[];
  category: GameCategory;
  modes: GameMode[];
  localKind?: LocalKind;
  online?: boolean;
  onlineMax?: number;
  featured?: boolean;
  playersMin: number;
  playersMax: number;
  minutes: number;
  emoji: string;
  accent: 'lavender' | 'mint' | 'peach' | 'sky';
}

export const GAMES: GameDef[] = [
  {
    key: 'would_you_rather', titleEn: 'Would You Rather', titleZh: '你宁愿…',
    taglineEn: 'Two choices. One honest answer.', taglineZh: '两个选择，一个真心的答案。',
    descEn: 'Playful either-or questions that turn small choices into surprising conversations. Choose one, see what you picked, and pass the phone around.',
    descZh: '轻松的二选一问题，把小小的选择变成意想不到的对话。选一个，看看你的答案，再把手机递给下一位。',
    howEn: ['Read both choices out loud.', 'Everyone picks the one they prefer.', 'Talk about why — no wrong answers.'],
    howZh: ['把两个选项读出来。', '每个人选自己更喜欢的那个。', '聊聊为什么——没有错误答案。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'wyr', featured: true,
    playersMin: 1, playersMax: 8, minutes: 5, emoji: '🌬️', accent: 'lavender',
  },
  {
    key: 'this_or_that', titleEn: 'This or That', titleZh: '选这个，还是那个',
    taglineEn: 'Quick picks that reveal a little of you.', taglineZh: '快速选择，悄悄透露一点你。',
    descEn: 'Sunrise or sunset? Coffee or tea? Pick one quickly, then compare answers with your people.',
    descZh: '日出还是日落？咖啡还是茶？快速选一个，再和身边的人对答案。',
    howEn: ['Tap the option you like more.', 'Keep going at your own pace.', 'Compare results and laugh.'],
    howZh: ['点选你更喜欢的一项。', '按自己的节奏继续。', '对比答案，一起笑一笑。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'this_or_that',
    playersMin: 1, playersMax: 8, minutes: 4, emoji: '☕', accent: 'mint',
  },
  {
    key: 'truth_or_dare', titleEn: 'Truth or Dare', titleZh: '真心话大冒险',
    taglineEn: 'Gentle truths. Safe, silly dares.', taglineZh: '真心话很温柔，大冒险很安全。',
    descEn: 'A kind version of the classic. Every prompt is age-appropriate, respectful, and easy to say yes to.',
    descZh: '经典游戏的温柔版本。每个问题都适合所有年龄，彼此尊重，也容易说“好”。',
    howEn: ['Choose Truth or Dare.', 'Answer or complete the prompt.', 'Tap shuffle for another card.'],
    howZh: ['选择真心话或大冒险。', '回答问题或完成卡片上的小任务。', '点击换一题，继续抽卡。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'truth_or_dare',
    playersMin: 2, playersMax: 8, minutes: 8, emoji: '🎭', accent: 'peach',
  },
  {
    key: 'never_have_i_ever', titleEn: 'Never Have I Ever', titleZh: '我从未…',
    taglineEn: 'Little confessions, zero pressure.', taglineZh: '小小的坦白，没有压力。',
    descEn: 'Read each “never have I ever” out loud. If it is true for you, tap “I have” — then tell the story if you want.',
    descZh: '把每句“我从未…”读出来。如果对你是真的，就点“我有过”——想聊就讲讲背后的故事。',
    howEn: ['Read the card aloud.', 'Tap “I have” or “Never”.', 'Share only what feels comfortable.'],
    howZh: ['把卡片大声读出来。', '点“我有过”或“从没有”。', '只分享让你舒服的部分。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'never_have',
    playersMin: 2, playersMax: 8, minutes: 6, emoji: '🙈', accent: 'sky',
  },
  {
    key: 'two_truths', titleEn: 'Two Truths and a Lie', titleZh: '两个真相，一个谎言',
    taglineEn: 'Can your friends spot the lie?', taglineZh: '朋友能看出哪句是谎言吗？',
    descEn: 'Write three statements about yourself — two true, one invented. Pass the phone and let your friends guess.',
    descZh: '写下三句关于自己的话，两句是真的，一句是编的。把手机递过去，让朋友猜哪一句是谎言。',
    howEn: ['Write two true things and one lie.', 'Pass to a friend to guess.', 'Reveal the lie and swap roles.'],
    howZh: ['写下两句真话和一句谎言。', '把手机递给朋友来猜。', '揭晓答案，交换角色。'],
    category: 'conversation', modes: ['local'], localKind: 'two_truths',
    playersMin: 2, playersMax: 6, minutes: 7, emoji: '🤫', accent: 'lavender',
  },
  {
    key: 'most_likely_to', titleEn: 'Who’s Most Likely To', titleZh: '最可能的人',
    taglineEn: 'Point at the friend who would do it.', taglineZh: '指向那个最可能这样做的人。',
    descEn: 'Read a “who is most likely to…” card and count to three. Everyone points at once. No arguments allowed — just laughter.',
    descZh: '读出一张“谁最可能…”卡片，数到三，大家同时指向一个人。不许争辩——只管笑。',
    howEn: ['Read the prompt aloud.', 'Count to three and point.', 'Most votes wins the title.'],
    howZh: ['把题目读出来。', '数到三，同时指人。', '票最多的人“获得称号”。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'most_likely',
    playersMin: 3, playersMax: 10, minutes: 6, emoji: '👉', accent: 'peach',
  },
  {
    key: 'twenty_questions', titleEn: '20 Questions', titleZh: '二十个问题',
    taglineEn: 'I’m thinking of something…', taglineZh: '我心里想了一样东西…',
    descEn: 'The app secretly picks an object. Ask yes-or-no questions, narrow it down, and guess before your questions run out.',
    descZh: '应用会偷偷选一样东西。你可以问是非题，一点点缩小范围，在问题用完前猜出来。',
    howEn: ['Ask any of the yes-or-no questions.', 'Use the answers to narrow the list.', 'Make a guess before question 20.'],
    howZh: ['选择一个是非题来问。', '根据回答缩小范围。', '在第 20 个问题前猜出答案。'],
    category: 'conversation', modes: ['solo'], localKind: 'twenty_questions',
    playersMin: 1, playersMax: 1, minutes: 4, emoji: '🔎', accent: 'sky',
  },
  {
    key: 'emoji_story', titleEn: 'Emoji Story', titleZh: 'Emoji 故事',
    taglineEn: 'One line at a time, build a world.', taglineZh: '一句接一句，搭起一个世界。',
    descEn: 'Get a story opening, add an emoji or two, and continue the tale. Pass the phone after every line.',
    descZh: '抽到一个故事开头，加上一两个 emoji，把故事接下去。每写完一句就传给下一个人。',
    howEn: ['Read the opening line.', 'Add one or two sentences with emoji.', 'Pass it on until the story feels complete.'],
    howZh: ['读故事的第一句。', '加上一两句和 emoji。', '传给下一位，直到故事完整。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'emoji_story',
    playersMin: 1, playersMax: 6, minutes: 8, emoji: '✨', accent: 'lavender',
  },
  {
    key: 'conversation_starters', titleEn: 'Conversation Starters', titleZh: '打开话题',
    taglineEn: 'A gentle way into a real talk.', taglineZh: '轻轻打开一场真正的对话。',
    descEn: 'Thoughtful questions about friendship, love, and everyday life. Draw a card, take your time, and listen well.',
    descZh: '关于友情、爱和日常生活的温柔问题。抽一张卡，不着急，好好听对方说。',
    howEn: ['Draw a card.', 'Take turns answering honestly.', 'Ask one follow-up question each time.'],
    howZh: ['抽一张卡片。', '轮流真诚回答。', '每次多问一个追问。'],
    category: 'conversation', modes: ['solo', 'local'], localKind: 'conversation_starters', featured: true,
    playersMin: 2, playersMax: 6, minutes: 10, emoji: '💬', accent: 'mint',
  },
  {
    key: 'personality_quiz', titleEn: 'Personality Quiz', titleZh: '性格小测试',
    taglineEn: 'Which kind of sky are you?', taglineZh: '你是哪一种天空？',
    descEn: 'Eight small choices reveal your inner weather: Wind, Tide, Ember, or Moon. A playful reflection, not a diagnosis.',
    descZh: '八个小选择，看见你心里的天气：风、潮汐、余烬，还是月亮。这是轻松的自我观察，不是严肃诊断。',
    howEn: ['Answer all eight questions.', 'Go with your first feeling.', 'See which element fits you best.'],
    howZh: ['回答全部八道题。', '跟着第一感觉走。', '看看哪种元素最像你。'],
    category: 'conversation', modes: ['solo'], localKind: 'personality_quiz',
    playersMin: 1, playersMax: 1, minutes: 3, emoji: '🌙', accent: 'sky',
  },
  {
    key: 'word_chain', titleEn: 'Word Chain', titleZh: '词语接龙',
    taglineEn: 'Keep the chain alive.', taglineZh: '别让词语的链子断掉。',
    descEn: 'Each new word must start with the last letter of the word before. Play solo or pass the phone for a friendly challenge.',
    descZh: '每个新单词都要以倒数第一个字母开头。可以自己玩，也可以轮流传递，来一场友好的挑战。',
    howEn: ['Read the last letter.', 'Type a new word that starts with it.', 'Do not repeat a word you already used.'],
    howZh: ['看最后一个字母。', '输入一个以它开头的新单词。', '不能重复使用已经说过的词。'],
    category: 'word', modes: ['solo', 'local'], localKind: 'word_chain',
    playersMin: 1, playersMax: 4, minutes: 4, emoji: '🔗', accent: 'lavender',
  },
  {
    key: 'word_association', titleEn: 'Word Association', titleZh: '词语联想',
    taglineEn: 'Say the first word that comes to mind.', taglineZh: '说出脑海里第一个词。',
    descEn: 'A starting word appears. Type whatever it reminds you of, then let that word lead to the next.',
    descZh: '出现一个起始词。输入它让你想到的词，再让这个词带出下一个。',
    howEn: ['Look at the word.', 'Type the first thing it reminds you of.', 'Let your own word become the next prompt.'],
    howZh: ['看出现的词。', '输入第一个联想到的词。', '你的词会成为下一个提示。'],
    category: 'word', modes: ['solo', 'local'], localKind: 'word_association',
    playersMin: 1, playersMax: 4, minutes: 3, emoji: '🧠', accent: 'peach',
  },
  {
    key: 'hangman', titleEn: 'Hangman', titleZh: '猜单词',
    taglineEn: 'Letters in, guesses up.', taglineZh: '一个字母一个字母，把词找出来。',
    descEn: 'Guess the hidden word one letter at a time. You have six chances before the drawing is complete.',
    descZh: '每次猜一个字母，找出被藏起来的单词。在图案画完前，你有六次猜错的机会。',
    howEn: ['Tap letters to guess.', 'Correct letters appear in the word.', 'Find the word within six misses.'],
    howZh: ['点击字母来猜。', '猜对的字母会出现在单词里。', '在六次猜错内找出单词。'],
    category: 'word', modes: ['solo'], localKind: 'hangman',
    playersMin: 1, playersMax: 1, minutes: 4, emoji: '🔤', accent: 'mint',
  },
  {
    key: 'guess_word', titleEn: 'Guess the Word', titleZh: '看线索猜词',
    taglineEn: 'Three clues. Three tries.', taglineZh: '三条线索，三次机会。',
    descEn: 'A short clue describes a hidden word. Read carefully, type your guess, and see how many tries you need.',
    descZh: '一条简短的线索描述着一个隐藏的词。仔细读，输入你的猜测，看看需要几次。',
    howEn: ['Read the clue.', 'Type the word you think it describes.', 'You have three tries before the answer is shown.'],
    howZh: ['读线索。', '输入你认为它描述的单词。', '你有三次机会，之后会公布答案。'],
    category: 'word', modes: ['solo'], localKind: 'guess_word',
    playersMin: 1, playersMax: 1, minutes: 3, emoji: '💡', accent: 'sky',
  },
  {
    key: 'riddles', titleEn: 'Riddles', titleZh: '谜语时间',
    taglineEn: 'Think sideways.', taglineZh: '换个角度想一想。',
    descEn: 'A collection of original and classic riddles in English and Chinese. Read, think, then reveal the answer.',
    descZh: '中英文的原创与经典谜语合集。读一读，想一想，再揭晓答案。',
    howEn: ['Read the riddle aloud.', 'Take a guess before revealing.', 'Tap next for a fresh riddle.'],
    howZh: ['把谜语读出来。', '先猜一猜，再看答案。', '点击下一题，继续挑战。'],
    category: 'word', modes: ['solo'], localKind: 'riddles', featured: true,
    playersMin: 1, playersMax: 4, minutes: 5, emoji: '🧩', accent: 'lavender',
  },
  {
    key: 'categories', titleEn: 'Categories', titleZh: '字母分类',
    taglineEn: 'One letter. One list. Start the clock.', taglineZh: '一个字母，一张清单，开始计时。',
    descEn: 'Get a letter and a category. Type as many items as you can that fit both before the timer runs out.',
    descZh: '抽一个字母和一个类别。在倒计时结束前，尽可能输入符合两个条件的词。',
    howEn: ['Read the letter and category.', 'Type items that start with the letter and fit.', 'Press Enter after each item.'],
    howZh: ['看字母和类别。', '输入以该字母开头、属于该类别的词。', '每输入一个就按回车。'],
    category: 'word', modes: ['solo'], localKind: 'categories',
    playersMin: 1, playersMax: 4, minutes: 2, emoji: '⏱️', accent: 'peach',
  },
  {
    key: 'tic_tac_toe', titleEn: 'Tic-Tac-Toe', titleZh: '井字棋',
    taglineEn: 'Three in a row, across the distance.', taglineZh: '隔着距离，连成三个。',
    descEn: 'A live, turn-based room for two. Create a private room, share the code, and the server keeps every move fair.',
    descZh: '双人实时回合房间。创建私密房间、分享房间码，每一步都由服务器公正判定。',
    howEn: ['Create a room and share the code.', 'Players mark X or O on a 3×3 grid.', 'First to line up three wins.'],
    howZh: ['创建房间并分享房间码。', '双方在 3×3 棋盘上轮流落子。', '先连成三个的一方获胜。'],
    category: 'multiplayer', modes: ['online'], online: true, onlineMax: 2, featured: true,
    playersMin: 2, playersMax: 2, minutes: 3, emoji: '❌', accent: 'lavender',
  },
  {
    key: 'connect_four', titleEn: 'Connect Four', titleZh: '四子连珠',
    taglineEn: 'Drop, stack, connect.', taglineZh: '落子、堆叠、连成四个。',
    descEn: 'Drop pieces into a 6×7 board and try to connect four in a row. Every drop is checked by the server.',
    descZh: '在 6×7 的棋盘上轮流落子，先连成四个的一方获胜。每一步落子都由服务器验证。',
    howEn: ['Choose a column on your turn.', 'Your piece drops to the lowest open spot.', 'First to connect four wins.'],
    howZh: ['轮到你时选择一列。', '棋子会落到该列最下面的空位。', '先连成四个的一方获胜。'],
    category: 'multiplayer', modes: ['online'], online: true, onlineMax: 2,
    playersMin: 2, playersMax: 2, minutes: 6, emoji: '🔴', accent: 'peach',
  },
  {
    key: 'rock_paper_scissors', titleEn: 'Rock Paper Scissors', titleZh: '石头剪刀布',
    taglineEn: 'Best of three, no ties needed.', taglineZh: '三局两胜，平局再来。',
    descEn: 'Pick rock, paper, or scissors in secret. When both players have chosen, the server reveals the round.',
    descZh: '偷偷选择石头、剪刀或布。双方都选好后，服务器揭晓这一轮的结果。',
    howEn: ['Choose rock, paper, or scissors.', 'Wait for your friend to choose.', 'First to two round wins takes the match.'],
    howZh: ['选择石头、剪刀或布。', '等待对方也做出选择。', '先赢两轮的一方获胜。'],
    category: 'multiplayer', modes: ['online'], online: true, onlineMax: 2,
    playersMin: 2, playersMax: 2, minutes: 3, emoji: '✊', accent: 'mint',
  },
  {
    key: 'trivia_battle', titleEn: 'Trivia Battle', titleZh: '知识抢答',
    taglineEn: 'Five questions. One friendly champion.', taglineZh: '五道题，一位友善的冠军。',
    descEn: 'Play a solo practice round or challenge a friend in a live room. Questions cover science, geography, space, math, and culture.',
    descZh: '可以单人练习，也可以在实时房间里挑战朋友。题目涵盖科学、地理、太空、数学与文化。',
    howEn: ['Answer each multiple-choice question.', 'In a room, players answer in turn.', 'Most correct answers wins the match.'],
    howZh: ['回答每道选择题。', '在房间里，玩家轮流作答。', '答对最多的人获胜。'],
    category: 'multiplayer', modes: ['solo', 'online'], localKind: 'trivia_solo', online: true, onlineMax: 2, featured: true,
    playersMin: 1, playersMax: 2, minutes: 5, emoji: '🏆', accent: 'sky',
  },
  {
    key: 'memory_match', titleEn: 'Memory Match', titleZh: '记忆翻牌',
    taglineEn: 'Find every pair.', taglineZh: '把每一对都找出来。',
    descEn: 'Turn over two cards at a time and remember where the symbols hide. Fewer moves means a sharper memory.',
    descZh: '每次翻开两张牌，记住图案藏在哪里。步数越少，说明记忆力越好。',
    howEn: ['Flip two cards.', 'If they match, they stay open.', 'Find all pairs in as few moves as possible.'],
    howZh: ['翻开两张牌。', '如果相同，它们会保持翻开。', '用尽量少的步数找齐所有配对。'],
    category: 'multiplayer', modes: ['solo', 'local'], localKind: 'memory_match',
    playersMin: 1, playersMax: 2, minutes: 3, emoji: '🃏', accent: 'lavender',
  },
  {
    key: 'draw_guess', titleEn: 'Drawing & Guessing', titleZh: '你画我猜',
    taglineEn: 'Pass the phone. Keep a straight face.', taglineZh: '传递手机，忍住别笑。',
    descEn: 'One person sees a secret word and draws it. The others guess what it is. Everything happens on one device — no account needed for the guessers.',
    descZh: '一个人看到秘密词语并把它画出来，其他人来猜。全程只用一台设备——猜的人不需要账号。',
    howEn: ['The drawer peeks at the word.', 'Draw with a finger.', 'Hand over the phone and let friends guess.'],
    howZh: ['画画的人偷看一眼词语。', '用手指在画板上画。', '把手机递过去，让朋友来猜。'],
    category: 'multiplayer', modes: ['local'], localKind: 'draw_guess',
    playersMin: 2, playersMax: 8, minutes: 6, emoji: '🎨', accent: 'peach',
  },
  {
    key: 'guess_number', titleEn: 'Guess the Number', titleZh: '猜数字',
    taglineEn: 'Hotter, colder — across the wire.', taglineZh: '高了、低了，轮流猜。',
    descEn: 'The server hides a number between 1 and 100. Players take turns guessing; the server says higher or lower.',
    descZh: '服务器在 1 到 100 之间藏了一个数字。玩家轮流猜，服务器提示更高还是更低。',
    howEn: ['Create or join a room.', 'Guess a number in turn.', 'The server tells you higher or lower — or that you found it.'],
    howZh: ['创建或加入房间。', '轮流猜一个数字。', '服务器会提示更高、更低，或者你猜中了。'],
    category: 'multiplayer', modes: ['online'], online: true, onlineMax: 2,
    playersMin: 2, playersMax: 2, minutes: 4, emoji: '🔢', accent: 'mint',
  },
  {
    key: 'story', titleEn: 'Collaborative Storytelling', titleZh: '一起讲故事',
    taglineEn: 'One sentence each. A whole world together.', taglineZh: '你一句，我一句，一起造一个世界。',
    descEn: 'Build a story one line at a time with a friend. The server keeps the order, so the tale stays whole even if someone reconnects.',
    descZh: '和朋友一人一句地写一个故事。服务器会记住顺序，即使有人重新连接，故事也能继续。',
    howEn: ['Create a room and invite a friend.', 'Take turns adding one sentence.', 'Ten lines later, read your story together.'],
    howZh: ['创建房间并邀请朋友。', '轮流加上一句话。', '十句话之后，一起读你们的故事。'],
    category: 'multiplayer', modes: ['online'], online: true, onlineMax: 4, featured: true,
    playersMin: 2, playersMax: 4, minutes: 6, emoji: '📖', accent: 'lavender',
  },
];

export const CATALOG: Record<string, GameDef> = Object.fromEntries(GAMES.map((g) => [g.key, g]));

export const CATEGORY_META: Record<GameCategory, { en: string; zh: string }> = {
  conversation: { en: 'Just us, talking', zh: '只是我们，聊聊天' },
  word: { en: 'Words & riddles', zh: '文字与谜语' },
  multiplayer: { en: 'Live rooms', zh: '实时房间' },
};

export function gameTitle(g: GameDef, lang: string): string {
  return lang.startsWith('zh') ? g.titleZh : g.titleEn;
}
export function gameTagline(g: GameDef, lang: string): string {
  return lang.startsWith('zh') ? g.taglineZh : g.taglineEn;
}
export function gameDesc(g: GameDef, lang: string): string {
  return lang.startsWith('zh') ? g.descZh : g.descEn;
}
export function gameHow(g: GameDef, lang: string): string[] {
  return lang.startsWith('zh') ? g.howZh : g.howEn;
}
