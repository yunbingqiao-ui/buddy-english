// SVG 矢量插画库：吉祥物 Buddy、模块图标、单词卡片插画
// 用真实卡通插画替代 emoji，提升质感

// ===== 吉祥物 Buddy 小熊（核心角色）=====
function buddySVG(emotion = "happy") {
  const face = {
    happy: `<circle cx="80" cy="88" r="5" fill="#3A2A1A"/><circle cx="120" cy="88" r="5" fill="#3A2A1A"/><path d="M88 106 Q100 118 112 106" stroke="#3A2A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    cheer: `<circle cx="80" cy="88" r="5" fill="#3A2A1A"/><circle cx="120" cy="88" r="5" fill="#3A2A1A"/><ellipse cx="100" cy="108" rx="12" ry="8" fill="#E76F51"/>`,
    thinking: `<circle cx="80" cy="88" r="5" fill="#3A2A1A"/><circle cx="120" cy="88" r="5" fill="#3A2A1A"/><path d="M90 110 Q100 102 110 110" stroke="#3A2A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  }[emotion] || `<circle cx="80" cy="88" r="5" fill="#3A2A1A"/><circle cx="120" cy="88" r="5" fill="#3A2A1A"/><path d="M88 106 Q100 118 112 106" stroke="#3A2A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="buddyFace" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#F7C66B"/><stop offset="100%" stop-color="#E8A94E"/>
      </radialGradient>
    </defs>
    <!-- 耳朵 -->
    <circle cx="50" cy="50" r="30" fill="#C88A3D"/>
    <circle cx="150" cy="50" r="30" fill="#C88A3D"/>
    <circle cx="50" cy="50" r="18" fill="#F3B45C"/>
    <circle cx="150" cy="50" r="18" fill="#F3B45C"/>
    <!-- 头 -->
    <circle cx="100" cy="105" r="72" fill="url(#buddyFace)"/>
    <!-- 腮红 -->
    <circle cx="62" cy="108" r="10" fill="#F9A08C" opacity=".6"/>
    <circle cx="138" cy="108" r="10" fill="#F9A08C" opacity=".6"/>
    <!-- 嘴巴区域 -->
    <ellipse cx="100" cy="100" rx="28" ry="22" fill="#FBE3B8"/>
    ${face}
    <!-- 鼻子 -->
    <ellipse cx="100" cy="96" rx="9" ry="7" fill="#5A4030"/>
    <!-- 蝴蝶结 -->
    <g transform="translate(100 34)">
      <path d="M0 0 L-16 -10 L-16 10 Z" fill="#F06292"/>
      <path d="M0 0 L16 -10 L16 10 Z" fill="#F06292"/>
      <circle cx="0" cy="0" r="5" fill="#E91E63"/>
    </g>
  </svg>`;
}

// ===== 模块菜单图标 =====
function alphabetIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="44" height="44" rx="10" fill="#fff" stroke="#E0E0E0" stroke-width="2"/>
    <text x="20" y="34" font-size="20" font-weight="bold" fill="#7C4DFF" text-anchor="middle">A</text>
    <text x="36" y="42" font-size="20" font-weight="bold" fill="#B388FF" text-anchor="middle">b</text>
    <text x="46" y="26" font-size="16" font-weight="bold" fill="#7C4DFF" text-anchor="middle">c</text>
  </svg>`;
}
function flashcardIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="12" y="10" width="40" height="44" rx="8" fill="#fff" stroke="#E0E0E0" stroke-width="2"/>
    <circle cx="32" cy="28" r="10" fill="#FFB300"/>
    <path d="M22 46 h20 M22 40 h12" stroke="#FF9800" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}
function gameIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="22" width="44" height="30" rx="15" fill="#fff" stroke="#E0E0E0" stroke-width="2"/>
    <circle cx="22" cy="32" r="3" fill="#333"/>
    <circle cx="42" cy="32" r="3" fill="#333"/>
    <path d="M18 40 q4 6 10 6 M36 40 q4 6 10 6" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="48" r="3" fill="#333"/>
  </svg>`;
}
function chatIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 14 h40 a8 8 0 0 1 8 8 v18 a8 8 0 0 1 -8 8 H28 L14 58 v-10 a8 8 0 0 1 -10 -8 V22 a8 8 0 0 1 8 -8z" fill="#fff" stroke="#E0E0E0" stroke-width="2"/>
    <circle cx="22" cy="32" r="3" fill="#2196F3"/>
    <circle cx="32" cy="32" r="3" fill="#2196F3"/>
    <circle cx="42" cy="32" r="3" fill="#2196F3"/>
  </svg>`;
}
function reportIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="14" y="10" width="36" height="44" rx="6" fill="#fff" stroke="#E0E0E0" stroke-width="2"/>
    <rect x="20" y="20" width="10" height="24" rx="3" fill="#F48FB1"/>
    <rect x="34" y="28" width="10" height="16" rx="3" fill="#FFB300"/>
    <path d="M22 50 h20" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}
function micIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="26" y="8" width="12" height="26" rx="6" fill="#fff"/>
    <path d="M18 30 a14 14 0 0 0 28 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M32 44 v8 M24 54 h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}
function listenIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 32 a14 14 0 0 1 28 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M24 32 a8 8 0 0 1 16 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M32 32 v12 M28 50 a4 4 0 0 1 8 0 v2 h-8 z" fill="#fff"/>
  </svg>`;
}
function matchIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 14 h14 l6 6 v18 a10 10 0 0 1 -10 10 h-10 a10 10 0 0 1 -10 -10 V24 a10 10 0 0 1 10 -10z" fill="#fff"/>
    <path d="M34 14 v6 h6" fill="#e0e0e0"/>
    <circle cx="28" cy="34" r="5" fill="#FF9800"/>
    <path d="M16 46 q4 4 8 0" stroke="#FF9800" stroke-width="2" fill="none"/>
  </svg>`;
}
function speakIconSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 34 v-4 a4 4 0 0 1 4 -4 h8 l12 -10 v32 l-12 -10 h-8 a4 4 0 0 1 -4 -4z" fill="#fff"/>
    <path d="M42 26 a10 10 0 0 1 0 12 M48 20 a18 18 0 0 1 0 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// ===== 单词卡片插画（每类词一张卡通图，比 emoji 更有质感）=====
// 用 emoji 作为图形主体 + 彩色圆底，视觉更统一可爱
function wordArt(emoji, color) {
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="56" fill="${color}"/>
    <circle cx="60" cy="60" r="56" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
    <text x="60" y="72" font-size="58" text-anchor="middle">${emoji}</text>
  </svg>`;
}

// 每个单词配置一个底色（柔和糖果色）
function wordColor(en) {
  const map = {
    cat:"#FFE0B2", dog:"#FFCCBC", bird:"#B3E5FC", fish:"#B2DFDB", rabbit:"#F8BBD0",
    bear:"#D7CCC8", pig:"#F8BBD0", cow:"#FFF9C4", lion:"#FFE082", monkey:"#C8E6C9",
    apple:"#FFCDD2", banana:"#FFF9C4", milk:"#E1F5FE", bread:"#D7CCC8", egg:"#FFFDE7",
    rice:"#F5F5F5", cake:"#F8BBD0", water:"#B3E5FC",
    red:"#FFCDD2", blue:"#BBDEFB", yellow:"#FFF9C4", green:"#C8E6C9", black:"#CFD8DC", white:"#ECEFF1",
    one:"#FFE0B2", two:"#FFCCBC", three:"#FFF9C4", four:"#C8E6C9", five:"#B3E5FC",
    six:"#D1C4E9", seven:"#F8BBD0", eight:"#B2DFDB", nine:"#FFE082", ten:"#FFCC80",
    eye:"#B3E5FC", ear:"#FFCCBC", nose:"#F8BBD0", mouth:"#FFCDD2", hand:"#FFE0B2",
    foot:"#D7CCC8", head:"#F8BBD0", hair:"#D7CCC8",
    dad:"#BBDEFB", mom:"#F8BBD0", baby:"#FFF9C4", grandma:"#E1BEE7", grandpa:"#CFD8DC",
    sister:"#F8BBD0", brother:"#B3E5FC",
  };
  return map[en] || "#FFF3E0";
}
