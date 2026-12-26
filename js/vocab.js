// L2 emoji 插画映射（让 L2 词汇也能进入闪卡和游戏）
const L2_EMOJI = {
  // verbs
  come: "🚶", go: "🏃", see: "👀", look: "🔍", like: "👍", love: "❤️",
  want: "🙏", have: "🈶", make: "🛠️", give: "🎁", take: "✋", open: "📂",
  close: "📕", help: "🤝", stop: "✋", start: "🚀", think: "🤔", know: "💡",
  feel: "💭", hear: "👂", watch: "📺", find: "🔎", buy: "🛒", call: "📞",
  // adjectives
  big: "🐘", small: "🐜", good: "👍", bad: "👎", happy: "😊", sad: "😢",
  hot: "🔥", cold: "❄️", new: "✨", old: "🕰️", long: "📏", short: "✂️",
  tall: "🏢", fast: "🚀", slow: "🐢", easy: "✅", hard: "💪", beautiful: "🌸",
  clean: "🧼", dirty: "🧹", strong: "💪", hungry: "🍽️", thirsty: "🥤", tired: "😪",
  // nouns
  morning: "🌅", afternoon: "🌤️", night: "🌙", today: "📅", tomorrow: "🔜", yesterday: "🔙",
  week: "🗓️", month: "📆", year: "🎆", spring: "🌷", summer: "🏖️", autumn: "🍂",
  winter: "⛄", weather: "🌦️", world: "🌍", country: "🗺️", city: "🏙️", village: "🏡",
  music: "🎵", picture: "🖼️", story: "📖", question: "❓", answer: "💬", game: "🎮",
  sport: "⚽", holiday: "🎉", birthday: "🎂",
  // pronouns
  I: "🙋", you: "👉", he: "👦", she: "👧", it: "➡️", we: "👫",
  they: "👨‍👩‍👧", my: "🙋", your: "👉", this: "👇", that: "☝️", here: "📍",
  there: "📍", who: "🤷", what: "❓", where: "📍", when: "🕐", why: "🤔",
  how: "❓",
};

// L2 词汇（含 emoji，可玩闪卡和游戏）
function getL2Words() {
  const words = [];
  Object.keys(VOCAB_LEVELS.L2).forEach((cat) => {
    if (cat === "label" || cat === "desc") return;
    VOCAB_LEVELS.L2[cat].forEach((w) => {
      words.push({ en: w.en, cn: w.cn, emoji: L2_EMOJI[w.en] || "📚" });
    });
  });
  return words;
}

// 分级词汇表 L2-L4（进阶 → 四级核心），供 Buddy 对话教学与单词本使用
// 每个词：{ en, cn }，按词性/主题归类
const VOCAB_LEVELS = {
  // L2 基础（小学水平）：常用动词、形容词、名词
  L2: {
    label: "L2 基础",
    desc: "小学基础词汇",
    verbs: [
      { en: "come", cn: "来" }, { en: "go", cn: "去" }, { en: "see", cn: "看见" },
      { en: "look", cn: "看" }, { en: "like", cn: "喜欢" }, { en: "love", cn: "爱" },
      { en: "want", cn: "想要" }, { en: "have", cn: "有" }, { en: "make", cn: "制作" },
      { en: "give", cn: "给" }, { en: "take", cn: "拿" }, { en: "open", cn: "打开" },
      { en: "close", cn: "关闭" }, { en: "help", cn: "帮助" }, { en: "stop", cn: "停止" },
      { en: "start", cn: "开始" }, { en: "think", cn: "想" }, { en: "know", cn: "知道" },
      { en: "feel", cn: "感觉" }, { en: "hear", cn: "听见" }, { en: "watch", cn: "观看" },
      { en: "find", cn: "找到" }, { en: "buy", cn: "买" }, { en: "call", cn: "打电话" },
    ],
    adjectives: [
      { en: "big", cn: "大的" }, { en: "small", cn: "小的" }, { en: "good", cn: "好的" },
      { en: "bad", cn: "坏的" }, { en: "happy", cn: "开心的" }, { en: "sad", cn: "难过的" },
      { en: "hot", cn: "热的" }, { en: "cold", cn: "冷的" }, { en: "new", cn: "新的" },
      { en: "old", cn: "旧的" }, { en: "long", cn: "长的" }, { en: "short", cn: "短的" },
      { en: "tall", cn: "高的" }, { en: "fast", cn: "快的" }, { en: "slow", cn: "慢的" },
      { en: "easy", cn: "容易的" }, { en: "hard", cn: "难的" }, { en: "beautiful", cn: "漂亮的" },
      { en: "clean", cn: "干净的" }, { en: "dirty", cn: "脏的" }, { en: "strong", cn: "强壮的" },
      { en: "hungry", cn: "饿的" }, { en: "thirsty", cn: "渴的" }, { en: "tired", cn: "累的" },
    ],
    nouns: [
      { en: "morning", cn: "早晨" }, { en: "afternoon", cn: "下午" }, { en: "night", cn: "夜晚" },
      { en: "today", cn: "今天" }, { en: "tomorrow", cn: "明天" }, { en: "yesterday", cn: "昨天" },
      { en: "week", cn: "星期" }, { en: "month", cn: "月" }, { en: "year", cn: "年" },
      { en: "spring", cn: "春天" }, { en: "summer", cn: "夏天" }, { en: "autumn", cn: "秋天" },
      { en: "winter", cn: "冬天" }, { en: "weather", cn: "天气" }, { en: "world", cn: "世界" },
      { en: "country", cn: "国家" }, { en: "city", cn: "城市" }, { en: "village", cn: "村庄" },
      { en: "music", cn: "音乐" }, { en: "picture", cn: "图画" }, { en: "story", cn: "故事" },
      { en: "question", cn: "问题" }, { en: "answer", cn: "答案" }, { en: "game", cn: "游戏" },
      { en: "sport", cn: "运动" }, { en: "holiday", cn: "假期" }, { en: "birthday", cn: "生日" },
    ],
    pronouns: [
      { en: "I", cn: "我" }, { en: "you", cn: "你" }, { en: "he", cn: "他" },
      { en: "she", cn: "她" }, { en: "it", cn: "它" }, { en: "we", cn: "我们" },
      { en: "they", cn: "他们" }, { en: "my", cn: "我的" }, { en: "your", cn: "你的" },
      { en: "this", cn: "这个" }, { en: "that", cn: "那个" }, { en: "here", cn: "这里" },
      { en: "there", cn: "那里" }, { en: "who", cn: "谁" }, { en: "what", cn: "什么" },
      { en: "where", cn: "哪里" }, { en: "when", cn: "什么时候" }, { en: "why", cn: "为什么" },
      { en: "how", cn: "怎样" },
    ],
  },

  // L3 进阶（初中水平）：抽象词、常用动词短语
  L3: {
    label: "L3 进阶",
    desc: "初中进阶词汇",
    verbs: [
      { en: "remember", cn: "记得" }, { en: "forget", cn: "忘记" }, { en: "understand", cn: "理解" },
      { en: "believe", cn: "相信" }, { en: "decide", cn: "决定" }, { en: "choose", cn: "选择" },
      { en: "change", cn: "改变" }, { en: "become", cn: "变成" }, { en: "happen", cn: "发生" },
      { en: "mean", cn: "意味着" }, { en: "learn", cn: "学习" }, { en: "teach", cn: "教" },
      { en: "study", cn: "学习" }, { en: "practice", cn: "练习" }, { en: "improve", cn: "提高" },
      { en: "prepare", cn: "准备" }, { en: "finish", cn: "完成" }, { en: "continue", cn: "继续" },
      { en: "follow", cn: "跟随" }, { en: "carry", cn: "携带" }, { en: "travel", cn: "旅行" },
      { en: "visit", cn: "参观" }, { en: "meet", cn: "见面" }, { en: "join", cn: "加入" },
      { en: "win", cn: "赢" }, { en: "lose", cn: "输" }, { en: "grow", cn: "生长" },
      { en: "build", cn: "建造" }, { en: "break", cn: "打破" }, { en: "cook", cn: "做饭" },
    ],
    adjectives: [
      { en: "important", cn: "重要的" }, { en: "different", cn: "不同的" }, { en: "same", cn: "相同的" },
      { en: "interesting", cn: "有趣的" }, { en: "boring", cn: "无聊的" }, { en: "difficult", cn: "困难的" },
      { en: "possible", cn: "可能的" }, { en: "necessary", cn: "必要的" }, { en: "special", cn: "特别的" },
      { en: "famous", cn: "著名的" }, { en: "popular", cn: "受欢迎的" }, { en: "wonderful", cn: "精彩的" },
      { en: "healthy", cn: "健康的" }, { en: "busy", cn: "忙碌的" }, { en: "free", cn: "空闲的" },
      { en: "kind", cn: "善良的" }, { en: "careful", cn: "小心的" }, { en: "brave", cn: "勇敢的" },
      { en: "clever", cn: "聪明的" }, { en: "honest", cn: "诚实的" }, { en: "quiet", cn: "安静的" },
      { en: "loud", cn: "大声的" }, { en: "serious", cn: "严肃的" }, { en: "silly", cn: "傻的" },
    ],
    nouns: [
      { en: "idea", cn: "主意" }, { en: "problem", cn: "问题" }, { en: "reason", cn: "原因" },
      { en: "result", cn: "结果" }, { en: "chance", cn: "机会" }, { en: "future", cn: "未来" },
      { en: "past", cn: "过去" }, { en: "dream", cn: "梦想" }, { en: "hope", cn: "希望" },
      { en: "feeling", cn: "感觉" }, { en: "knowledge", cn: "知识" }, { en: "experience", cn: "经验" },
      { en: "success", cn: "成功" }, { en: "health", cn: "健康" }, { en: "nature", cn: "自然" },
      { en: "science", cn: "科学" }, { en: "history", cn: "历史" }, { en: "culture", cn: "文化" },
      { en: "language", cn: "语言" }, { en: "subject", cn: "科目" }, { en: "exam", cn: "考试" },
      { en: "homework", cn: "作业" }, { en: "university", cn: "大学" }, { en: "college", cn: "学院" },
      { en: "job", cn: "工作" }, { en: "money", cn: "钱" }, { en: "food", cn: "食物" },
      { en: "animal", cn: "动物" }, { en: "plant", cn: "植物" }, { en: "earth", cn: "地球" },
    ],
    adverbs: [
      { en: "always", cn: "总是" }, { en: "never", cn: "从不" }, { en: "often", cn: "经常" },
      { en: "sometimes", cn: "有时" }, { en: "usually", cn: "通常" }, { en: "really", cn: "真正地" },
      { en: "very", cn: "非常" }, { en: "too", cn: "太" }, { en: "also", cn: "也" },
      { en: "together", cn: "一起" }, { en: "quickly", cn: "快速地" }, { en: "slowly", cn: "缓慢地" },
      { en: "carefully", cn: "仔细地" }, { en: "suddenly", cn: "突然地" }, { en: "probably", cn: "可能地" },
    ],
  },

  // L4 四级核心（高中/四级高频词）
  L4: {
    label: "L4 四级",
    desc: "大学英语四级核心词汇",
    verbs: [
      { en: "achieve", cn: "实现" }, { en: "achieve", cn: "达到" }, { en: "analyze", cn: "分析" },
      { en: "appreciate", cn: "欣赏" }, { en: "approach", cn: "接近" }, { en: "assume", cn: "假设" },
      { en: "attend", cn: "参加" }, { en: "attract", cn: "吸引" }, { en: "avoid", cn: "避免" },
      { en: "compare", cn: "比较" }, { en: "complete", cn: "完成" }, { en: "consider", cn: "考虑" },
      { en: "consist", cn: "组成" }, { en: "create", cn: "创造" }, { en: "describe", cn: "描述" },
      { en: "develop", cn: "发展" }, { en: "discover", cn: "发现" }, { en: "discuss", cn: "讨论" },
      { en: "encourage", cn: "鼓励" }, { en: "establish", cn: "建立" }, { en: "explain", cn: "解释" },
      { en: "express", cn: "表达" }, { en: "improve", cn: "改善" }, { en: "include", cn: "包括" },
      { en: "increase", cn: "增加" }, { en: "influence", cn: "影响" }, { en: "introduce", cn: "介绍" },
      { en: "manage", cn: "管理" }, { en: "obtain", cn: "获得" }, { en: "occur", cn: "发生" },
      { en: "offer", cn: "提供" }, { en: "organize", cn: "组织" }, { en: "perform", cn: "表现" },
      { en: "prefer", cn: "更喜欢" }, { en: "prevent", cn: "阻止" }, { en: "produce", cn: "生产" },
      { en: "provide", cn: "提供" }, { en: "realize", cn: "意识到" }, { en: "recognize", cn: "认出" },
      { en: "reduce", cn: "减少" }, { en: "require", cn: "需要" }, { en: "suggest", cn: "建议" },
      { en: "support", cn: "支持" }, { en: "survive", cn: "幸存" }, { en: "tend", cn: "倾向于" },
    ],
    adjectives: [
      { en: "available", cn: "可获得的" }, { en: "common", cn: "常见的" }, { en: "confident", cn: "自信的" },
      { en: "convenient", cn: "方便的" }, { en: "effective", cn: "有效的" }, { en: "efficient", cn: "高效的" },
      { en: "essential", cn: "必要的" }, { en: "expensive", cn: "昂贵的" }, { en: "familiar", cn: "熟悉的" },
      { en: "flexible", cn: "灵活的" }, { en: "frequent", cn: "频繁的" }, { en: "general", cn: "一般的" },
      { en: "individual", cn: "个人的" }, { en: "major", cn: "主要的" }, { en: "modern", cn: "现代的" },
      { en: "obvious", cn: "明显的" }, { en: "particular", cn: "特别的" }, { en: "positive", cn: "积极的" },
      { en: "possible", cn: "可能的" }, { en: "practical", cn: "实际的" }, { en: "proper", cn: "适当的" },
      { en: "regular", cn: "规律的" }, { en: "responsible", cn: "负责的" }, { en: "significant", cn: "重要的" },
      { en: "similar", cn: "相似的" }, { en: "specific", cn: "具体的" }, { en: "successful", cn: "成功的" },
      { en: "valuable", cn: "有价值的" }, { en: "various", cn: "各种各样的" }, { en: "necessary", cn: "必要的" },
    ],
    nouns: [
      { en: "ability", cn: "能力" }, { en: "advantage", cn: "优势" }, { en: "attention", cn: "注意力" },
      { en: "attitude", cn: "态度" }, { en: "behavior", cn: "行为" }, { en: "benefit", cn: "好处" },
      { en: "challenge", cn: "挑战" }, { en: "communication", cn: "交流" }, { en: "community", cn: "社区" },
      { en: "competition", cn: "竞争" }, { en: "condition", cn: "条件" }, { en: "consequence", cn: "结果" },
      { en: "decision", cn: "决定" }, { en: "development", cn: "发展" }, { en: "difference", cn: "差异" },
      { en: "education", cn: "教育" }, { en: "effect", cn: "影响" }, { en: "environment", cn: "环境" },
      { en: "evidence", cn: "证据" }, { en: "example", cn: "例子" }, { en: "factor", cn: "因素" },
      { en: "government", cn: "政府" }, { en: "growth", cn: "增长" }, { en: "industry", cn: "行业" },
      { en: "information", cn: "信息" }, { en: "interest", cn: "兴趣" }, { en: "knowledge", cn: "知识" },
      { en: "method", cn: "方法" }, { en: "opportunity", cn: "机会" }, { en: "opinion", cn: "观点" },
      { en: "organization", cn: "组织" }, { en: "population", cn: "人口" }, { en: "process", cn: "过程" },
      { en: "progress", cn: "进步" }, { en: "purpose", cn: "目的" }, { en: "quality", cn: "质量" },
      { en: "relationship", cn: "关系" }, { en: "research", cn: "研究" }, { en: "resource", cn: "资源" },
      { en: "responsibility", cn: "责任" }, { en: "situation", cn: "情况" }, { en: "solution", cn: "解决方案" },
      { en: "technology", cn: "技术" }, { en: "tradition", cn: "传统" }, { en: "value", cn: "价值" },
    ],
    adverbs: [
      { en: "actually", cn: "实际上" }, { en: "especially", cn: "尤其" }, { en: "especially", cn: "特别地" },
      { en: "generally", cn: "通常" }, { en: "however", cn: "然而" }, { en: "instead", cn: "相反" },
      { en: "probably", cn: "很可能" }, { en: "recently", cn: "最近" }, { en: "therefore", cn: "因此" },
      { en: "completely", cn: "完全地" }, { en: "certainly", cn: "当然" }, { en: "extremely", cn: "极其" },
    ],
  },
};

// 全量词汇（L1 + L2 + L3 + L4），供对话教学和单词本
function getAllVocab() {
  const all = [];
  // L1
  ALL_WORDS.forEach((w) => all.push({ en: w.en, cn: w.cn, level: "L1" }));
  // L2-L4
  ["L2", "L3", "L4"].forEach((lv) => {
    const level = VOCAB_LEVELS[lv];
    Object.keys(level).forEach((cat) => {
      if (cat === "label" || cat === "desc") return;
      level[cat].forEach((w) => all.push({ en: w.en, cn: w.cn, level: lv }));
    });
  });
  return all;
}

// 扩展游戏可用词库：L1 + L2（带 emoji 的都能玩闪卡和游戏）
GAME_WORDS = ALL_WORDS.concat(getL2Words());
