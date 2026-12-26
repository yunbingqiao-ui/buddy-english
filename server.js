// Buddy英语乐园 完整后端（讯飞语音识别 + DeepSeek 对话）
// 作用：Key 全部放服务器端，前端不暴露；同时解决讯飞接口的跨域和签名问题。
//
// 使用步骤：
//   1. npm install express cors ws crypto
//   2. 在下方 CONFIG 填好 4 个 Key（或设置环境变量）
//   3. node server.js  （默认端口 3000）
//   4. 前端「⚙️设置」里「后端地址」填：http://你的服务器地址:3000
//
// 环境变量（可选，优先于下方 CONFIG）：
//   DEEPSEEK_API_KEY   XF_APPID   XF_API_KEY   XF_API_SECRET

const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const WebSocket = require("ws");

// 本地开发：手动加载 .env（无 dotenv 依赖）
try {
  const fs = require("fs");
  if (fs.existsSync(".env")) {
    const lines = fs.readFileSync(".env", "utf8").split("\n");
    lines.forEach((l) => {
      const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    });
  }
} catch (e) {}

// ===== 配置（Key 通过环境变量注入，不要写死在代码里）=====
// 本地开发：可以临时填下面默认值；部署到 Render 时用环境变量
const CONFIG = {
  deepseekKey: process.env.DEEPSEEK_API_KEY || "",
  xfAppId: process.env.XF_APPID || "",
  xfApiKey: process.env.XF_API_KEY || "",
  xfApiSecret: process.env.XF_API_SECRET || "",
};
const PORT = process.env.PORT || 3000;

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.static(__dirname)); // 顺便托管前端静态文件

// ===== 讯飞语音听写（iat）相关 =====
const XF_IAT_HOST = "iat-api.xfyun.cn";
const XF_IAT_PATH = "/v2/iat";

// 生成讯飞鉴权 URL（含签名）
function buildXfUrl() {
  const date = new Date().toUTCString();
  const host = XF_IAT_HOST;
  const signatureOrigin = `host: ${host}\ndate: ${date}\nGET ${XF_IAT_PATH} HTTP/1.1`;
  const signatureSha = crypto
    .createHmac("sha256", CONFIG.xfApiSecret)
    .update(signatureOrigin)
    .digest("base64");
  const authorizationOrigin = `api_key="${CONFIG.xfApiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signatureSha}"`;
  const authorization = Buffer.from(authorizationOrigin).toString("base64");
  const url =
    `wss://${host}${XF_IAT_PATH}?authorization=${authorization}` +
    `&date=${encodeURIComponent(date)}&host=${host}`;
  return url;
}

// ===== 语音识别：前端上传音频 → 返回文字 =====
app.post("/stt", async (req, res) => {
  const { audio } = req.body; // base64 WAV 音频（16k/16bit/单声道）
  if (!audio) return res.status(400).json({ error: "audio 字段缺失" });

  let audioBuf = Buffer.from(audio, "base64");
  // 剥掉 WAV 头（44 字节），讯飞要纯 PCM
  if (audioBuf.length > 44 && audioBuf.slice(0, 4).toString() === "RIFF") {
    audioBuf = audioBuf.slice(44);
  }
  const url = buildXfUrl();
  const ws = new WebSocket(url);

  let text = "";
  let done = false;

  const timeout = setTimeout(() => {
    if (!done) { done = true; try { ws.close(); } catch (e) {} res.status(504).json({ error: "识别超时" }); }
  }, 15000);

  ws.on("open", () => {
    // 发送第一帧：参数
    ws.send(JSON.stringify({
      common: { app_id: CONFIG.xfAppId },
      business: {
        language: "zh_cn", domain: "iat", accent: "mandarin",
        vad_eos: 2000, ptt: 0,
      },
      data: { status: 0, format: "audio/L16;rate=16000", encoding: "raw", audio: "" },
    }));
    // 发送音频数据（分片）
    const chunkSize = 4096;
    for (let i = 0; i < audioBuf.length; i += chunkSize) {
      const chunk = audioBuf.slice(i, i + chunkSize).toString("base64");
      ws.send(JSON.stringify({ data: { status: 1, format: "audio/L16;rate=16000", encoding: "raw", audio: chunk } }));
    }
    // 发送结束帧
    ws.send(JSON.stringify({ data: { status: 2, format: "audio/L16;rate=16000", encoding: "raw", audio: "" } }));
  });

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.code !== 0) {
        if (!done) { done = true; clearTimeout(timeout); try { ws.close(); } catch (e) {} res.json({ error: "讯飞错误: " + msg.message }); }
        return;
      }
      if (msg.data && msg.data.result) {
        const ws = msg.data.result.ws || [];
        ws.forEach((w) => {
          w.cw.forEach((c) => { text += c.w; });
        });
      }
      if (msg.data && msg.data.status === 2) {
        if (!done) { done = true; clearTimeout(timeout); try { ws.close(); } catch (e) {} res.json({ text }); }
      }
    } catch (e) {
      if (!done) { done = true; clearTimeout(timeout); res.status(500).json({ error: e.message }); }
    }
  });

  ws.on("error", (e) => {
    if (!done) { done = true; clearTimeout(timeout); res.status(500).json({ error: "讯飞连接失败: " + e.message }); }
  });
});

// ===== DeepSeek 对话 =====
app.post("/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages 字段缺失" });
  }
  try {
    const resp = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + CONFIG.deepseekKey,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages,
        temperature: 0.7,
        max_tokens: 150,
      }),
    });
    if (!resp.ok) {
      const err = await resp.text();
      return res.status(resp.status).json({ error: err.slice(0, 200) });
    }
    const json = await resp.json();
    res.json(json);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log("✅ Buddy 后端已启动：http://localhost:" + PORT);
  console.log("   前端「后端地址」填：http://你的服务器IP:" + PORT);
  if (CONFIG.deepseekKey.startsWith("sk-你的")) console.log("⚠️ 请先填好 DeepSeek Key");
  if (CONFIG.xfAppId.startsWith("你的")) console.log("⚠️ 请先填好讯飞 APPID/APIKey/APISecret");
});
