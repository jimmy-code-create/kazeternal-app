import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('src/content');
fs.mkdirSync(outDir, { recursive: true });
const write = (name, data) => fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(data, null, 1));

const pad = (n) => String(n).padStart(3, '0');
let seed = 20270101;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const sample = (arr, n) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy.slice(0, n);
};

/* ================= Would You Rather — 300 ================= */
const wyrOptions = [
  ['always feel a gentle breeze on your face', '脸上一直有温柔的微风'],
  ['always know when someone is thinking of you', '总能知道有人在想你'],
  ['wake up to the sound of rain', '在雨声里醒来'],
  ['watch a sunset from somewhere new every week', '每周在一个新地方看日落'],
  ['have a song that always feels like home', '有一首永远像家一样的歌'],
  ['never lose the smell of your favorite season', '永远记得最喜欢季节的气味'],
  ['be able to send a hug through your phone', '能隔着手机送出一个拥抱'],
  ['hear the ocean whenever you miss someone', '想念一个人时就能听见海'],
  ['have a window seat on every long journey', '每段长途都有靠窗的位置'],
  ['keep every handwritten note you receive', '保留收到的每一张手写便条'],
  ['always find the perfect words at the right moment', '在恰当的时刻总能说出恰当的话'],
  ['share a quiet breakfast with someone you love', '和爱的人吃一顿安静的早餐'],
  ['have a garden that blooms all year', '拥有一座四季开花的院子'],
  ['see the first snow with your favorite people', '和最喜欢的人一起看初雪'],
  ['remember every dream you have ever had', '记得自己做过的每一个梦'],
  ['always wake up five minutes before your alarm', '总能在闹钟响前五分钟醒来'],
  ['have a tiny cafe that only you and your friends know', '有一家只属于你和朋友的小咖啡馆'],
  ['be able to talk to animals for one day', '有一天能听懂动物说话'],
  ['carry a little sunlight in your pocket', '口袋里装着一小束阳光'],
  ['always find a parking space right outside', '总能在门口找到停车位'],
  ['have every meal cooked by someone who loves you', '每一餐都由爱你的人来做'],
  ['be able to revisit one perfect afternoon', '能重温一个完美的下午'],
  ['have a library that never runs out of books', '拥有一座永远读不完的图书馆'],
  ['hear your favorite song for the first time again', '再听一次最喜欢的歌，像第一次那样'],
  ['always have fresh flowers on the table', '桌上永远有新鲜的花'],
  ['spend a whole day with no notifications', '一整天没有通知打扰'],
  ['be able to slow down time when you are happy', '开心的时候可以让时间慢下来'],
  ['always remember the exact sound of a loved one’s laugh', '永远记得爱的人的笑声'],
  ['live within walking distance of your best friend', '和最好的朋友住在步行可达的地方'],
  ['have a blanket that is always warm', '有一条永远温暖的毯子'],
  ['take a train through the mountains at sunrise', '在日出时坐火车穿过群山'],
  ['be the person who always remembers birthdays', '成为那个总能记住别人生日的人'],
  ['have a secret handshake with everyone you love', '和每个爱的人都有专属握手'],
  ['make a wish that always comes true, once a year', '每年有一个一定能实现的愿望'],
  ['fall asleep under a clear sky full of stars', '在满天繁星下入睡'],
  ['always have the right snack in your bag', '包里总有刚刚好的零食'],
  ['be able to paint the sky any color you want', '能把天空涂成任何你想要的颜色'],
  ['have a friend who always answers on the first ring', '有一个总在第一声就接电话的朋友'],
  ['read a letter that arrives ten years from now', '读一封十年后寄来的信'],
  ['live in a house with a big kitchen table', '住在一间有大餐桌的房子里'],
  ['celebrate small wins every single day', '每天都为小小的胜利庆祝'],
  ['have a map that shows where your friends are', '有一张能看见朋友在哪里的人地图'],
  ['go stargazing with no plans for tomorrow', '去看星星，明天没有任何安排'],
  ['be able to taste a memory from childhood', '能尝到童年某段记忆的味道'],
  ['always find a penny heads up', '总能捡到正面朝上的硬币'],
  ['have a porch built for two rocking chairs', '有一个放着两把摇椅的门廊'],
  ['know what a pet is thinking just by looking at it', '看一眼就知道宠物在想什么'],
  ['spend a rainy day doing crafts with friends', '和朋友们在下雨天做手工'],
  ['have a mirror that shows your kindest self', '有一面能照出你最温柔样子的镜子'],
  ['be able to fix anything with a little tape', '用一点胶带就能修好所有东西'],
  ['get a postcard from every place you have never visited', '收到每一处没去过的地方寄来的明信片'],
  ['have a favorite mug that never breaks', '有一个永远摔不碎的喜欢的杯子'],
  ['be able to share a dream with someone', '能把一个梦分享给另一个人'],
  ['wake up to fresh bread every Saturday', '每周六被新鲜面包的香味叫醒'],
  ['always have a book you cannot put down', '总有一本让你放不下的书'],
  ['be able to pause a perfect hug for ten more seconds', '能让一个完美的拥抱再延长十秒'],
  ['have a little boat to row on a quiet lake', '有一条可以在安静湖面上划的小船'],
  ['always find the shortest line at the supermarket', '在超市总能排到最短的队'],
  ['keep a jar of every place you have traveled', '用一个玻璃罐收藏去过的每个地方'],
  ['have a friend who saves you the last bite', '有一个会把最后一口留给你的朋友'],
  ['hear a childhood lullaby whenever you need calm', '需要安静时就能听见童年的摇篮曲'],
];
const wyr = [];
for (let i = 0; i < 300; i += 1) {
  const a = i % wyrOptions.length;
  let b = (i * 11 + 17 + Math.floor(i / wyrOptions.length) * 7) % wyrOptions.length;
  if (b === a) b = (b + 1) % wyrOptions.length;
  wyr.push({
    id: `wyr-${pad(i + 1)}`,
    enA: `Would you rather ${wyrOptions[a][0]}`, enB: `or ${wyrOptions[b][0]}?`,
    zhA: `你宁愿${wyrOptions[a][1]}`, zhB: `，还是${wyrOptions[b][1]}？`,
  });
}
write('wouldYouRather', wyr);

/* ================= This or That ================= */
const totPairs = [
  ['Sunrise', '日落', 'Sunrise', 'Sunset'], ['Coffee', '咖啡', 'Tea', '茶'], ['Mountains', '山', 'Ocean', '海'],
  ['Books', '纸质书', 'Movies', '电影'], ['Texting', '发消息', 'Calling', '打电话'], ['City lights', '城市灯火', 'Starry sky', '满天繁星'],
  ['Sweet', '甜', 'Savory', '咸'], ['Cats', '猫', 'Dogs', '狗'], ['Window seat', '靠窗座位', 'Aisle seat', '靠过道座位'],
  ['Summer rain', '夏雨', 'Winter snow', '冬雪'], ['Early bird', '早起', 'Night owl', '晚睡'], ['Pancakes', '松饼', 'Noodles', '面条'],
  ['Long walk', '长时间散步', 'Long talk', '长时间聊天'], ['Beach day', '海边的一天', 'Forest day', '森林的一天'],
  ['Handwritten letters', '手写信', 'Voice notes', '语音'], ['Sunny morning', '晴朗的早晨', 'Cozy rainy evening', '惬意的雨夜'],
  ['Piano', '钢琴', 'Guitar', '吉他'], ['Museum', '博物馆', 'Amusement park', '游乐园'],
  ['Camping under the stars', '星空下露营', 'Hotel with room service', '有客房服务的酒店'],
  ['Spicy food', '辣的食物', 'Mild food', '清淡的食物'], ['Spring blossoms', '春日的花', 'Autumn leaves', '秋天的落叶'],
  ['A quiet dinner at home', '在家安静吃晚餐', 'A lively dinner out', '出去热闹吃晚餐'], ['Map', '纸质地图', 'No map, just wander', '不用地图，随便走走'],
  ['Comedy', '喜剧', 'Mystery', '悬疑'], ['Sunrise run', '晨跑', 'Moonlight stroll', '月下散步'],
  ['Ice cream', '冰淇淋', 'Warm cake', '热蛋糕'], ['Pen and paper', '纸笔', 'Notes app', '备忘录'],
  ['A lake', '湖泊', 'A river', '河流'], ['Big group hangout', '一大群朋友聚会', 'One-on-one hangout', '两个人单独见面'],
  ['Pineapple on pizza', '披萨上的菠萝', 'No pineapple ever', '绝对不要菠萝'], ['Photographs', '照片', 'Videos', '视频'],
  ['Tea house', '茶馆', 'Coffee shop', '咖啡馆'], ['Singing', '唱歌', 'Dancing', '跳舞'],
  ['First row', '第一排', 'Back row', '最后一排'], ['Breakfast for dinner', '早餐当晚餐', 'Dinner for breakfast', '晚餐当早餐'],
  ['Mint', '薄荷', 'Lavender', '薰衣草'], ['Paper book', '纸质书', 'E-book', '电子书'],
  ['Train journey', '火车旅行', 'Road trip', '自驾旅行'], ['Snow day inside', '下雪天待在家里', 'Snow day outside', '下雪天出去玩'],
  ['Cook together', '一起做饭', 'Order in together', '一起点外卖'], ['Museum at opening time', '开馆时去博物馆', 'Museum at closing time', '闭馆前去博物馆'],
  ['Slow morning', '慢悠悠的早晨', 'Productive morning', '高效的早晨'], ['Doodling', '涂鸦', 'Coloring', '填色'],
  ['A picnic', '野餐', 'A barbecue', '烧烤'], ['Bubble bath', '泡泡浴', 'Long shower', '淋浴很久'],
  ['Board game night', '桌游之夜', 'Movie marathon', '电影马拉松'], ['Fresh air', '新鲜空气', 'Fresh sheets', '刚换的床单'],
  ['The beginning of a book', '一本书的开头', 'The ending of a book', '一本书的结尾'], ['Playing an instrument', '演奏乐器', 'Listening to music', '听音乐'],
  ['Honey', '蜂蜜', 'Maple syrup', '枫糖浆'], ['Rain boots', '雨靴', 'Barefoot in the rain', '光脚淋雨'],
  ['A cozy cabin', '温馨小木屋', 'A glass house', '玻璃房子'], ['Postcards', '明信片', 'Souvenirs', '纪念品'],
  ['Reading in bed', '窝在床上看书', 'Reading in a park', '在公园看书'], ['Fireplace', '壁炉', 'Bonfire', '篝火'],
  ['Window shopping', '只逛不买', 'One perfect purchase', '买一件最合适的'], ['Long lunch', '长长的午餐', 'Late-night snack', '深夜小零食'],
  ['Painting', '画画', 'Pottery', '陶艺'], ['A surprise trip', '惊喜旅行', 'A carefully planned trip', '精心计划的旅行'],
  ['Lemonade', '柠檬水', 'Iced cocoa', '冰可可'], ['Morning journal', '晨间日记', 'Night journal', '睡前日记'],
  ['Cloud watching', '看云', 'People watching', '看人来人往'], ['Staying in', '宅在家', 'Going out', '出门去'],
];
write('thisOrThat', totPairs.map((p, i) => ({ id: `tot-${pad(i + 1)}`, enA: p[0], enB: p[3], zhA: p[1], zhB: p[2] })));

/* ================= Template helpers ================= */
function buildTemplates(prefix, templatePairs, subjectPairs) {
  const items = [];
  templatePairs.forEach(([ten, tzh], ti) => {
    subjectPairs.forEach(([sen, szh], si) => {
      items.push({
        id: `${prefix}-${pad(items.length + 1)}`,
        en: ten.replaceAll('{s}', sen),
        zh: tzh.replaceAll('{s}', szh),
      });
      if (ti < 0 || si < 0) return;
    });
  });
  return items;
}

/* Truth — 200 */
const peopleSubjects = [
  ['your closest friend', '你最好的朋友'], ['your mother or father', '你的妈妈或爸爸'], ['a childhood friend', '一位儿时的朋友'],
  ['a teacher who changed something in you', '一位改变过你的老师'], ['a sibling or cousin', '你的兄弟姐妹或表亲'], ['a grandparent', '你的爷爷奶奶或外公外婆'],
  ['your future self', '未来的自己'], ['a stranger who once helped you', '一位曾帮过你的陌生人'], ['a pet who loves you', '爱着你的宠物'], ['a friend you have not seen in years', '多年未见的朋友'],
];
const truthPeopleTemplates = [
  ['What do you appreciate most about {s}?', '你最感激{s}的哪一点？'],
  ['What is one thing you wish you could say to {s}?', '有什么话是你最想对{s}说的？'],
  ['What is a small habit of {s} that makes you smile?', '{s}有什么小习惯会让你微笑？'],
  ['What have you learned about yourself because of {s}?', '因为{s}，你更了解了自己什么？'],
  ['When did {s} make you feel brave?', '什么时候，{s}让你感到勇敢？'],
  ['What is a memory with {s} you never want to forget?', '和{s}有关的什么回忆，是你永远不想忘记的？'],
  ['What is something you find easy to forgive in {s}?', '{s}的什么缺点，你很容易原谅？'],
  ['How has {s} changed the way you see love?', '{s}怎样改变了你对爱的看法？'],
  ['If you could spend one ordinary day with {s}, what would you do?', '如果能和{s}度过平凡的一天，你会做什么？'],
  ['What do you hope {s} knows without you having to say it?', '你希望{s}不用你说也能明白什么？'],
];
const lifeSubjects = [
  ['a childhood summer', '童年的某个夏天'], ['your hometown', '你的家乡'], ['a song you love', '一首你喜欢的歌'], ['your first day somewhere new', '到新地方的第一天'],
  ['a quiet morning', '一个安静的早晨'], ['a long train ride', '一次长长的火车旅行'], ['a favorite meal', '一顿最喜欢的饭'], ['a place you feel safe', '一个让你有安全感的地方'],
  ['a book that stayed with you', '一本留在你心里的书'], ['a year that changed you', '改变你的一年'],
];
const truthLifeTemplates = [
  ['What is a small detail about {s} that you still remember?', '关于{s}，有什么小细节你到现在还记得？'],
  ['What do you miss most about {s}?', '关于{s}，你最怀念什么？'],
  ['What did {s} teach you without trying to?', '{s}不经意间教会了你什么？'],
  ['If {s} could talk, what would it say to you?', '如果{s}会说话，它会对你说什么？'],
  ['What feeling does {s} bring back?', '{s}会让你重新想起什么感觉？'],
  ['What would you relive from {s} if you could?', '如果能重来一次，你想重新经历{s}里的哪一刻？'],
  ['What is one thing you would change about {s}?', '关于{s}，你最想改变什么？'],
  ['What does {s} remind you of that you had forgotten?', '{s}让你想起了什么早已忘记的事？'],
  ['How would you describe {s} to someone who has never known it?', '你会怎样向一个从没经历过的人描述{s}？'],
  ['What are you most grateful for when you think of {s}?', '想起{s}时，你最感恩的是什么？'],
];
write('truth', [...buildTemplates('truth-p', truthPeopleTemplates, peopleSubjects), ...buildTemplates('truth-l', truthLifeTemplates, lifeSubjects)]);

/* Dare — 150 */
const dareThemes = [
  ['your morning routine', '你的早晨日常'], ['the last song you heard', '你最后听到的一首歌'], ['a rainy afternoon', '一个下雨的午后'], ['your favorite meal', '你最喜欢的一顿饭'],
  ['a pet doing something silly', '一只宠物在做傻事'], ['the view from your window', '你窗外的风景'], ['a movie you love', '一部你喜欢的电影'], ['your dream vacation', '你梦想中的假期'],
  ['a childhood toy', '一件童年的玩具'], ['the perfect cup of tea', '一杯完美的茶'],
];
const dareTemplates = [
  ['Send the group a voice note describing {s} like a nature documentary.', '在群里发一条语音，用自然纪录片的口吻描述{s}。'],
  ['Write a four-line poem about {s} and share it.', '写一首关于{s}的四行小诗并分享出来。'],
  ['Give a 20-second speech accepting an award for {s}.', '用 20 秒发表获奖感言，感谢{s}。'],
  ['Draw {s} with your eyes closed and show the group.', '闭上眼睛画出{s}，然后给群里看。'],
  ['Describe {s} using only three words.', '只用三个词描述{s}。'],
  ['Sing the first line of a song that reminds you of {s}.', '唱出让你想起{s}的那首歌的第一句。'],
  ['Act out {s} without using any words.', '不用任何语言，表演出{s}。'],
  ['Make up a two-line advertisement for {s}.', '为{s}编一则两行的广告。'],
  ['Tell the group one surprisingly specific fact about {s}.', '告诉群里一个关于{s}、出人意料又很具体的事实。'],
  ['Give {s} a new, dramatic title like a movie.', '像电影一样，为{s}起一个戏剧化的新名字。'],
  ['Do your best impression of someone experiencing {s} for the first time.', '模仿一个人第一次经历{s}时的样子。'],
  ['Share a compliment about {s} in the voice of a news anchor.', '用新闻主播的语气夸一夸{s}。'],
  ['Create a short hand gesture for {s} and teach it to everyone.', '为{s}设计一个手势，并教给大家。'],
  ['Describe {s} as if you are a very sleepy tour guide.', '假装自己是一位很困的导游，介绍{s}。'],
  ['Send a text to a friend that says only: “Thinking of {s}.”', '给朋友发一条消息，只说：“想起{s}了。”'],
];
write('dare', buildTemplates('dare', dareTemplates, dareThemes));

/* Friendship — 150 */
const friendSubjects = peopleSubjects.map(([en, zh]) => [en.replace('your mother or father', 'your family').replace('a pet who loves you', 'a friend who always listens'), zh.replace('你的妈妈或爸爸', '你的家人').replace('爱着你的宠物', '一个总会听你说话的朋友')]);
const friendshipTemplates = [
  ['What is a small thing {s} does that makes your day better?', '{s}做的什么小事，会让你的这一天变好？'],
  ['What is a tradition you would start with {s}?', '你想和{s}一起开始什么小传统？'],
  ['What is a place you would love to visit with {s}?', '你想和{s}一起去哪里？'],
  ['What song would be on the soundtrack of your friendship with {s}?', '你和{s}的友谊，会配哪一首歌？'],
  ['What is a silly inside joke you would invent with {s}?', '你想和{s}发明一个什么傻傻的专属梗？'],
  ['What is the best gift you could give {s} that money cannot buy?', '有什么礼物是花钱买不到、却最适合送给{s}的？'],
  ['What would a perfect lazy day with {s} look like?', '和{s}一起度过完美懒散的一天，会是什么样？'],
  ['What is one thing you always want to ask {s}?', '有什么问题，是你一直想问{s}的？'],
  ['How would you cheer {s} up on a hard day?', '在{s}难过的时候，你会怎样让对方好受一点？'],
  ['What is a tiny adventure you could have with {s} this month?', '这个月，你能和{s}一起完成什么小小冒险？'],
  ['What is something {s} would be surprisingly good at?', '{s}会在什么事情上出人意料地擅长？'],
  ['What is a meal you would cook for {s}?', '你会为{s}做一顿什么饭？'],
  ['What is a photo you would love to take with {s}?', '你想和{s}拍一张什么样的照片？'],
  ['What is a promise you would like to keep with {s}?', '你想和{s}守住一个什么约定？'],
  ['What is the kindest thing you could do for {s} this week?', '这周你能为{s}做的一件最温柔的小事是什么？'],
];
write('friendship', buildTemplates('friend', friendshipTemplates, friendSubjects));

/* Deep Talk — 150 */
const deepSubjects = [
  ['a choice you made this year', '你今年做过的一个选择'], ['the idea of home', '“家”这个想法'], ['what love looks like in ordinary life', '日常生活里的爱是什么样子'],
  ['a fear you are learning to face', '一个你正在学着面对的恐惧'], ['the person you are becoming', '你正在成为的那个人'], ['a belief you changed your mind about', '一个你改变过看法的信念'],
  ['the last time you felt truly understood', '你最近一次真正被理解的时候'], ['a memory you carry gently', '一段你轻轻珍藏的回忆'], ['what rest means to you', '“休息”对你意味着什么'],
  ['a hope you rarely say out loud', '一个你很少说出口的希望'],
];
const deepTemplates = [
  ['What has {s} taught you about yourself?', '{s}让你更了解了自己什么？'],
  ['What would you like to say to someone about {s}?', '关于{s}，你有什么想对某个人说的话？'],
  ['When did {s} surprise you?', '{s}什么时候让你感到意外？'],
  ['What makes {s} difficult to talk about?', '为什么{s}不容易说出口？'],
  ['What is one small step you could take toward peace with {s}?', '关于{s}，你可以为自己的平静迈出怎样的一小步？'],
  ['How has {s} looked different at different ages?', '在不同年纪回望，{s}有什么不同？'],
  ['What do you wish people understood about {s}?', '关于{s}，你希望大家明白什么？'],
  ['What are you grateful for in {s}?', '关于{s}，你心里最感激的是什么？'],
  ['What would change if you spoke about {s} more openly?', '如果能更坦然地说起{s}，会有什么不同？'],
  ['What is a question about {s} you have not answered yet?', '关于{s}，有什么问题你还没有答案？'],
  ['How does {s} show up in your everyday choices?', '{s}怎样出现在你每天的选择里？'],
  ['What is a gentle truth in {s} you keep returning to?', '关于{s}，有什么温柔的事实，让你一再想起？'],
  ['Who is someone you would like to talk with about {s}?', '关于{s}，你想和谁坐下来聊聊？'],
  ['What would you tell your younger self about {s}?', '关于{s}，你会对年轻的自己说什么？'],
  ['What does {s} look like when you are at your best?', '当你状态最好的时候，{s}会是什么样子？'],
];
write('deepTalk', buildTemplates('deep', deepTemplates, deepSubjects));

/* Hypothetical — 100 */
const hypoSubjects = [
  ['a Sunday afternoon', '一个周日下午'], ['a small town by the sea', '海边的小镇'], ['a train that goes anywhere', '一辆能开往任何地方的火车'], ['a library with one unforgettable book', '一座藏着一本难忘之书的图书馆'],
  ['a garden that changes with your mood', '一座随你心情变化的花园'], ['a message heard by everyone you love', '一句你爱的人都能听见的话'], ['a room full of your favorite memories', '一间装满美好回忆的房间'], ['a pocket that holds one perfect gift', '一个能装下一份完美礼物的口袋'],
  ['a café that only opens on rainy days', '一家只在雨天营业的咖啡馆'], ['a day with no clocks', '没有时钟的一天'],
];
const hypoTemplates = [
  ['You are given {s} for one day. What do you do first?', '你有一天的时间拥有{s}，第一件事会做什么？'],
  ['You could share {s} with one person. Who do you choose?', '你可以把{s}分享给一个人，你会选谁？'],
  ['What would you discover if you explored {s}?', '如果你去探索{s}，会发现什么？'],
  ['What small rule would you make for {s}?', '你会为{s}定下什么小小的规则？'],
  ['What would be the best surprise hidden inside {s}?', '藏在{s}里的最好惊喜会是什么？'],
  ['Who would you invite to experience {s} with you?', '你会邀请谁和你一起体验{s}？'],
  ['What would you name {s}, and why?', '你会给{s}起什么名字，为什么？'],
  ['What would you want to remember most about {s}?', '关于{s}，你最想记住什么？'],
  ['What could go delightfully wrong with {s}?', '{s}会出什么让人开心的意外？'],
  ['What would you create after experiencing {s}?', '体验过{s}之后，你想创造什么？'],
];
write('hypothetical', buildTemplates('hypo', hypoTemplates, hypoSubjects));

/* ================= Riddles ================= */
const riddles = [
  ['I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?', '我没有嘴却能说话，没有耳朵却能听见。我没有身体，却会在风里活过来。我是什么？', 'An echo', '回声'],
  ['The more you take, the more you leave behind. What am I?', '你拿走越多，留下的也越多。我是什么？', 'Footsteps', '脚印'],
  ['I have keys but no locks, space but no room. You can enter, but not go outside. What am I?', '我有钥匙却没有锁，有空间却没有房间。你可以进来，却出不去。我是什么？', 'A keyboard', '键盘'],
  ['What has to be broken before you can use it?', '必须在被打破之后才能使用的是什么？', 'An egg', '鸡蛋'],
  ['I am not alive, but I grow. I do not have lungs, but I need air. What am I?', '我不是生命，却会生长。我没有肺，却需要空气。我是什么？', 'Fire', '火'],
  ['What gets wetter as it dries?', '越擦干，反而越湿的是什么？', 'A towel', '毛巾'],
  ['What has a head and a tail but no body?', '有头有尾，却没有身体的是什么？', 'A coin', '硬币'],
  ['What goes up but never comes down?', '一直向上，却从不落下来的是什么？', 'Your age', '年龄'],
  ['What can travel all around the world while staying in one corner?', '可以环游世界，却一直待在一个角落的是什么？', 'A postage stamp', '邮票'],
  ['What has many teeth but never bites?', '有很多牙齿，却从不咬人的是什么？', 'A comb', '梳子'],
  ['What has words but never speaks?', '有千言万语，却从不开口的是什么？', 'A book', '书'],
  ['What has a neck but no head?', '有脖子却没有头的是什么？', 'A bottle', '瓶子'],
  ['What has hands but cannot clap?', '有手却不会鼓掌的是什么？', 'A clock', '时钟'],
  ['What has cities but no houses, forests but no trees, and rivers but no water?', '有城市却没有房屋，有森林却没有树，有河流却没有水的是什么？', 'A map', '地图'],
  ['What can fill a room but takes up no space?', '可以填满一个房间，却不占任何空间的是什么？', 'Light', '光'],
  ['What has one eye but cannot see?', '只有一只眼睛，却看不见的是什么？', 'A needle', '针'],
  ['What runs but never walks, has a bed but never sleeps?', '会奔跑却从不走路，有河床却从不睡觉的是什么？', 'A river', '河流'],
  ['What has an endless supply of letters but never writes?', '有取之不尽的字，却从不写字的是什么？', 'A mailbox', '邮箱'],
  ['What belongs to you, but other people use it more than you do?', '属于你，却被别人用得比你还多的是什么？', 'Your name', '你的名字'],
  ['What has a thumb and four fingers but is not alive?', '有拇指和四根手指，却不是活物的是什么？', 'A glove', '手套'],
  ['What can be cracked, made, told, and played?', '可以被敲开、被编造、被讲述，也可以被玩的是什么？', 'A joke', '笑话'],
  ['What has a heart that does not beat?', '有一颗不会跳动的心的是什么？', 'An artichoke', '洋蓟'],
  ['I shrink every time I am used. What am I?', '每次被使用，我都会变小。我是什么？', 'A bar of soap', '一块肥皂'],
  ['What is full of holes but still holds water?', '浑身是洞，却依然能装水的是什么？', 'A sponge', '海绵'],
  ['What can you catch but never throw?', '你能接住，却永远扔不出去的是什么？', 'A cold', '感冒'],
  ['What goes through cities and fields but never moves?', '穿过城市和田野，却从不移动的是什么？', 'A road', '道路'],
  ['What has one foot but no legs?', '只有一只脚，却没有腿的是什么？', 'A ruler', '尺子'],
  ['What is so fragile that saying its name breaks it?', '它是如此脆弱，只要说出它的名字，它就会破碎。是什么？', 'Silence', '沉默'],
  ['What has no beginning, end, or middle?', '没有开始，没有结尾，也没有中间的是什么？', 'A circle', '圆'],
  ['I have branches, but no fruit, trunk, or leaves. What am I?', '我有分枝，却没有果实、树干或叶子。我是什么？', 'A bank', '银行'],
  ['What can you keep after giving it to someone?', '给了别人之后，你依然拥有的东西是什么？', 'Your word', '你的承诺'],
  ['What building has the most stories?', '哪座建筑拥有最多的“故事”（楼层）？', 'A library', '图书馆'],
  ['What tastes better than it smells?', '闻起来一般，尝起来却更好的是什么？', 'A tongue', '舌头'],
  ['I am always in front of you but can never be seen. What am I?', '我一直在你前面，却永远看不见。我是什么？', 'The future', '未来'],
  ['What has four wheels and flies?', '有四个轮子，还会“飞”的是什么？', 'A garbage truck', '垃圾车'],
  ['What goes down but never goes up?', '只会下降，却从不上升的是什么？', 'Rain', '雨'],
  ['What has many rings but no fingers?', '有很多“戒指”（环），却没有手指的是什么？', 'A phone', '电话'],
  ['What is easy to get into but hard to get out of?', '很容易进去，却很难出来的是什么？', 'Trouble', '麻烦'],
  ['What did the ocean say to the beach?', '海洋对海滩说了什么？', 'Nothing, it just waved.', '什么也没说，它只是挥了挥手（海浪）。'],
  ['What has a bed but never sleeps, and a mouth but never eats?', '有床却从不睡觉，有嘴却从不吃东西的是什么？', 'A river', '河流'],
  ['What is orange and sounds like a parrot?', '什么是橙色的，而且听起来像鹦鹉？', 'A carrot', '胡萝卜'],
  ['What can be sweet, sour, salty, or bitter, but has no calories?', '可以是甜、酸、咸或苦，却没有卡路里的是什么？', 'A word', '一句话'],
  ['What gets bigger the more you take away from it?', '你拿走得越多，它反而越大的是什么？', 'A hole', '洞'],
  ['What has a bottom at the top?', '顶部就是底部的是什么？', 'Your legs', '你的双腿'],
  ['What can be opened but not closed?', '可以被打开，却无法被关上的是什么？', 'An eye', '眼睛'],
  ['What has knots but no rope?', '有结却没有绳子的是什么？', 'A tree', '树'],
];
write('riddles', riddles.map((r, i) => ({ id: `riddle-${pad(i + 1)}`, en: r[0], zh: r[1], enAnswer: r[2], zhAnswer: r[3] })));

/* ================= Word bank ================= */
const words = [
  ['BREEZE', 'A gentle wind', '微风'], ['ETERNAL', 'Without end', '永恒的'], ['HARBOR', 'A safe place for boats', '港湾'], ['LANTERN', 'A light you can carry', '灯笼'],
  ['MEADOW', 'A field of grass and flowers', '草地'], ['RIVER', 'Water that keeps moving', '河流'], ['WHISPER', 'A very quiet voice', '耳语'], ['PROMISE', 'A word you keep', '承诺'],
  ['SUNRISE', 'The day begins with it', '日出'], ['SUMMER', 'The warm season', '夏天'], ['GARDEN', 'Where flowers grow', '花园'], ['LETTER', 'A message on paper', '信件'],
  ['MEMORY', 'Something you remember', '回忆'], ['MIRROR', 'It shows your face', '镜子'], ['ORBIT', 'The path around a star', '轨道'], ['PEBBLE', 'A small smooth stone', '小石子'],
  ['PLANET', 'Earth is one', '行星'], ['RAINBOW', 'Colors after rain', '彩虹'], ['SILVER', 'A shiny gray metal', '银'], ['SPARK', 'A tiny flash of fire', '火花'],
  ['STARLIGHT', 'It reaches us from far away', '星光'], ['TIDE', 'The sea moves in and out', '潮汐'], ['VELVET', 'A soft fabric', '天鹅绒'], ['WINDOW', 'You look through it', '窗户'],
  ['WINTER', 'The cold season', '冬天'], ['CANDLE', 'It burns with a small flame', '蜡烛'], ['CLOUD', 'It floats in the sky', '云'], ['DREAM', 'It happens when you sleep', '梦'],
  ['EMBER', 'A glowing bit of fire', '余烬'], ['FLOWER', 'It blooms', '花'], ['FOREST', 'Many trees together', '森林'], ['FUTURE', 'It has not happened yet', '未来'],
  ['ISLAND', 'Land surrounded by water', '岛屿'], ['JOURNEY', 'A trip from one place to another', '旅程'], ['KINDNESS', 'Care given freely', '善意'], ['LIGHT', 'It helps you see', '光'],
  ['MOON', 'It shines at night', '月亮'], ['OCEAN', 'A very large sea', '海洋'], ['PETAL', 'Part of a flower', '花瓣'], ['QUIET', 'Almost no sound', '安静'],
  ['SHELTER', 'It keeps you safe', '庇护所'], ['STORY', 'It has a beginning and an end', '故事'], ['TRAIL', 'A path through nature', '小径'], ['VOICE', 'You speak with it', '声音'],
];
write('wordBank', words.map((w, i) => ({ id: `word-${pad(i + 1)}`, word: w[0], hintEn: w[1], hintZh: w[2] })));

/* ================= Personality quiz ================= */
const quiz = [
  { id: 'q1', en: 'A free afternoon appears. What do you do?', zh: '突然空出一个下午，你会做什么？', options: [
    { en: 'Follow wherever the breeze takes me', zh: '跟着风走，去哪儿都行', type: 'wind' },
    { en: 'Call someone I love and just talk', zh: '打电话给爱的人，慢慢聊', type: 'ember' } ] },
  { id: 'q2', en: 'Which sound feels most like home?', zh: '哪种声音最像“家”？', options: [
    { en: 'Rain on a window at night', zh: '夜里雨点落在窗上', type: 'tide' },
    { en: 'Laughter from the next room', zh: '隔壁房间传来的笑声', type: 'ember' } ] },
  { id: 'q3', en: 'You are given one small gift. What is it?', zh: '有人送你一件小礼物，会是什么？', options: [
    { en: 'A map with no destination marked', zh: '一张没标目的地的地图', type: 'wind' },
    { en: 'A jar of sea glass', zh: '一罐海玻璃', type: 'tide' } ] },
  { id: 'q4', en: 'How do you usually say “I care”?', zh: '你通常怎样表达“我在乎”？', options: [
    { en: 'By making sure they are okay', zh: '确认对方一切都好', type: 'ember' },
    { en: 'By giving them space to breathe', zh: '给对方一点呼吸的空间', type: 'moon' } ] },
  { id: 'q5', en: 'Which sky would you choose to sit under?', zh: '你想坐在哪片天空下？', options: [
    { en: 'A wide blue sky with moving clouds', zh: '有流云飘过的辽阔蓝天', type: 'wind' },
    { en: 'A deep night sky full of stars', zh: '布满繁星的深邃夜空', type: 'moon' } ] },
  { id: 'q6', en: 'When life feels heavy, what helps most?', zh: '生活有点沉重时，什么最有用？', options: [
    { en: 'A long walk with no plan', zh: '漫无目的地走很久', type: 'wind' },
    { en: 'Sitting quietly with someone I trust', zh: '和信任的人安静坐一会儿', type: 'moon' } ] },
  { id: 'q7', en: 'Which little ritual would you keep forever?', zh: '你想永远保留哪个小仪式？', options: [
    { en: 'Watching the tide come in', zh: '看潮水慢慢涌上来', type: 'tide' },
    { en: 'Lighting a candle at dusk', zh: '黄昏时点一支蜡烛', type: 'ember' } ] },
  { id: 'q8', en: 'What do your friends come to you for?', zh: '朋友最常来找你做什么？', options: [
    { en: 'A fresh perspective', zh: '换一个角度看问题', type: 'wind' },
    { en: 'A calm place to land', zh: '一个可以安心停靠的地方', type: 'tide' } ] },
];
const quizResults = {
  wind: { en: 'You are the Wind', zh: '你是「风」', descEn: 'Free, curious, and quietly brave. You bring movement into every room and help people see a little farther.', descZh: '自由、好奇，安静而勇敢。你为每个空间带来流动，也让人看见更远的地方。' },
  tide: { en: 'You are the Tide', zh: '你是「潮汐」', descEn: 'Deep and steady. You feel everything, and your care moves in gentle, dependable waves.', descZh: '深沉而坚定。你感受得到一切，你的关心像潮水一样温柔、可靠。' },
  ember: { en: 'You are the Ember', zh: '你是「余烬」', descEn: 'Warm and loyal. You keep small lights alive for the people you love, and they always know where home is.', descZh: '温暖而忠诚。你为爱的人守着小小的光，让他们永远知道家在哪里。' },
  moon: { en: 'You are the Moon', zh: '你是「月亮」', descEn: 'Reflective and gentle. You notice what others miss, and your calm presence makes people feel safe.', descZh: '安静而温柔。你能看见别人忽略的细节，你的陪伴让人感到安全。' },
};
write('personalityQuiz', { questions: quiz, results: quizResults });

/* ================= 20 Questions objects ================= */
const q20Attributes = [
  ['Is it alive?', '它是活的吗？'], ['Can you hold it in one hand?', '一只手拿得起来吗？'], ['Would you find it at home?', '家里能找到吗？'],
  ['Is it larger than a shoe?', '它比鞋子大吗？'], ['Does it use electricity?', '它需要用电吗？'], ['Is it found in nature?', '它存在于大自然中吗？'],
  ['Can it move on its own?', '它会自己移动吗？'], ['Is it something you eat?', '它是可以吃的吗？'], ['Is it soft to touch?', '摸起来软吗？'],
  ['Would it fit in a pocket?', '能放进口袋吗？'], ['Is it made by people?', '它是人造的吗？'], ['Does it have wheels?', '它有轮子吗？'],
];
const q20Objects = [
  { en: 'Cat', zh: '猫', a: [1, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0] }, { en: 'Smartphone', zh: '智能手机', a: [0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0] },
  { en: 'Bicycle', zh: '自行车', a: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 1] }, { en: 'Apple', zh: '苹果', a: [0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0] },
  { en: 'Umbrella', zh: '雨伞', a: [0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0] }, { en: 'Moon', zh: '月亮', a: [0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0] },
  { en: 'Teapot', zh: '茶壶', a: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0] }, { en: 'Dog', zh: '狗', a: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0] },
  { en: 'Airplane', zh: '飞机', a: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 1] }, { en: 'Book', zh: '书', a: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0] },
  { en: 'Fish', zh: '鱼', a: [1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0] }, { en: 'Tree', zh: '树', a: [1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0] },
];
write('twentyQuestions', { attributes: q20Attributes, objects: q20Objects });

/* ================= Story starters ================= */
write('storyStarters', [
  ['The wind arrived at the window with a message no one had sent.', '风来到窗前，带来一条没有人寄出的消息。'],
  ['At the edge of the map, the little town woke up without its clocks.', '在地图的边缘，小镇在没有时钟的早晨醒来。'],
  ['She found a key in the pocket of a coat she had never worn.', '她在一件从未穿过的外套口袋里，发现了一把钥匙。'],
  ['Everyone in the circle had agreed never to open the blue door — until tonight.', '圈子里的人约好永远不打开那扇蓝色的门——直到今晚。'],
  ['The last train left at midnight, and it was waiting for one more passenger.', '末班车在午夜出发，它还在等最后一位乘客。'],
  ['He planted a wish in the garden, and by morning it had grown into a small door.', '他把一个愿望种进花园，第二天早上，它长成了一扇小门。'],
  ['There was exactly one light left on in the city, and it belonged to them.', '整座城市只剩一盏灯还亮着，而那盏灯属于他们。'],
  ['On the first warm day of the year, a letter arrived addressed only to “the one who stayed.”', '一年里第一个温暖的日子，一封信寄到了，收件人只写着“留下的人”。'],
  ['The café only appeared when it rained, and today the rain would not stop.', '那家咖啡馆只在雨天出现，而今天的雨一直没停。'],
  ['They promised to meet where the wind was loudest.', '他们约好，在风声最大的地方见面。'],
].map((s, i) => ({ id: `story-${pad(i + 1)}`, en: s[0], zh: s[1] })));

/* ================= Trivia ================= */
const trivia = [];
const pushTrivia = (category, en, zh, optionsEn, optionsZh, answerEn) => {
  const correct = optionsEn.indexOf(answerEn);
  const paired = optionsEn.map((o, i) => ({ en: o, zh: optionsZh[i] }));
  const shuffled = sample(paired, paired.length);
  trivia.push({
    id: `trivia-${pad(trivia.length + 1)}`, category, en, zh,
    optionsEn: shuffled.map((p) => p.en), optionsZh: shuffled.map((p) => p.zh),
    answer: shuffled.findIndex((p) => p.en === answerEn),
  });
};
// Elements — 20
const elements = [['H', 'Hydrogen', '氢'], ['He', 'Helium', '氦'], ['Li', 'Lithium', '锂'], ['Be', 'Beryllium', '铍'], ['B', 'Boron', '硼'], ['C', 'Carbon', '碳'], ['N', 'Nitrogen', '氮'], ['O', 'Oxygen', '氧'], ['F', 'Fluorine', '氟'], ['Ne', 'Neon', '氖'], ['Na', 'Sodium', '钠'], ['Mg', 'Magnesium', '镁'], ['Al', 'Aluminium', '铝'], ['Si', 'Silicon', '硅'], ['P', 'Phosphorus', '磷'], ['S', 'Sulfur', '硫'], ['Cl', 'Chlorine', '氯'], ['K', 'Potassium', '钾'], ['Ca', 'Calcium', '钙'], ['Fe', 'Iron', '铁']];
elements.forEach(([sym, en, zh], idx) => {
  const wrong = sample(elements.filter((_, i) => i !== idx), 3);
  pushTrivia('science', `Which element has the chemical symbol “${sym}”?`, `哪种元素的化学符号是“${sym}”？`, [en, ...wrong.map((w) => w[1])], [zh, ...wrong.map((w) => w[2])], en);
});
// Capitals — 45
const capitals = [
  ['China', '中国', 'Beijing', '北京'], ['Japan', '日本', 'Tokyo', '东京'], ['South Korea', '韩国', 'Seoul', '首尔'], ['India', '印度', 'New Delhi', '新德里'], ['Thailand', '泰国', 'Bangkok', '曼谷'],
  ['Vietnam', '越南', 'Hanoi', '河内'], ['Indonesia', '印度尼西亚', 'Jakarta', '雅加达'], ['Malaysia', '马来西亚', 'Kuala Lumpur', '吉隆坡'], ['Singapore', '新加坡', 'Singapore', '新加坡'], ['Philippines', '菲律宾', 'Manila', '马尼拉'],
  ['France', '法国', 'Paris', '巴黎'], ['Germany', '德国', 'Berlin', '柏林'], ['Italy', '意大利', 'Rome', '罗马'], ['Spain', '西班牙', 'Madrid', '马德里'], ['Portugal', '葡萄牙', 'Lisbon', '里斯本'],
  ['United Kingdom', '英国', 'London', '伦敦'], ['Ireland', '爱尔兰', 'Dublin', '都柏林'], ['Netherlands', '荷兰', 'Amsterdam', '阿姆斯特丹'], ['Sweden', '瑞典', 'Stockholm', '斯德哥尔摩'], ['Norway', '挪威', 'Oslo', '奥斯陆'],
  ['Denmark', '丹麦', 'Copenhagen', '哥本哈根'], ['Finland', '芬兰', 'Helsinki', '赫尔辛基'], ['Greece', '希腊', 'Athens', '雅典'], ['Switzerland', '瑞士', 'Bern', '伯尔尼'], ['Austria', '奥地利', 'Vienna', '维也纳'],
  ['Poland', '波兰', 'Warsaw', '华沙'], ['Czechia', '捷克', 'Prague', '布拉格'], ['Hungary', '匈牙利', 'Budapest', '布达佩斯'], ['Turkey', '土耳其', 'Ankara', '安卡拉'], ['Egypt', '埃及', 'Cairo', '开罗'],
  ['Kenya', '肯尼亚', 'Nairobi', '内罗毕'], ['Morocco', '摩洛哥', 'Rabat', '拉巴特'], ['Nigeria', '尼日利亚', 'Abuja', '阿布贾'], ['South Africa', '南非', 'Pretoria', '比勒陀利亚'], ['Canada', '加拿大', 'Ottawa', '渥太华'],
  ['United States', '美国', 'Washington, D.C.', '华盛顿'], ['Mexico', '墨西哥', 'Mexico City', '墨西哥城'], ['Brazil', '巴西', 'Brasília', '巴西利亚'], ['Argentina', '阿根廷', 'Buenos Aires', '布宜诺斯艾利斯'], ['Chile', '智利', 'Santiago', '圣地亚哥'],
  ['Peru', '秘鲁', 'Lima', '利马'], ['Australia', '澳大利亚', 'Canberra', '堪培拉'], ['New Zealand', '新西兰', 'Wellington', '惠灵顿'], ['Saudi Arabia', '沙特阿拉伯', 'Riyadh', '利雅得'], ['United Arab Emirates', '阿联酋', 'Abu Dhabi', '阿布扎比'],
];
capitals.forEach(([country, countryZh, cap, capZh], idx) => {
  const wrong = sample(capitals.filter((c, i) => i !== idx && c[3] !== capZh), 3);
  pushTrivia('geography', `What is the capital of ${country}?`, `${countryZh}的首都是哪里？`, [cap, ...wrong.map((w) => w[2])], [capZh, ...wrong.map((w) => w[3])], cap);
});
// Chinese provincial capitals — 15
const provinces = [['Guangdong', '广东', 'Guangzhou', '广州'], ['Sichuan', '四川', 'Chengdu', '成都'], ['Zhejiang', '浙江', 'Hangzhou', '杭州'], ['Jiangsu', '江苏', 'Nanjing', '南京'], ['Fujian', '福建', 'Fuzhou', '福州'], ['Shandong', '山东', 'Jinan', '济南'], ['Hubei', '湖北', 'Wuhan', '武汉'], ['Hunan', '湖南', 'Changsha', '长沙'], ['Shaanxi', '陕西', 'Xi’an', '西安'], ['Yunnan', '云南', 'Kunming', '昆明'], ['Hainan', '海南', 'Haikou', '海口'], ['Liaoning', '辽宁', 'Shenyang', '沈阳'], ['Heilongjiang', '黑龙江', 'Harbin', '哈尔滨'], ['Gansu', '甘肃', 'Lanzhou', '兰州'], ['Guizhou', '贵州', 'Guiyang', '贵阳']];
provinces.forEach(([prov, provZh, cap, capZh], idx) => {
  const wrong = sample(provinces.filter((p, i) => i !== idx), 3);
  pushTrivia('china', `Which city is the capital of ${prov} province?`, `${provZh}省的省会是哪座城市？`, [cap, ...wrong.map((w) => w[2])], [capZh, ...wrong.map((w) => w[3])], cap);
});
// Continents — 20
const continentData = [['China', '中国', 'Asia', '亚洲'], ['Japan', '日本', 'Asia', '亚洲'], ['India', '印度', 'Asia', '亚洲'], ['Thailand', '泰国', 'Asia', '亚洲'], ['Saudi Arabia', '沙特阿拉伯', 'Asia', '亚洲'], ['France', '法国', 'Europe', '欧洲'], ['Germany', '德国', 'Europe', '欧洲'], ['Italy', '意大利', 'Europe', '欧洲'], ['Spain', '西班牙', 'Europe', '欧洲'], ['Norway', '挪威', 'Europe', '欧洲'], ['Egypt', '埃及', 'Africa', '非洲'], ['Kenya', '肯尼亚', 'Africa', '非洲'], ['Morocco', '摩洛哥', 'Africa', '非洲'], ['Nigeria', '尼日利亚', 'Africa', '非洲'], ['Canada', '加拿大', 'North America', '北美洲'], ['Mexico', '墨西哥', 'North America', '北美洲'], ['Brazil', '巴西', 'South America', '南美洲'], ['Peru', '秘鲁', 'South America', '南美洲'], ['Australia', '澳大利亚', 'Oceania', '大洋洲'], ['New Zealand', '新西兰', 'Oceania', '大洋洲']];
const continents = [['Asia', '亚洲'], ['Europe', '欧洲'], ['Africa', '非洲'], ['North America', '北美洲'], ['South America', '南美洲'], ['Oceania', '大洋洲']];
continentData.forEach(([country, countryZh, cont, contZh]) => {
  const wrong = sample(continents.filter((c) => c[0] !== cont), 3);
  pushTrivia('geography', `On which continent is ${country}?`, `${countryZh}位于哪个大洲？`, [cont, ...wrong.map((w) => w[0])], [contZh, ...wrong.map((w) => w[1])], cont);
});
// Space — 10
const planets = [['Mercury', '水星'], ['Venus', '金星'], ['Earth', '地球'], ['Mars', '火星'], ['Jupiter', '木星'], ['Saturn', '土星'], ['Uranus', '天王星'], ['Neptune', '海王星']];
const ordinals = [['first', '第一'], ['second', '第二'], ['third', '第三'], ['fourth', '第四'], ['fifth', '第五'], ['sixth', '第六'], ['seventh', '第七'], ['eighth', '第八']];
for (let i = 0; i < 8; i += 1) {
  const wrong = sample(planets.filter((_, j) => j !== i), 3);
  pushTrivia('space', `Which planet is the ${ordinals[i][0]} from the Sun?`, `从太阳往外数，${ordinals[i][1]}颗行星是哪一颗？`, [planets[i][0], ...wrong.map((w) => w[0])], [planets[i][1], ...wrong.map((w) => w[1])], planets[i][0]);
}
pushTrivia('space', 'Which planet is known as the Red Planet?', '哪颗行星被称为“红色星球”？', ['Mars', 'Venus', 'Jupiter', 'Mercury'], ['火星', '金星', '木星', '水星'], 'Mars');
pushTrivia('space', 'What is the closest star to Earth?', '离地球最近的恒星是哪一颗？', ['The Sun', 'Sirius', 'Polaris', 'Alpha Centauri'], ['太阳', '天狼星', '北极星', '半人马座α星'], 'The Sun');
// Math — 40
for (let i = 0; i < 40; i += 1) {
  const a = 6 + (i * 3) % 8; const b = 6 + (i * 5 + 1) % 8; const ans = a * b;
  const opts = [ans, ans + a, ans - b, ans + 2 * b];
  const unique = [...new Set(opts)].slice(0, 4);
  pushTrivia('math', `What is ${a} × ${b}?`, `${a} × ${b} 等于多少？`, unique.map(String), unique.map(String), String(ans));
}
// Science & nature — 20
const science = [
  ['Which gas do plants mainly absorb from the air for photosynthesis?', '植物进行光合作用时，主要从空气中吸收哪种气体？', ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], ['二氧化碳', '氧气', '氮气', '氦气'], 'Carbon dioxide'],
  ['What is the chemical formula for water?', '水的化学式是什么？', ['H₂O', 'CO₂', 'O₂', 'NaCl'], ['H₂O', 'CO₂', 'O₂', 'NaCl'], 'H₂O'],
  ['How many bones are in the adult human body?', '成年人体内有多少块骨头？', ['206', '186', '226', '256'], ['206 块', '186 块', '226 块', '256 块'], '206'],
  ['Which organ pumps blood around the body?', '哪个器官负责把血液泵送到全身？', ['Heart', 'Lungs', 'Liver', 'Kidney'], ['心脏', '肺', '肝脏', '肾脏'], 'Heart'],
  ['What is the largest ocean on Earth?', '地球上最大的海洋是哪一个？', ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'], ['太平洋', '大西洋', '印度洋', '北冰洋'], 'Pacific Ocean'],
  ['What is the hardest natural substance on Earth?', '地球上最硬的天然物质是什么？', ['Diamond', 'Gold', 'Iron', 'Quartz'], ['钻石', '黄金', '铁', '石英'], 'Diamond'],
  ['Which animal is known as the “ship of the desert”?', '哪种动物被称为“沙漠之舟”？', ['Camel', 'Horse', 'Llama', 'Elephant'], ['骆驼', '马', '羊驼', '大象'], 'Camel'],
  ['How many hearts does an octopus have?', '章鱼有几颗心脏？', ['Three', 'One', 'Two', 'Four'], ['三颗', '一颗', '两颗', '四颗'], 'Three'],
  ['What force keeps planets in orbit around the Sun?', '是什么力让行星围绕太阳运行？', ['Gravity', 'Magnetism', 'Friction', 'Electricity'], ['引力', '磁力', '摩擦力', '电力'], 'Gravity'],
  ['Which vitamin do we get mainly from sunlight?', '我们主要通过阳光合成哪种维生素？', ['Vitamin D', 'Vitamin C', 'Vitamin A', 'Vitamin B12'], ['维生素 D', '维生素 C', '维生素 A', '维生素 B12'], 'Vitamin D'],
  ['What is the fastest land animal?', '陆地上跑得最快的动物是什么？', ['Cheetah', 'Lion', 'Horse', 'Gazelle'], ['猎豹', '狮子', '马', '瞪羚'], 'Cheetah'],
  ['What process do plants use to make food from sunlight?', '植物利用阳光制造养分的过程叫什么？', ['Photosynthesis', 'Respiration', 'Digestion', 'Evaporation'], ['光合作用', '呼吸作用', '消化作用', '蒸发'], 'Photosynthesis'],
  ['Which blood cells help fight infection?', '哪种血细胞帮助抵抗感染？', ['White blood cells', 'Red blood cells', 'Platelets', 'Plasma'], ['白细胞', '红细胞', '血小板', '血浆'], 'White blood cells'],
  ['At what temperature does water boil at sea level?', '在标准海平面气压下，水在多少度沸腾？', ['100 °C', '90 °C', '110 °C', '120 °C'], ['100 °C', '90 °C', '110 °C', '120 °C'], '100 °C'],
  ['What is the largest mammal on Earth?', '地球上最大的哺乳动物是什么？', ['Blue whale', 'Elephant', 'Giraffe', 'Orca'], ['蓝鲸', '大象', '长颈鹿', '虎鲸'], 'Blue whale'],
  ['Which layer of the atmosphere protects us from most UV rays?', '大气中的哪一层为我们阻挡了大部分紫外线？', ['Ozone layer', 'Troposphere', 'Cloud layer', 'Ionosphere'], ['臭氧层', '对流层', '云层', '电离层'], 'Ozone layer'],
  ['What is the main source of energy for most life on Earth?', '地球上大多数生命的主要能量来源是什么？', ['The Sun', 'Wind', 'The Moon', 'Volcanoes'], ['太阳', '风', '月亮', '火山'], 'The Sun'],
  ['Which part of a plant absorbs most water?', '植物主要靠哪个部分吸收水分？', ['Roots', 'Leaves', 'Petals', 'Stem'], ['根', '叶', '花瓣', '茎'], 'Roots'],
  ['What is H₂O more commonly known as?', 'H₂O 更常见的名字是什么？', ['Water', 'Salt', 'Sugar', 'Oxygen'], ['水', '盐', '糖', '氧气'], 'Water'],
  ['How many colors are in a rainbow traditionally said to have?', '传统上认为彩虹有几种颜色？', ['Seven', 'Five', 'Six', 'Eight'], ['七种', '五种', '六种', '八种'], 'Seven'],
];
science.forEach((q) => pushTrivia('science', q[0], q[1], q[2], q[3], q[2][0]));
// Culture & general — remaining to reach 200
const general = [
  ['Who wrote the play “Romeo and Juliet”?', '《罗密欧与朱丽叶》是谁写的？', ['William Shakespeare', 'Charles Dickens', 'Jane Austen', 'Leo Tolstoy'], ['威廉·莎士比亚', '查尔斯·狄更斯', '简·奥斯汀', '列夫·托尔斯泰'], 'William Shakespeare'],
  ['Which instrument has 88 keys?', '哪种乐器有 88 个键？', ['Piano', 'Guitar', 'Violin', 'Flute'], ['钢琴', '吉他', '小提琴', '长笛'], 'Piano'],
  ['How many strings does a standard guitar have?', '一把标准吉他有多少根弦？', ['Six', 'Four', 'Five', 'Seven'], ['六根', '四根', '五根', '七根'], 'Six'],
  ['Which country invented paper?', '哪个国家发明了造纸术？', ['China', 'Egypt', 'Greece', 'India'], ['中国', '埃及', '希腊', '印度'], 'China'],
  ['Which festival is known as the Spring Festival?', '哪个节日被称为春节？', ['Chinese New Year', 'Mid-Autumn Festival', 'Dragon Boat Festival', 'Lantern Festival'], ['中国农历新年', '中秋节', '端午节', '元宵节'], 'Chinese New Year'],
  ['Which sport uses a shuttlecock?', '哪项运动使用羽毛球？', ['Badminton', 'Tennis', 'Squash', 'Table tennis'], ['羽毛球', '网球', '壁球', '乒乓球'], 'Badminton'],
  ['How many players are on a soccer team on the field?', '足球比赛中每队有多少名场上球员？', ['Eleven', 'Nine', 'Ten', 'Twelve'], ['11 人', '9 人', '10 人', '12 人'], 'Eleven'],
  ['What is the currency of Japan?', '日本的货币是什么？', ['Yen', 'Won', 'Yuan', 'Baht'], ['日元', '韩元', '人民币', '泰铢'], 'Yen'],
  ['Who painted the “Mona Lisa”?', '《蒙娜丽莎》是谁画的？', ['Leonardo da Vinci', 'Pablo Picasso', 'Vincent van Gogh', 'Claude Monet'], ['列奥纳多·达·芬奇', '巴勃罗·毕加索', '文森特·梵高', '克劳德·莫奈'], 'Leonardo da Vinci'],
  ['Which language has the most native speakers in the world?', '按母语人数计算，世界上使用人数最多的语言是什么？', ['Mandarin Chinese', 'English', 'Spanish', 'Hindi'], ['普通话', '英语', '西班牙语', '印地语'], 'Mandarin Chinese'],
  ['What is the traditional Chinese philosophical concept of harmony called?', '中国传统文化中代表和谐的理念叫什么？', ['Harmony (hé)', 'Strength (lì)', 'Speed (sù)', 'Silence (jìng)'], ['和', '力', '速', '静'], 'Harmony (hé)'],
  ['How many days are there in a leap year?', '闰年有多少天？', ['366', '365', '367', '364'], ['366 天', '365 天', '367 天', '364 天'], '366'],
  ['What do bees make?', '蜜蜂制造什么？', ['Honey', 'Silk', 'Wax only', 'Milk'], ['蜂蜜', '丝', '只有蜂蜡', '奶'], 'Honey'],
  ['Which is the largest continent by area?', '按面积计算，最大的大洲是哪一个？', ['Asia', 'Africa', 'Europe', 'North America'], ['亚洲', '非洲', '欧洲', '北美洲'], 'Asia'],
  ['What is the tallest mountain above sea level?', '海拔最高的山峰是哪一座？', ['Mount Everest', 'K2', 'Kilimanjaro', 'Mont Blanc'], ['珠穆朗玛峰', '乔戈里峰', '乞力马扎罗山', '勃朗峰'], 'Mount Everest'],
];
general.forEach((q) => pushTrivia('culture', q[0], q[1], q[2], q[3], q[2][0]));
console.log('Trivia count:', trivia.length, 'WYR:', wyr.length, 'Truth:', 200, 'Riddles:', riddles.length);
write('trivia', trivia);

/* ================= Never Have I Ever & Most Likely To ================= */
const neverHave = [
  ['laughed so hard I could not breathe', '笑到喘不过气来'], ['sent a message to the wrong person', '把消息发给了错误的人'], ['stayed up all night talking to a friend', '和朋友聊了一整夜'], ['danced in the rain', '在雨里跳过舞'],
  ['forgotten where I put my phone while holding it', '拿着手机却忘了手机在哪'], ['made a wish on a shooting star', '对着流星许过愿'], ['cooked a meal for someone I love', '为爱的人做过一顿饭'], ['cried at a happy ending', '被幸福的结局感动哭过'],
  ['taken a photo of the sky because it looked like a painting', '因为天空美得像画而拍下来'], ['walked home the long way just to enjoy the evening', '为了享受傍晚故意绕远路回家'], ['kept a ticket stub as a memory', '把票根留下来当作纪念'], ['rehearsed a conversation in my head before having it', '在开口前在脑海里预演过对话'],
  ['bought a notebook and was too afraid to write in it', '买了一个本子却舍不得写第一个字'], ['talked to a plant', '和植物说过话'], ['waved back at someone who was not waving at me', '向一个并不是在和我挥手的人挥了手'], ['pretended to be asleep to avoid a conversation', '装睡来躲过一次对话'],
  ['listened to the same song ten times in a row', '同一首歌连续听了十遍'], ['made up a word that sounded real', '编过一个听起来很像真的词'], ['searched for my glasses while wearing them', '戴着眼镜找眼镜'], ['planned an entire trip I never took', '计划过一次没去成的旅行'],
  ['written a message and deleted it without sending', '写好一条消息又删掉没发'], ['felt homesick for a place I had never lived', '对一个从没住过的地方产生过乡愁'], ['saved a voice note just to hear someone’s laugh again', '保存语音只为了再听一次那个人的笑声'], ['thanked a stranger who helped me carry something', '感谢过帮我拿东西的陌生人'],
  ['shared food from my plate without being asked', '主动把盘子里的食物分给别人'], ['fallen asleep during a movie everyone else loved', '在看大家都喜欢的电影时睡着'], ['worn an outfit that made me feel brave', '穿过一套让自己觉得勇敢的衣服'], ['kept a promise for years', '把一个承诺守了很多年'],
  ['started dancing when my favorite song came on', '最喜欢的歌一响就跳了起来'], ['drawn a heart on a foggy window', '在有雾的窗上画过爱心'], ['called a friend just to hear their voice', '打电话给朋友只为了听听声音'], ['missed someone without telling them', '想念一个人却没有告诉对方'],
  ['read the last page of a book first', '读书时先翻到最后一页'], ['picked a restaurant because of its name', '因为店名好听而选了一家餐厅'], ['clapped for a street musician', '为街头艺人鼓过掌'], ['walked barefoot on grass', '光脚踩过草地'],
  ['taken the scenic route on purpose', '故意走了风景更好的那条路'], ['sent a postcard to myself', '给自己寄过明信片'], ['made someone a playlist', '为别人做过歌单'], ['kept a tiny seashell in my pocket', '在口袋里装过一枚小贝壳'],
  ['wished on a dandelion', '对着蒲公英许过愿'], ['stayed outside to watch the moon rise', '特意留在外面看月亮升起'], ['said sorry first even when it was hard', '在很难开口时先说了对不起'],
];
write('neverHave', neverHave.map((x, i) => ({ id: `nhie-${pad(i + 1)}`, en: `Never have I ever ${x[0]}.`, zh: `我从未${x[1]}。` })));

const mostLikely = [
  ['plan a surprise picnic for everyone', '为大家策划一场惊喜野餐'], ['make a new friend in five minutes', '五分钟内交到一个新朋友'], ['cry at a beautiful movie', '被一部美好的电影看哭'], ['remember everyone’s favorite snack', '记得每个人爱吃的零食'],
  ['get lost on the way somewhere', '在半路上迷路'], ['turn a boring day into an adventure', '把无聊的一天变成冒险'], ['be the first to apologize', '第一个道歉'], ['forget where they put their keys', '忘记钥匙放在哪里'],
  ['start singing in the car', '在车里开始唱歌'], ['take a hundred photos of the same sunset', '对同一场日落拍一百张照片'], ['stay calm when everything goes wrong', '在一切出错时保持冷静'], ['stay up till 3 a.m. reading', '看书看到凌晨三点'],
  ['bring the best snacks to a party', '在聚会上带最好吃的零食'], ['send a voice message that is longer than expected', '发一条比预想更长的语音'], ['talk to a stranger at a bus stop', '在公交站和陌生人聊天'], ['keep a houseplant alive for years', '把一盆绿植养很多年'],
  ['make everyone laugh at the worst moment', '在最糟糕的时刻把大家逗笑'], ['give the most thoughtful handmade gift', '送出最用心的手作礼物'], ['fall asleep first on a sleepover', '在朋友家过夜时最先睡着'], ['organize a group photo', '主动组织大家拍合照'],
  ['remember a song lyric from years ago', '记得很多年前的歌词'], ['tell the best ghost story', '讲最好听的鬼故事'], ['stop to pet every dog they see', '看到每只狗都要停下来摸摸'], ['choose a restaurant in ten seconds', '十秒内选好一家餐厅'],
  ['have a plan for every possible problem', '为每个可能的问题都准备好方案'], ['spend all day at a bookstore', '在书店待一整天'], ['be the first one on the dance floor', '第一个走上舞池'], ['keep a journal for a whole year', '写一整年的日记'],
  ['call an old friend out of the blue', '突然给老朋友打电话'], ['say “I love you” first', '先说“我爱你”'], ['save a seat for a friend', '为朋友占座位'], ['laugh at their own joke', '被自己的笑话逗笑'],
  ['take the window seat and never move', '占了靠窗座位就不动'], ['ask deep questions late at night', '在深夜问很深刻的问题'], ['cook for everyone without a recipe', '不看菜谱给大家做饭'], ['send a meme at exactly the right moment', '在恰到好处的时候发一张表情包'],
  ['help a friend move at 7 a.m.', '早上七点帮朋友搬家'], ['keep a secret forever', '永远守住一个秘密'], ['make a wish every birthday', '每个生日都许愿'], ['tell a story that makes the whole room quiet', '讲一个让全场安静下来的故事'], ['be the one who says “let’s go outside”', '成为那个说“我们出去走走吧”的人'],
];
write('mostLikely', mostLikely.map((x, i) => ({ id: `mlt-${pad(i + 1)}`, en: `Who is most likely to ${x[0]}?`, zh: `谁最可能${x[1]}？` })));

// SQL seed for server-authoritative trivia rooms
const esc = (s) => String(s).replaceAll("'", "''");
const chunks = [];
for (let i = 0; i < trivia.length; i += 50) {
  const rows = trivia.slice(i, i + 50).map((q) => `('${q.id}','trivia','${esc(q.en)}','${esc(JSON.stringify(q.optionsEn))}'::jsonb,${q.answer},true)`);
  chunks.push(`insert into public.game_questions (id, category, prompt, options, answer_index, active) values\n${rows.join(',\n')}\non conflict (id) do update set prompt = excluded.prompt, options = excluded.options, answer_index = excluded.answer_index, active = true;`);
}
fs.mkdirSync(path.resolve('supabase/seed'), { recursive: true });
fs.writeFileSync(path.resolve('supabase/seed/trivia.sql'), chunks.join('\n\n') + '\n');

const counts = {};
for (const f of fs.readdirSync(outDir)) counts[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(outDir, f), 'utf8')).length;
console.log(JSON.stringify(counts, null, 2));
