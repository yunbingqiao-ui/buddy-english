// 主应用逻辑
const App = {
  currentCategory: "animals",
  fcIndex: 0,
  game: null, // 当前游戏状态
  micHolding: false,

  init() {
    Store.init();
    Chat.init();
    STT.init();

    this.renderStars();
    this.renderStaticSVG();
    this.initNav();
    this.initAlphabet();
    this.initFlashcard();
    this.initGame();
    this.initChat();
    this.initReport();
    this.initSettings();

    // 设置按钮
    const sb = document.createElement("button");
    sb.className = "setting-btn";
    sb.textContent = "⚙️";
    sb.onclick = () => document.getElementById("settingsModal").classList.add("show");
    document.body.appendChild(sb);

    // 首页吉祥物点击说话
    document.getElementById("homeMascot").onclick = () => TTS.speak("Hello! 我们一起学英语吧！", "en-US");

    this.initPWA();
  },

  // ===== PWA：注册 Service Worker + 添加到主屏幕引导 =====
  initPWA() {
    // 注册 Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    // 添加到主屏幕引导（iOS Safari 需要手动引导）
    this.showInstallHint();
  },
  showInstallHint() {
    // 只在独立环境外、且未提示过时显示
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches
      || window.navigator.standalone === true;
    if (isStandalone) return;
    if (localStorage.getItem("buddy_install_hint_done")) return;

    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
    const hint = document.createElement("div");
    hint.id = "installHint";
    hint.innerHTML = isIOS
      ? '📱 <b>添加到主屏幕：</b>点浏览器底部「分享」按钮 → 选「添加到主屏幕」，就能像 App 一样打开啦！<button class="ih-close">知道了</button>'
      : '📱 <b>安装成 App：</b>点浏览器右上角「⋮」菜单 → 选「安装应用/添加到主屏幕」，桌面就有图标啦！<button class="ih-close">知道了</button>';
    document.body.appendChild(hint);

    hint.querySelector(".ih-close").onclick = () => {
      hint.remove();
      localStorage.setItem("buddy_install_hint_done", "1");
    };
    // 8 秒后自动淡出
    setTimeout(() => { if (hint.parentNode) hint.remove(); }, 8000);
  },

  // ===== 静态 SVG 图标注入 =====
  renderStaticSVG() {
    document.getElementById("logoAvatar").innerHTML = buddySVG("happy");
    document.getElementById("mascotHero").innerHTML = buddySVG("happy");
    document.getElementById("mi-alphabet").innerHTML = alphabetIconSVG();
    document.getElementById("mi-flash").innerHTML = flashcardIconSVG();
    document.getElementById("mi-game").innerHTML = gameIconSVG();
    document.getElementById("mi-chat").innerHTML = chatIconSVG();
    document.getElementById("mi-report").innerHTML = reportIconSVG();
    document.getElementById("gi-listen").innerHTML = listenIconSVG();
    document.getElementById("gi-match").innerHTML = matchIconSVG();
    document.getElementById("gi-speak").innerHTML = speakIconSVG();
    document.getElementById("micBtn").innerHTML = micIconSVG();
  },

  // ===== 顶部星星 =====
  renderStars(bump) {
    const el = document.getElementById("starCount");
    el.textContent = "⭐ " + Store.data.stars;
    if (bump) {
      el.classList.remove("bump");
      void el.offsetWidth; // 重触发动画
      el.classList.add("bump");
    }
  },

  // ===== 奖励系统 =====
  // 星星粒子飘落
  spawnStarParticles(n) {
    const emojis = ["⭐", "🌟", "✨", "💛"];
    for (let i = 0; i < n; i++) {
      const p = document.createElement("div");
      p.className = "star-particle";
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      p.style.left = (20 + Math.random() * 60) + "%";
      p.style.top = (15 + Math.random() * 40) + "%";
      p.style.animationDelay = (Math.random() * 0.3) + "s";
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1800);
    }
  },
  // 大奖励弹窗（答对/连击时）
  showReward(text, stars) {
    const modal = document.getElementById("rewardModal");
    document.getElementById("rewardText").textContent = text;
    document.getElementById("rewardStars").textContent = "⭐".repeat(stars);
    document.getElementById("rewardBurst").innerHTML = buddySVG("cheer");
    modal.classList.add("show");
    this.spawnStarParticles(stars * 4 + 6);
    setTimeout(() => modal.classList.remove("show"), 1400);
  },
  // 连续答对累计
  comboUp() {
    if (!this.game) return;
    this.game.combo = (this.game.combo || 0) + 1;
  },
  comboReset() {
    if (this.game) this.game.combo = 0;
  },
  // 一句随机夸赞
  praise() {
    const list = [
      "太棒了！Great job! 🎉",
      "真厉害！Awesome! ⭐",
      "好聪明呀！So smart! 🌟",
      "哇，你做到了！You did it! 🎈",
      "真不错！Well done! 💛",
      "太厉害了！Amazing! 🏆",
    ];
    return list[Math.floor(Math.random() * list.length)];
  },

  // ===== 导航 =====
  initNav() {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => this.navigate(el.dataset.nav));
    });
  },
  navigate(page) {
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    const target = document.getElementById("page-" + page);
    target.classList.add("active");
    document.getElementById("main").scrollTop = 0;
    TTS.stop();

    if (page === "report") this.renderReport();
    if (page === "chat") this.scrollChatBottom();
  },

  // ===== 字母学习 =====
  initAlphabet() {
    this.renderAlphabetGrid();
    this.showAlphabet(0);
  },
  renderAlphabetGrid() {
    const grid = document.getElementById("alphabetGrid");
    grid.innerHTML = "";
    ALPHABET.forEach((item, i) => {
      const b = document.createElement("button");
      b.className = "letter-btn";
      b.innerHTML = `<span class="lb-upper">${item.letter}</span><span class="lb-lower">${item.lower}</span>`;
      b.onclick = () => {
        this.showAlphabet(i);
        TTS.speakLetter(item.letter);
      };
      grid.appendChild(b);
    });
  },
  showAlphabet(index) {
    const item = ALPHABET[index];
    const stage = document.getElementById("alphabetStage");
    stage.innerHTML = `
      <div class="letter-stage-card">
        <div class="letter-big">${item.letter}${item.lower}</div>
        <div class="letter-word-art">${wordArt(item.emoji, wordColor(item.word))}</div>
        <div class="letter-word">${item.word}</div>
        <div class="letter-cn">${item.cn}</div>
        <div class="letter-btns">
          <button class="letter-action" id="letterSay">🔊 读字母</button>
          <button class="letter-action" id="letterSpell">✏️ 拼单词 ${item.letter}-${item.word.split("").join("-")}</button>
        </div>
      </div>
    `;
    document.getElementById("letterSay").onclick = () => TTS.speakLetter(item.letter);
    document.getElementById("letterSpell").onclick = () => {
      TTS.spellWord({ en: item.word, cn: item.cn });
    };
    // 自动读字母
    setTimeout(() => TTS.speakLetter(item.letter), 300);
  },

  // ===== 单词闪卡 =====
  initFlashcard() {
    this.renderFcChips();
    this.renderFcCard();
    document.getElementById("btnChatHome").onclick = () => this.navigate("chat");
  },
  renderFcChips() {
    const wrap = document.getElementById("fcChips");
    wrap.innerHTML = "";
    Object.keys(WORD_DATA).forEach((key) => {
      const c = document.createElement("button");
      c.className = "chip" + (key === this.currentCategory ? " active" : "");
      c.textContent = WORD_DATA[key].label;
      c.onclick = () => {
        this.currentCategory = key;
        this.fcIndex = 0;
        this.renderFcChips();
        this.renderFcCard();
      };
      wrap.appendChild(c);
    });
  },
  getCurrentWords() {
    return WORD_DATA[this.currentCategory].words;
  },
  renderFcCard() {
    const words = this.getCurrentWords();
    const w = words[this.fcIndex];
    const stage = document.getElementById("fcStage");
    stage.innerHTML = `
      <div class="fc-card" id="fcCard">
        <div class="fc-art">${wordArt(w.emoji, wordColor(w.en))}</div>
        <div class="fc-word">${w.en}</div>
        <div class="fc-spell">${w.en.split("").join(" - ")}</div>
        <div class="fc-cn">${w.cn}</div>
        <div class="fc-phonics">🔊 点一下听发音 · ✏️ 拼读</div>
      </div>
      <div class="fc-nav">
        <button class="fc-btn prev" id="fcPrev" aria-label="上一个"></button>
        <button class="fc-sound" id="fcSound">${speakIconSVG()}</button>
        <button class="fc-spell-btn" id="fcSpell">✏️拼读</button>
        <button class="fc-btn next" id="fcNext" aria-label="下一个"></button>
      </div>
    `;
    document.getElementById("fcCard").onclick = () => {
      const card = document.getElementById("fcCard");
      card.classList.remove("flip");
      void card.offsetWidth;
      card.classList.add("flip");
      TTS.speakWord(w);
      if (!Store.data.learned[w.en]) {
        Store.markLearned(w.en);
        this.spawnStarParticles(4);
      }
    };
    document.getElementById("fcSound").onclick = () => TTS.speakWord(w);
    document.getElementById("fcSpell").onclick = () => TTS.spellWord({ en: w.en, cn: w.cn });
    document.getElementById("fcPrev").onclick = () => {
      this.fcIndex = (this.fcIndex - 1 + words.length) % words.length;
      this.renderFcCard();
    };
    document.getElementById("fcNext").onclick = () => {
      this.fcIndex = (this.fcIndex + 1) % words.length;
      this.renderFcCard();
    };
    setTimeout(() => TTS.speakWord(w), 300);
  },

  // ===== 游戏 =====
  initGame() {
    document.querySelectorAll("[data-game]").forEach((el) => {
      el.addEventListener("click", () => this.startGame(el.dataset.game));
    });
  },
  startGame(type) {
    this.game = { type, round: 0, score: 0, combo: 0 };
    document.getElementById("gameList").style.display = "none";
    if (type === "listen") this.gameListen();
    else if (type === "match") this.gameMatch();
    else if (type === "speak") this.gameSpeak();
  },
  endGame() {
    document.getElementById("gameList").style.display = "";
    document.querySelectorAll(".game-card").forEach((c) => c.classList.remove("active"));
    this.game = null;
  },

  // ===== 听音选图 =====
  gameListen() {
    const area = document.getElementById("gameArea");
    area.innerHTML = `
      <div class="game-card active">
        <div class="scene scene-forest"></div>
        <div class="game-title">👂 听音选图</div>
        <div class="game-prompt" id="listenPrompt">听一听，点对的图片</div>
        <div class="choices" id="listenChoices"></div>
        <button class="btn-round ghost" id="listenExit">完成</button>
      </div>
    `;
    document.getElementById("listenExit").onclick = () => this.endGame();
    this.listenRound();
  },
  listenRound() {
    if (this.game.round >= 6) {
      const stars = this.game.score;
      document.getElementById("listenPrompt").innerHTML = `🎉 完成啦！共得 <b style="color:#FF9800">${stars}</b> 颗星！`;
      this.showReward(this.praise(), Math.max(1, stars));
      TTS.speak("You are super! 你太棒啦！", "en-US");
      return;
    }
    const correct = GAME_WORDS[Math.floor(Math.random() * GAME_WORDS.length)];
    const wrongs = this.pickOthers(correct, 3);
    const options = this.shuffle([correct, ...wrongs]);
    const prompt = document.getElementById("listenPrompt");
    const choices = document.getElementById("listenChoices");
    prompt.textContent = "听一听，点对的图片";
    choices.innerHTML = "";
    options.forEach((w) => {
      const b = document.createElement("button");
      b.className = "choice";
      b.innerHTML = `<span class="c-art">${wordArt(w.emoji, wordColor(w.en))}</span><small>${w.en}</small>`;
      b.onclick = () => {
        if (b.classList.contains("correct") || b.classList.contains("wrong")) return;
        if (w.en === correct.en) {
          b.classList.add("correct");
          this.game.score++;
          this.comboUp();
          Store.addStars(1);
          Store.markLearned(correct.en);
          Store.addRecord("listen", correct.en, 1);
          this.renderStars(true);
          // 连击达到3次给额外奖励
          if (this.game.combo >= 3) {
            Store.addStars(1);
            this.renderStars(true);
            this.showReward("连击 " + this.game.combo + " 次！超厉害！🔥", 2);
            TTS.speak("Great combo! 连击太棒了！", "en-US");
          } else {
            this.spawnStarParticles(5);
            TTS.speak(this.praise().replace(/[🎉⭐🌟🎈💛🏆]/g, ""), "en-US");
          }
          setTimeout(() => { this.game.round++; this.listenRound(); }, 700);
        } else {
          b.classList.add("wrong");
          this.comboReset();
          TTS.speakWord(correct);
          setTimeout(() => { this.game.round++; this.listenRound(); }, 900);
        }
      };
      choices.appendChild(b);
    });
    setTimeout(() => TTS.speakWord(correct), 400);
  },
  pickOthers(word, n) {
    const pool = GAME_WORDS.filter((w) => w.en !== word.en);
    return this.shuffle(pool).slice(0, n);
  },
  shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  },

  // ===== 拖拽配对 =====
  gameMatch() {
    const area = document.getElementById("gameArea");
    const pairs = this.shuffle(GAME_WORDS).slice(0, 4);
    this.game.matchPairs = pairs;
    this.game.matched = 0;
    area.innerHTML = `
      <div class="game-card active">
        <div class="scene scene-sky"></div>
        <div class="game-title">🧩 拖拽配对</div>
        <div class="game-prompt" id="matchPrompt">把图片拖到对应的英文单词上</div>
        <div class="match-grid" id="matchGrid"></div>
        <button class="btn-round ghost" id="matchExit">完成</button>
      </div>
    `;
    document.getElementById("matchExit").onclick = () => this.endGame();
    const grid = document.getElementById("matchGrid");
    const pics = this.shuffle(pairs.map((p) => p.emoji));
    const words = this.shuffle(pairs.map((p) => p.en));
    pics.forEach((emoji) => {
      const d = document.createElement("div");
      d.className = "match-pic";
      d.draggable = true;
      d.innerHTML = `<span class="m-art">${wordArt(emoji, wordColor(pairs.find(p=>p.emoji===emoji).en))}</span>`;
      d.dataset.emoji = emoji;
      d.ondragstart = (e) => { d.classList.add("dragging"); e.dataTransfer.setData("text", emoji); };
      d.ondragend = () => d.classList.remove("dragging");
      grid.appendChild(d);
    });
    words.forEach((en) => {
      const d = document.createElement("div");
      d.className = "match-word";
      d.textContent = en;
      d.dataset.en = en;
      d.ondragover = (e) => e.preventDefault();
      d.ondrop = (e) => {
        e.preventDefault();
        const emoji = e.dataTransfer.getData("text");
        const pair = pairs.find((p) => p.emoji === emoji && p.en === en);
        if (pair) {
          d.style.borderColor = "#4CAF50";
          d.style.background = "#E8F5E9";
          d.innerHTML = `<span class="m-art" style="width:44px;height:44px;display:inline-block;vertical-align:middle;margin-right:6px">${wordArt(emoji, wordColor(en))}</span>${en}`;
          d.draggable = false;
          // 移除对应的图片
          document.querySelector(`.match-pic[data-emoji="${emoji}"]`).style.visibility = "hidden";
          Store.markLearned(en);
          Store.addStars(1);
          this.renderStars(true);
          this.spawnStarParticles(5);
          this.game.matched++;
          this.comboUp();
          TTS.speak("Great!", "en-US");
          if (this.game.matched === pairs.length) {
            setTimeout(() => {
              document.getElementById("matchPrompt").innerHTML = "🎉 全部配对成功！";
              this.showReward(this.praise(), 3);
              TTS.speak("Perfect! 全部对啦！", "en-US");
            }, 300);
          }
        } else {
          d.style.borderColor = "#F44336";
          this.comboReset();
          setTimeout(() => (d.style.borderColor = "#D8C8A8"), 500);
        }
      };
      grid.appendChild(d);
    });
  },

  // ===== 跟读打分 =====
  gameSpeak() {
    this.game.speakIndex = 0;
    this.game.speakWords = this.shuffle(GAME_WORDS).slice(0, 5);
    this.game.speakTotal = 0;
    const area = document.getElementById("gameArea");
    area.innerHTML = `
      <div class="game-card active">
        <div class="scene scene-space"></div>
        <div class="game-title" style="color:#FFE082">🎤 跟读打分</div>
        <div class="speak-target" id="speakTarget"></div>
        <div class="speak-word" id="speakWord" style="color:#FFE082"></div>
        <div class="speak-score" id="speakScore" style="color:#fff">大声读出来拿星星哦～</div>
        <button class="btn-round" id="speakBtn">🎤 按住读</button>
        <button class="btn-round ghost" id="speakExit">完成</button>
      </div>
    `;
    document.getElementById("speakExit").onclick = () => this.endGame();
    this.speakShow();
  },
  speakShow() {
    if (this.game.speakIndex >= this.game.speakWords.length) {
      const stars = this.game.speakTotal;
      document.getElementById("speakScore").innerHTML = `🎉 完成！共得 <b style="color:#FFE082">${stars}</b> 颗星！`;
      this.showReward(this.praise(), Math.max(1, stars));
      TTS.speak("Well done! 你太棒啦！", "en-US");
      return;
    }
    const w = this.game.speakWords[this.game.speakIndex];
    document.getElementById("speakTarget").innerHTML = `<div class="s-art">${wordArt(w.emoji, wordColor(w.en))}</div>`;
    document.getElementById("speakWord").textContent = w.en;
    document.getElementById("speakScore").textContent = "先听一遍，再按住读";
    TTS.speakWord(w);
    const btn = document.getElementById("speakBtn");
    btn.textContent = "🎤 按住读";
    btn.classList.remove("recording");
    btn.onpointerdown = () => {
      btn.classList.add("recording");
      btn.textContent = "🔴 正在听…";
      TTS.stop();
      STT.start(
        (text) => { this.speakJudge(text, w, btn); },
        () => { btn.classList.remove("recording"); btn.textContent = "🎤 按住读"; },
        () => {
          btn.classList.remove("recording");
          btn.textContent = "🎤 按住读";
          document.getElementById("speakScore").textContent = "没听清，再试一次～";
        }
      );
    };
    btn.onpointerup = () => STT.stop();
    btn.onpointerleave = () => STT.stop();
  },
  speakJudge(text, w, btn) {
    const cleaned = text.toLowerCase().replace(/[^a-z ]/g, "").trim();
    const target = w.en.toLowerCase();
    let score = 0;
    if (cleaned === target) score = 3;
    else if (cleaned.includes(target) || target.includes(cleaned)) score = 2;
    else if (this.levenshtein(cleaned, target) <= Math.max(1, Math.floor(target.length / 3))) score = 2;
    else if (cleaned.length > 0) score = 1;

    if (score >= 2) {
      this.game.speakTotal += score;
      this.comboUp();
      Store.addStars(score);
      Store.markLearned(w.en);
      Store.addRecord("speak", w.en, score);
      this.renderStars(true);
      document.getElementById("speakScore").innerHTML = `<b style="color:#FFE082">⭐ 得 ${score} 颗星！</b> ${this.praise()}`;
      this.spawnStarParticles(score * 3);
      TTS.speak("Very good!", "en-US");
      if (this.game.combo >= 3) this.showReward("连击 " + this.game.combo + " 次！🔥", 2);
    } else if (score === 1) {
      document.getElementById("speakScore").textContent = "再大声一点试试～ 💪";
      TTS.speakWord(w);
      return;
    } else {
      document.getElementById("speakScore").textContent = "没听清，再试一次～";
      TTS.speakWord(w);
      return;
    }
    this.game.speakIndex++;
    setTimeout(() => this.speakShow(), 1000);
  },
  levenshtein(a, b) {
    if (!a || !b) return Math.max(a.length || 0, b.length || 0);
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
    return dp[m][n];
  },

  // ===== 聊天 =====
  initChat() {
    const mic = document.getElementById("micBtn");
    const send = document.getElementById("sendBtn");
    const input = document.getElementById("chatText");

    mic.onpointerdown = () => {
      this.micHolding = true;
      mic.classList.add("recording");
      TTS.stop();
      STT.start(
        (text) => { this.addMsg("me", text); this.buddyReply(text); },
        () => mic.classList.remove("recording"),
        () => {
          mic.classList.remove("recording");
          this.addMsg("buddy", "（没听清，可以打字告诉我哦～）");
        }
      );
    };
    mic.onpointerup = () => STT.stop();
    mic.onpointerleave = () => { if (this.micHolding) STT.stop(); };

    send.onclick = () => {
      const t = input.value.trim();
      if (!t) return;
      input.value = "";
      this.addMsg("me", t);
      this.buddyReply(t);
    };
    input.onkeydown = (e) => { if (e.key === "Enter") send.click(); };
  },
  addMsg(role, text) {
    const box = document.getElementById("chatBox");
    const d = document.createElement("div");
    d.className = "msg " + (role === "me" ? "me" : "buddy");
    d.innerHTML = `${text}<span class="speak-tag" title="播放">🔊</span>`;
    d.querySelector(".speak-tag").onclick = () => TTS.speak(text, role === "me" ? "zh-CN" : "auto");
    box.appendChild(d);
    Store.addChat(role, text);
    this.scrollChatBottom();
  },
  async buddyReply(userText) {
    this.addMsg("buddy", "🤔…");
    const lastMsg = document.querySelector("#chatBox .msg:last-child");
    try {
      let reply;
      if (Chat.available()) {
        reply = await Chat.send(userText);
      } else {
        reply = this.offlineReply(userText);
      }
      lastMsg.innerHTML = `${reply}<span class="speak-tag" title="播放">🔊</span>`;
      lastMsg.querySelector(".speak-tag").onclick = () => TTS.speak(reply);
      Store.data.chatLog[Store.data.chatLog.length - 1] = { role: "buddy", text: reply, time: Date.now() };
      Store.save();
      TTS.speak(reply);
    } catch (e) {
      lastMsg.innerHTML = `（Buddy开小差了😅 说点别的试试吧）<span class="speak-tag">🔊</span>`;
    }
    this.scrollChatBottom();
  },
  offlineReply(text) {
    const t = text.toLowerCase();
    if (/hello|hi|你好|嗨/.test(t)) return "Hello! (你好) 见到你真开心！🐻";
    if (/cat|猫/.test(t)) return "Cat! (猫) 喵喵喵～ 🐱";
    if (/dog|狗/.test(t)) return "Dog! (狗) 汪汪汪～ 🐶";
    if (/apple|苹果/.test(t)) return "Apple! (苹果) 红红的，真好吃 🍎";
    if (/color|颜色|red|blue|green|yellow/.test(t)) return "颜色真有趣！Red 红色、Blue 蓝色、Green 绿色、Yellow 黄色 🌈";
    if (/number|数字|one|two|three/.test(t)) return "数一数：One 一、Two 二、Three 三！🔢";
    if (/name|名字|你叫什么/.test(t)) return "我叫 Buddy！(我叫Buddy) 是一只小熊 🐻 你呢？";
    return "Great! (真棒) 你太厉害了！⭐ 想学哪个单词呀？";
  },
  scrollChatBottom() {
    const box = document.getElementById("chatBox");
    box.scrollTop = box.scrollHeight;
  },

  // ===== 报告 =====
  initReport() {},
  renderReport() {
    const learned = Object.keys(Store.data.learned);
    const total = Store.getTotalWords();
    const pct = Math.round((learned.length / total) * 100);
    const records = Store.data.records.slice(-10).reverse();
    const body = document.getElementById("reportBody");
    body.innerHTML = `
      <div class="stat-cards">
        <div class="stat-card"><div class="num">${Store.data.stars}</div><div class="lbl">⭐ 星星</div></div>
        <div class="stat-card"><div class="num">${learned.length}</div><div class="lbl">📚 掌握单词</div></div>
        <div class="stat-card"><div class="num">${records.length ? records[0].word || "-" : "-"}</div><div class="lbl">🕒 最近练习</div></div>
      </div>
      <div class="report-section">
        <h3>📈 学习进度</h3>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <p style="margin-top:8px;font-size:14px;color:var(--text-light)">已掌握 ${learned.length} / ${total} 个单词（${pct}%）</p>
      </div>
      <div class="report-section">
        <h3>✅ 已学会的单词</h3>
        <div>
          ${learned.length ? learned.map((en) => {
            const w = GAME_WORDS.find((x) => x.en === en);
            return `<span class="learned-word">${w ? w.emoji : ""} <span class="e">${en}</span> ${w ? w.cn : ""}</span>`;
          }).join("") : "<span style='color:var(--text-light)'>还没有学会的单词，快去学一学吧～</span>"}
        </div>
      </div>
      <div class="report-section">
        <h3>🕒 最近练习记录</h3>
        <div>
          ${records.length ? records.map((r) => {
            const typeMap = { listen: "👂听音", speak: "🎤跟读", match: "🧩配对" };
            return `<div style="padding:6px 0;font-size:14px;border-bottom:1px solid #F5EDDD">${typeMap[r.type] || r.type} · ${r.word} ${r.score ? "⭐".repeat(r.score) : ""} <span style="color:var(--text-light);float:right">${r.time}</span></div>`;
          }).join("") : "<span style='color:var(--text-light)'>还没有练习记录</span>"}
        </div>
      </div>
      <button class="btn-reset" id="resetBtn">清空所有数据</button>
    `;
    document.getElementById("resetBtn").onclick = () => {
      if (confirm("确定清空所有学习数据吗？此操作不可恢复！")) {
        Store.reset();
        this.renderStars();
        this.renderReport();
      }
    };
  },

  // ===== 设置 =====
  initSettings() {
    const keyInput = document.getElementById("apiKeyInput");
    const baseInput = document.getElementById("apiBaseInput");
    keyInput.value = Chat.apiKey;
    baseInput.value = Chat.apiBase;
    document.getElementById("closeSettings").onclick = () =>
      document.getElementById("settingsModal").classList.remove("show");
    document.getElementById("saveSettings").onclick = () => {
      Chat.setConfig(keyInput.value.trim(), baseInput.value.trim());
      document.getElementById("settingsModal").classList.remove("show");
      this.addMsg("buddy", Chat.available() ? "配置成功！现在可以和我用 AI 聊天啦～ 🎉" : "已清空配置，聊天用离线模式～");
    };
  },
};

document.addEventListener("DOMContentLoaded", () => App.init());
