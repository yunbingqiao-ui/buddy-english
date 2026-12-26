// 语音合成 TTS：英文用英文发音，中文用中文发音
const TTS = {
  speak(text, lang) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || (isEnglish(text) ? "en-US" : "zh-CN");
    u.rate = 0.45;  // 更慢速，适合幼儿
    u.pitch = 1.15;  // 稍微活泼
    // 选一个英文/中文声音
    const voices = window.speechSynthesis.getVoices();
    const target = u.lang.startsWith("en") ? "en" : "zh";
    const v = voices.find((x) => x.lang.toLowerCase().startsWith(target));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  },

  speakWord(word) {
    this.speak(word.en, "en-US");
  },

  // 字母发音（字母名）
  speakLetter(letter) {
    this.speak(letter.toUpperCase(), "en-US");
  },

  // 单词拼读：逐字母 + 完整词 + 中文（如 e-g-g → egg → 鸡蛋）
  spellWord(word) {
    if (!window.speechSynthesis) return;
    const en = word.en || word;
    const cn = word.cn || "";
    const letters = en.split("");
    this.stop();
    const u = new SpeechSynthesisUtterance(letters.join(", "));
    u.lang = "en-US";
    u.rate = 0.45;
    u.pitch = 1.1;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find((x) => x.lang.toLowerCase().startsWith("en"));
    if (v) u.voice = v;
    // 拼读完 → 读完整英文 → 读中文
    u.onend = () => {
      setTimeout(() => {
        this.speakWord({ en: en });
        // 英文读完后再读中文
        setTimeout(() => {
          if (cn) this.speak(cn, "zh-CN");
        }, 900);
      }, 400);
    };
    window.speechSynthesis.speak(u);
  },

  stop() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  },
};

function isEnglish(text) {
  return /^[a-zA-Z\s.,!?'"-]*$/.test(text);
}

// 语音识别 STT：优先用讯飞（走后端 /stt），不支持时回退浏览器 Web Speech API
const STT = {
  recognition: null,
  isListening: false,
  mediaRecorder: null,
  audioChunks: [],
  stream: null,

  init() {
    // Web Speech 作为备选
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      this.recognition = new SR();
      this.recognition.lang = "zh-CN";
      this.recognition.interimResults = false;
      this.recognition.continuous = false;
    }
  },

  // 是否启用讯飞（后端地址已配置时）
  useXfyun() {
    return !!(Chat && Chat.apiBase);
  },

  // 开始录音识别（统一入口）
  start(onResult, onEnd, onError) {
    if (this.useXfyun()) {
      this.startXfyun(onResult, onEnd, onError);
    } else {
      this.startWebSpeech(onResult, onEnd, onError);
    }
  },

  // 讯飞识别：录音 → 后端 /stt
  async startXfyun(onResult, onEnd, onError) {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.audioChunks.push(e.data);
      };
      this.mediaRecorder.onstop = async () => {
        this.isListening = false;
        try {
          const blob = new Blob(this.audioChunks, { type: this.mediaRecorder.mimeType || "audio/webm" });
          const wavBlob = await this.blobToWav(blob);
          const base64 = await this.blobToBase64(wavBlob);
          const resp = await fetch(Chat.apiBase.replace(/\/$/, "") + "/stt", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audio: base64 }),
          });
          const json = await resp.json();
          if (json.text) {
            onResult(json.text);
          } else {
            if (onError) onError(json.error || "识别失败");
          }
        } catch (e) {
          if (onError) onError("识别失败：" + e.message);
        } finally {
          if (this.stream) { this.stream.getTracks().forEach((t) => t.stop()); }
          if (onEnd) onEnd();
        }
      };
      this.mediaRecorder.start();
      this.isListening = true;
    } catch (e) {
      this.isListening = false;
      if (onError) onError("无法访问麦克风：" + e.message);
    }
  },

  // 浏览器 Web Speech 备选
  startWebSpeech(onResult, onEnd, onError) {
    if (!this.recognition) {
      if (onError) onError("当前浏览器不支持语音识别，请配置后端或使用 Chrome");
      return;
    }
    try {
      this.recognition.onresult = (e) => {
        const text = e.results[0][0].transcript;
        onResult(text);
      };
      this.recognition.onend = () => {
        this.isListening = false;
        if (onEnd) onEnd();
      };
      this.recognition.onerror = (e) => {
        this.isListening = false;
        if (onError) onError(e.error);
      };
      this.isListening = true;
      this.recognition.start();
    } catch (e) {
      this.isListening = false;
    }
  },

  stop() {
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      this.mediaRecorder.stop();
    } else if (this.recognition) {
      try { this.recognition.stop(); } catch (e) {}
    }
  },

  // 工具：Blob → WAV（16k/16bit/单声道，讯飞要求）
  async blobToWav(audioBlob) {
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    audioCtx.close();

    const numChannels = 1; // 单声道
    const sampleRate = 16000; // 16k
    // 重采样到 16k
    const offlineCtx = new OfflineAudioContext(1, Math.ceil(audioBuffer.duration * sampleRate), sampleRate);
    const src = offlineCtx.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(offlineCtx.destination);
    src.start();
    const rendered = await offlineCtx.startRendering();
    const pcm = rendered.getChannelData(0);

    // 转 16bit PCM
    const buffer = new ArrayBuffer(44 + pcm.length * 2);
    const view = new DataView(buffer);
    // WAV 头
    const writeString = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeString(0, "RIFF");
    view.setUint32(4, 36 + pcm.length * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // 单声道
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, pcm.length * 2, true);
    // PCM 数据
    let offset = 44;
    for (let i = 0; i < pcm.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, pcm[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Blob([buffer], { type: "audio/wav" });
  },

  blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  },
};

// 预加载声音列表
if (window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
