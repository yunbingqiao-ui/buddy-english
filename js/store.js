// 数据存储层：学习进度、星星、掌握词汇、练习记录（存浏览器本地）
const Store = {
  KEY: "buddy_english_data",
  data: null,

  init() {
    const raw = localStorage.getItem(this.KEY);
    if (raw) {
      try { this.data = JSON.parse(raw); } catch (e) { this.data = null; }
    }
    if (!this.data) {
      this.data = {
        stars: 0,           // 总星星数
        learned: {},        // 已掌握单词 {en: true}
        records: [],        // 练习记录 [{type, word, time, score}]
        chatLog: [],        // 聊天记录（最近）
      };
    }
    this.save();
  },

  save() {
    localStorage.setItem(this.KEY, JSON.stringify(this.data));
  },

  addStars(n) {
    this.data.stars += n;
    this.save();
  },

  markLearned(word) {
    if (!this.data.learned[word]) {
      this.data.learned[word] = true;
      this.save();
    }
  },

  addRecord(type, word, score) {
    this.data.records.push({
      type, word, score,
      time: new Date().toLocaleString("zh-CN"),
    });
    if (this.data.records.length > 200) this.data.records.shift();
    this.save();
  },

  addChat(role, text) {
    this.data.chatLog.push({ role, text, time: Date.now() });
    if (this.data.chatLog.length > 50) this.data.chatLog.shift();
    this.save();
  },

  getLearnedCount() {
    return Object.keys(this.data.learned).length;
  },

  getTotalWords() {
    return GAME_WORDS.length;
  },

  reset() {
    localStorage.removeItem(this.KEY);
    this.init();
  },
};
