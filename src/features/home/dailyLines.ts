export interface DailyLine {
  en: string;
  zhCN: string;
  zhTW: string;
}

/** Local, offline daily lines. Same calendar date picks the same line for both people. */
export const DAILY_LINES: DailyLine[] = [
  { en: 'The best part of today is sharing it with you.', zhCN: '今天最好的事，是和你一起分享。', zhTW: '今天最好的事，是和你一起分享。' },
  { en: 'A quiet day with you is still a good day.', zhCN: '和你一起的平淡一天，也是好日子。', zhTW: '和你一起的平淡一天，也是好日子。' },
  { en: 'You make ordinary afternoons feel like home.', zhCN: '你让平凡的午后，有了家的感觉。', zhTW: '你讓平凡的午後，有了家的感覺。' },
  { en: 'I hope today is gentle with you.', zhCN: '愿今天温柔地待你。', zhTW: '願今天溫柔地待你。' },
  { en: 'Somewhere between hello and now, you became my favorite habit.', zhCN: '从你说你好到现在，你成了我最喜欢的习惯。', zhTW: '從你說你好到現在，你成了我最喜歡的習慣。' },
  { en: 'Thinking of you is the easiest part of my day.', zhCN: '想你，是一天里最轻松的事。', zhTW: '想你，是一天裡最輕鬆的事。' },
  { en: 'No big plans today. Just us, and that is enough.', zhCN: '今天没有什么大计划，有我们就够了。', zhTW: '今天沒有什麼大計畫，有我們就夠了。' },
  { en: 'You are my favorite place to come back to.', zhCN: '你是我最想回去的地方。', zhTW: '你是我最想回去的地方。' },
  { en: 'Even the slow days move forward when we are together.', zhCN: '只要在一起，慢一点的日子也在向前走。', zhTW: '只要在一起，慢一點的日子也在向前走。' },
  { en: 'I like who I am when I am with you.', zhCN: '我喜欢和你在一起时的自己。', zhTW: '我喜歡和你在一起時的自己。' },
  { en: 'A little wind, a little light, and you on my mind.', zhCN: '一点风，一点光，还有心里想着的你。', zhTW: '一點風，一點光，還有心裡想著的你。' },
  { en: 'Today, take your time. I am here.', zhCN: '今天慢慢来，我在。', zhTW: '今天慢慢來，我在。' },
  { en: 'You turn small moments into memories.', zhCN: '你把小小的瞬间，变成了回忆。', zhTW: '你把小小的瞬間，變成了回憶。' },
  { en: 'I hope something small makes you smile today.', zhCN: '愿今天有一件小事让你笑一笑。', zhTW: '願今天有一件小事讓你笑一笑。' },
  { en: 'Home is not a place. It is being with you.', zhCN: '家不是某个地方，是和你在一起。', zhTW: '家不是某個地方，是和你在一起。' },
  { en: 'You are the calm after a long day.', zhCN: '忙碌一天之后，你是我的安心。', zhTW: '忙碌一天之後，你是我的安心。' },
  { en: 'I would choose you again, on any ordinary Tuesday.', zhCN: '就算只是一个普通的星期二，我还是会再选你一次。', zhTW: '就算只是一個普通的星期二，我還是會再選你一次。' },
  { en: 'Thank you for being gentle with my heart.', zhCN: '谢谢你温柔地对待我的心。', zhTW: '謝謝你溫柔地對待我的心。' },
  { en: 'Let us collect quiet mornings and slow evenings.', zhCN: '我们一起收集安静的清晨和慢慢的傍晚。', zhTW: '我們一起收集安靜的清晨和慢慢的傍晚。' },
  { en: 'Wherever the wind goes, I am glad it brought me to you.', zhCN: '风把我带到你身边，我很高兴。', zhTW: '風把我帶到你身邊，我很高興。' },
  { en: 'You make me look forward to tomorrow.', zhCN: '你让我开始期待明天。', zhTW: '你讓我開始期待明天。' },
  { en: 'One day closer to the next time I see you.', zhCN: '又靠近了下次见你的一天。', zhTW: '又靠近了下次見你的一天。' },
  { en: 'I do not need a special day to think of you.', zhCN: '想你，不需要特别的日子。', zhTW: '想你，不需要特別的日子。' },
  { en: 'Your name is the softest part of my day.', zhCN: '你的名字，是我一天里最柔软的部分。', zhTW: '你的名字，是我一天裡最柔軟的部分。' },
  { en: 'Life feels lighter with you in it.', zhCN: '有你在，生活都轻了一些。', zhTW: '有你在，生活都輕了一些。' },
  { en: 'I am grateful for every ordinary hug.', zhCN: '每一个普通的拥抱，我都很感激。', zhTW: '每一個普通的擁抱，我都很感激。' },
  { en: 'You are my favorite hello and my hardest goodbye.', zhCN: '你是我最喜欢的你好，也是我最不舍的再见。', zhTW: '你是我最喜歡的你好，也是我最不捨的再見。' },
  { en: 'Let us be patient with today, and kind to each other.', zhCN: '对今天耐心一点，对彼此温柔一点。', zhTW: '對今天耐心一點，對彼此溫柔一點。' },
  { en: 'Some sun, some tea, some time with you.', zhCN: '一点阳光，一杯茶，一段和你在一起的时间。', zhTW: '一點陽光，一杯茶，一段和你在一起的時間。' },
  { en: 'You make my world feel a little softer.', zhCN: '你让我的世界柔软了一点。', zhTW: '你讓我的世界柔軟了一點。' },
  { en: 'I hope you know how loved you are.', zhCN: '希望你一直知道，你被好好地爱着。', zhTW: '希望你一直知道，你被好好地愛著。' },
  { en: 'A thousand little things remind me of you.', zhCN: '很多很多小事，都会让我想起你。', zhTW: '很多很多小事，都會讓我想起你。' },
  { en: 'Thank you for staying, for listening, for being you.', zhCN: '谢谢你留下，听我说话，做你自己。', zhTW: '謝謝你留下，聽我說話，做你自己。' },
  { en: 'The day is better because you are in it.', zhCN: '因为今天有你，日子变得更好。', zhTW: '因為今天有你，日子變得更好。' },
  { en: 'Let us grow slowly, side by side.', zhCN: '我们慢慢长大，也慢慢并肩。', zhTW: '我們慢慢長大，也慢慢並肩。' },
  { en: 'Wherever we are, my heart is close to yours.', zhCN: '无论在哪里，我的心都离你很近。', zhTW: '無論在哪裡，我的心都離你很近。' },
];

function localDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dayNumber(dateKey: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return 0;
  return Math.floor(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86400000);
}

/** Deterministic daily index from the local calendar date. */
export function dailyLineIndex(date: Date = new Date()): number {
  const n = dayNumber(localDateKey(date));
  return ((n % DAILY_LINES.length) + DAILY_LINES.length) % DAILY_LINES.length;
}

export function dailyLineFor(date: Date | string = new Date(), lang = 'en'): string {
  const dateKey = typeof date === 'string' ? date : localDateKey(date);
  const line = DAILY_LINES[((dayNumber(dateKey) % DAILY_LINES.length) + DAILY_LINES.length) % DAILY_LINES.length];
  const code = lang.toLowerCase();
  if (code === 'zh-tw' || code === 'zh-hk' || code.startsWith('zh-hant')) return line.zhTW;
  if (code.startsWith('zh')) return line.zhCN;
  return line.en;
}
