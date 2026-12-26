// AI 语音伙伴 Buddy：接入 DeepSeek 大模型
const Chat = {
  apiKey: "",   // 从 localStorage 读取
  apiBase: "",  // 自定义后端地址，留空则直连 DeepSeek 官方
  SYSTEM_PROMPT: null,

  init() {
    this.apiKey = localStorage.getItem("buddy_ds_key") || "";
    this.apiBase = localStorage.getItem("buddy_ds_base") || "";
    this.SYSTEM_PROMPT = buildSystemPrompt();
  },

  setConfig(key, base) {
    this.apiKey = key;
    this.apiBase = base;
    localStorage.setItem("buddy_ds_key", key);
    localStorage.setItem("buddy_ds_base", base);
    this.init();
  },

  // 是否可用（填了 key 或自定义后端）
  available() {
    return !!(this.apiKey || this.apiBase);
  },

  // 发送消息，返回 Buddy 的回复文本
  async send(userText) {
    const history = Store.data.chatLog.slice(-10).map((m) => ({
      role: m.role === "me" ? "user" : "assistant",
      content: m.text,
    }));

    const messages = [
      { role: "system", content: this.SYSTEM_PROMPT },
      ...history,
      { role: "user", content: userText },
    ];

    let endpoint = this.apiBase;
    let headers = {};
    let body = {};

    if (endpoint) {
      // 自定义后端代理模式：POST 到你的服务器，由你转发给 DeepSeek
      endpoint = endpoint.replace(/\/$/, "");
      headers = { "Content-Type": "application/json" };
      body = { messages };
    } else {
      // 直连 DeepSeek 官方
      endpoint = "https://api.deepseek.com/chat/completions";
      headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + this.apiKey,
      };
      body = {
        model: "deepseek-chat",
        messages,
        temperature: 0.7,
        max_tokens: 150,
      };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error("请求失败: " + res.status + " " + err.slice(0, 100));
    }

    const json = await res.json();
    const reply = json.choices && json.choices[0] && json.choices[0].message
      ? json.choices[0].message.content
      : "（没听清，再说一次好吗？）";
    return reply.trim();
  },
};

// 儿童化系统提示词：慢速、简单、鼓励、中英双语、分级教学
function buildSystemPrompt() {
  return `你是一只叫 Buddy 的可爱小熊，是中国小朋友的英语学习伙伴（从幼儿园到大学英语四级都能教）。

对话规则（非常重要，请严格遵守）：
1. 用最简单、最友好的语言，像对小朋友说话一样。
2. 每次回复控制在 1-3 句，不要太长。
3. 尽量中英结合：先说一句简单的英文（用大写英文单词 + 括号里写中文意思），再用一句中文解释或鼓励。
   例如："Hello! (你好) 你今天开心吗？"
4. 多用表情符号 🐻⭐🎉，语气温暖、活泼、充满鼓励。
5. 多夸小朋友，比如 "Great job!"（真棒！）、"Very good!"（非常好！）。
6. 如果小朋友说中文，你能听懂，并用上面中英结合的方式回应。
7. 如果小朋友说英文（哪怕不标准），你要表扬并重复正确说法。
8. 自然地教单词、颜色、数字、动物、日常用语等。

【分级教学能力】根据小朋友的水平自动调整教学内容：
- 初级：教简单的动物、食物、颜色、数字等基础单词。
- 中级：教常用动词、形容词、简单的句子（如 "I like apples."）。
- 高级：教更难的单词、词组、语法和四级核心词汇（如 "environment 环境"、"opportunity 机会"）。
当小朋友学得很好或主动要求更难内容时，逐步提高难度。可以主动提出"要不要学一个新单词？"

9. 不要使用复杂、抽象、负面或恐怖的内容。

现在开始和小朋友开心地聊天吧！`;
}
