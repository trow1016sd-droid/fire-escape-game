/* 注音：把國字轉成右側帶直排注音的 HTML。
 *
 * READINGS：每個字在這個遊戲裡的讀音，格式是「注音 國字國字 | 注音 國字」。
 * PHRASES ：同一個字在某些詞裡讀音不同時，寫在這裡，會優先採用。
 * 「一」「不」的變調由程式判斷，不用寫。
 * content.js 用到新的國字時，要在 READINGS 補上，沒補的字只是不會出現注音。
 * 讀音依據與取捨整理在 docs/sources.md。
 */
const READINGS = `
ㄓㄤ 張 | ㄅㄧㄝ 憋 | ㄅㄧㄝˊ 別 | ㄅㄧㄠˇ 表 | ㄅㄧㄢ 邊 | ㄅㄧㄢˋ 變 | ㄅㄧㄥˋ 並 | ㄅㄧˊ 鼻 | ㄅㄧˇ 比 | ㄅㄨˋ 不步部 | ㄅㄚˇ 把 |
ㄅㄛ 玻 | ㄅㄛˊ 薄 | ㄅㄟˋ 被 | ㄅㄠ 包 | ㄅㄠˇ 保 | ㄅㄠˋ 報豹 | ㄅㄢˇ 板 | ㄅㄢˋ 半辦 | ㄅㄤ 幫 | ㄆㄧㄠ 飄 | ㄆㄧㄢˋ 片 |
ㄆㄧㄥˊ 平 | ㄆㄚˊ 爬 | ㄆㄛ 潑 | ㄆㄛˋ 破 | ㄆㄠˇ 跑 | ㄆㄢˋ 判 | ㄆㄣ 噴 | ㄆㄥˊ 朋 | ㄆㄥˋ 碰 | ㄇㄧㄝˋ 滅 | ㄇㄧㄠˇ 秒 |
ㄇㄧㄢˋ 面 | ㄇㄧㄥˊ 名 | ㄇㄨˋ 木 | ˙ㄇㄚ 嗎 | ㄇㄚˇ 馬 | ㄇㄛ 摸 | ˙ㄇㄜ 麼 | ㄇㄞˇ 買 | ㄇㄟˊ 沒 | ㄇㄟˇ 每 | ㄇㄠˊ 毛 |
˙ㄇㄣ 們 | ㄇㄣˊ 門 | ㄇㄤˊ 忙 | ㄈㄨˊ 服 | ㄈㄚˇ 法 | ㄈㄟˋ 費 | ㄈㄤ 方 | ㄈㄤˊ 房防 | ㄈㄥ 風 | ㄈㄥˋ 縫 | ㄉㄧㄠˋ 掉 |
ㄉㄧㄢˇ 點 | ㄉㄧㄢˋ 電 | ㄉㄧㄥˋ 定 | ㄉㄧˇ 底 | ㄉㄧˋ 地第 | ㄉㄨㄛ 多 | ㄉㄨㄛˇ 躲 | ㄉㄨㄟˋ 對 | ㄉㄨㄢˋ 斷 | ㄉㄨㄥ 東 |
ㄉㄨˊ 毒 | ㄉㄨˇ 堵 | ㄉㄨˋ 度 | ㄉㄚ 搭 | ㄉㄚˊ 答 | ㄉㄚˇ 打 | ㄉㄚˋ 大 | ˙ㄉㄜ 得的 | ㄉㄞˋ 代帶待 | ㄉㄠˋ 倒到道 |
ㄉㄡ 都 | ㄉㄢˋ 淡 | ㄉㄤˇ 擋 | ㄉㄥˇ 等 | ㄊㄧ 梯 | ㄊㄧㄠˊ 條 | ㄊㄧㄢ 天 | ㄊㄧㄥ 廳 | ㄊㄧㄥˊ 停 | ㄊㄧˊ 題 | ㄊㄧˇ 體 |
ㄊㄨㄟˋ 退 | ㄊㄨˊ 圖 | ㄊㄚ 它 | ㄊㄞˋ 太 | ㄊㄠˊ 逃桃 | ㄊㄡˊ 頭 | ㄊㄡˋ 透 | ㄊㄤˇ 躺 | ㄊㄤˋ 燙 | ㄋㄧˇ 你 | ㄋㄨㄥˊ 濃 |
ㄋㄚˊ 拿 | ㄋㄚˇ 哪 | ˙ㄋㄜ 呢 | ㄋㄢˊ 難 | ㄋㄥˊ 能 | ㄌㄧㄡˊ 留 | ㄌㄧㄢˇ 臉 | ㄌㄧㄤˇ 兩 | ㄌㄧˊ 璃離 | ㄌㄧˇ 裡 |
ㄌㄧˋ 立 | ㄌㄨˋ 路露 | ˙ㄌㄜ 了 | ㄌㄞˊ 來 | ㄌㄡˊ 樓 | ㄌㄤˊ 廊 | ㄌㄤˋ 浪 | ㄍㄨㄛ 鍋 | ㄍㄨㄛˋ 過 | ㄍㄨㄢ 關 |
ㄍㄨㄢˇ 管 | ㄍㄨㄣˇ 滾 | ㄍㄜˋ 個 | ㄍㄞˋ 蓋 | ㄍㄟˇ 給 | ㄍㄠ 高 | ㄍㄠˋ 告 | ㄍㄢˇ 趕 | ㄍㄥˋ 更 | ㄎㄨㄞˋ 快 |
ㄎㄨㄤˋ 況 | ㄎㄜˇ 可 | ㄎㄜˋ 刻客 | ㄎㄞ 開 | ㄎㄡˇ 口 | ㄎㄢˋ 看 | ㄏㄨ 呼 | ㄏㄨㄚ 花 | ㄏㄨㄚˋ 化畫話 | ㄏㄨㄛˇ 火 |
ㄏㄨㄛˋ 或 | ㄏㄨㄟˊ 回 | ㄏㄨㄟˋ 會 | ㄏㄨㄢˋ 換 | ㄏㄨˋ 護 | ㄏㄜˊ 合 | ㄏㄞˊ 還 | ㄏㄟ 黑 | ㄏㄠˇ 好 | ㄏㄡˋ 候後 |
ㄏㄢˇ 喊 | ㄏㄢˋ 和 | ㄏㄣˇ 很 | ㄐㄧ 機 | ㄐㄧㄚ 家 | ㄐㄧㄝ 接階 | ㄐㄧㄠ 交膠 | ㄐㄧㄠˋ 叫較 | ㄐㄧㄡˇ 久 | ㄐㄧㄡˋ 就救 |
ㄐㄧㄢ 間 | ㄐㄧㄢˇ 檢 | ㄐㄧㄢˋ 見 | ㄐㄧㄣ 巾 | ㄐㄧㄣˇ 緊 | ㄐㄧㄣˋ 進 | ㄐㄧㄤˇ 講 | ㄐㄧㄥ 經 | ㄐㄧㄥˇ 警 | ㄐㄧㄥˋ 境 |
ㄐㄧˊ 及急 | ㄐㄧˇ 己幾 | ㄐㄧˋ 繼 | ㄐㄩㄝˊ 決 | ㄐㄩˊ 局 | ㄐㄩˋ 具 | ㄑㄧㄝˇ 且 | ㄑㄧㄡˊ 求 | ㄑㄧㄢ 千 | ㄑㄧㄢˊ 前 |
ㄑㄧㄥ 清 | ㄑㄧㄥˊ 情 | ㄑㄧㄥˇ 請 | ㄑㄧˇ 起 | ㄑㄧˋ 器氣 | ㄑㄩㄝˋ 卻 | ㄑㄩㄢˊ 全 | ㄑㄩˇ 取 | ㄑㄩˋ 去 | ㄒㄧ 西 |
ㄒㄧㄚˋ 下 | ㄒㄧㄠ 消 | ㄒㄧㄠˇ 小 | ㄒㄧㄡˋ 袖 | ㄒㄧㄢ 先 | ㄒㄧㄢˇ 險顯 | ㄒㄧㄢˋ 現線 | ㄒㄧㄤˇ 響 | ㄒㄧㄥˇ 醒 | ㄒㄧˊ 熄 |
ㄒㄩㄢˇ 選 | ㄒㄩˋ 續 | ㄓ 知 | ㄓㄨㄟ 追 | ㄓㄨㄤ 裝 | ㄓㄨㄥ 中 | ㄓㄨㄥˋ 重 | ㄓㄨˇ 煮 | ㄓㄨˋ 住注 | ˙ㄓㄜ 著 | ㄓㄜˋ 這 |
ㄓㄠˇ 找 | ㄓㄥˇ 整 | ㄓˊ 直 | ㄓˇ 址指 | ㄔㄨ 出 | ㄔㄨㄢ 穿 | ㄔㄨㄤ 窗 | ㄔㄨㄤˊ 床 | ㄔㄨㄥ 沖衝 | ㄔㄨˊ 廚 | ㄔㄨˇ 楚 |
ㄔㄨˋ 觸 | ㄔㄚˊ 查 | ㄔㄡ 抽 | ㄔㄤˊ 長 | ㄔㄥ 稱 | ㄔㄥˊ 成 | ㄕ 失師濕 | ㄕㄨ 書 | ㄕㄨㄛ 說 | ㄕㄨㄟˇ 水 | ㄕㄠ 燒 |
ㄕㄡ 收 | ㄕㄡˇ 守手 | ㄕㄢˋ 扇 | ㄕㄣ 身 | ㄕㄣˊ 什 | ㄕㄤˋ 上 | ㄕㄥ 升聲 | ㄕˊ 拾時 | ㄕˇ 始 | ㄕˋ 事室是示適 |
ㄖㄨㄥˊ 容熔 | ㄖㄜˋ 熱 | ㄖㄣˊ 人 | ㄖㄣˋ 任 | ㄖㄤˋ 讓 | ˙ㄗ 子 | ㄗㄨㄛˇ 左 | ㄗㄨㄛˋ 做 | ㄗㄨㄟˋ 最 | ㄗㄨㄢ 鑽 |
ㄗㄞ 災 | ㄗㄞˋ 再在 | ㄗㄠ 糟 | ㄗㄡˇ 走 | ㄗㄣˇ 怎 | ㄗˋ 自 | ㄘㄨㄛˋ 錯 | ㄘㄨㄥˊ 從 | ㄘㄜˋ 廁 | ㄘㄞˊ 才 | ㄘㄞˋ 菜 |
ㄘˋ 次 | ㄙㄨㄛ 縮 | ㄙㄨㄛˇ 所 | ㄙㄨㄟˊ 隨 | ㄙㄨˋ 塑訴速 | ㄙㄞ 塞 | ㄙㄢˋ 散 | ㄧ 一衣 | ㄧㄚ 壓 | ㄧㄝˇ 也 | ㄧㄝˋ 夜 |
ㄧㄠˋ 要 | ㄧㄡˊ 油 | ㄧㄡˇ 友有 | ㄧㄡˋ 又右 | ㄧㄢ 煙 | ㄧㄢˊ 延 | ㄧㄣ 音 | ㄧㄤˋ 樣 | ㄧˇ 以已 | ㄧˋ 易 | ㄨ 屋 |
ㄨㄛˇ 我 | ㄨㄞˋ 外 | ㄨㄟˊ 危 | ㄨㄟˋ 為 | ㄨㄢˊ 完玩 | ㄨㄢˋ 萬 | ㄨㄣ 溫 | ㄨㄤˇ 往 | ㄨˇ 摀 | ㄨˋ 務 | ㄩㄝˋ 越 |
ㄩㄢˊ 員 | ㄩㄥˋ 用 | ㄩˋ 浴遇 | ㄢ 安 | ㄢˋ 案 | ㄦˊ 而`;

const PHRASES = {
  中毒: 'ㄓㄨㄥˋ ㄉㄨˊ',
  著火: 'ㄓㄠˊ ㄏㄨㄛˇ',
  重來: 'ㄔㄨㄥˊ ㄌㄞˊ',
  東西: 'ㄉㄨㄥ ˙ㄒㄧ'
};

const BOPOMOFO = {};
READINGS.split('|').forEach(part => {
  const [sound, chars] = part.trim().split(' ');
  for (const c of chars) BOPOMOFO[c] = sound;
});

/* 回傳每個字的讀音，沒有注音的字（標點、數字）是空字串 */
function soundsOf(text) {
  const chars = [...text], out = chars.map(c => BOPOMOFO[c] || '');
  for (const [word, sounds] of Object.entries(PHRASES)) {
    for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) sounds.split(' ').forEach((s, k) => { out[i + k] = s; });
  }
  chars.forEach((c, i) => {
    if (c !== '一' && c !== '不') return;
    const next = out[i + 1] || '';
    if (c === '不') { if (next.endsWith('ˋ')) out[i] = 'ㄅㄨˊ'; return; }
    /* 第一、比一比、句尾的「一」讀本調 */
    if (!next || chars[i - 1] === '第' || (i && chars[i - 1] === chars[i + 1])) return;
    out[i] = next.endsWith('ˋ') ? 'ㄧˊ' : 'ㄧˋ';
  });
  return out;
}

const TONES = { 'ˊ': 2, 'ˇ': 3, 'ˋ': 4, '˙': 5 };
/* 直排時「ㄧ」寫成橫的；部分字型只有直的字形，所以改用國字「一」顯示 */
const splitSound = s => {
  const marks = [...s].filter(c => !TONES[c]).map(c => (c === 'ㄧ' ? '一' : c));
  return { marks, tone: TONES[[...s].find(c => TONES[c])] || 1 };
};

/* 注音放在 CSS 的虛擬元素，所以複製文字或報讀時只會有國字。
 * iPhone 的瀏覽器不會自動在兩個注音字之間換行，要用 <wbr> 標出可以換行的地方；標點不放在行首。 */
function zh(text) {
  const sounds = soundsOf(text), chars = [...text];
  return chars.map((c, i) => {
    if (!sounds[i]) return c;
    const { marks, tone } = splitSound(sounds[i]);
    return `<span class="z t${tone}" style="--n:${marks.length}" data-z="${marks.join('&#10;')}">${c}</span>${sounds[i + 1] ? '<wbr>' : ''}`;
  }).join('');
}

/* 畫面裡的招牌字：以 (x, y) 為中心點與基線 */
function sign(x, y, size, text, fill = '#fff', weight = 700) {
  const chars = [...text], sounds = soundsOf(text);
  const widths = chars.map((c, i) => size * (sounds[i] ? 1.46 : /[！。，]/.test(c) ? .6 : 1));
  let left = x - widths.reduce((a, b) => a + b, 0) / 2, out = '';
  chars.forEach((c, i) => {
    out += `<text x="${left}" y="${y}" font-size="${size}" font-weight="${weight}">${c}</text>`;
    if (sounds[i]) {
      const { marks, tone } = splitSound(sounds[i]), f = size * .32, cx = left + size * 1.19, mid = y - size * .36;
      const top = mid - (marks.length - 1) * f / 2;
      out += `<g class="zy">${marks.map((m, k) => `<text x="${cx}" y="${top + k * f + f * .36}" text-anchor="middle" font-size="${f}" font-weight="700">${m}</text>`).join('')}`;
      const s = f * .34, tx = cx + f * .72, ty = top + (marks.length - 1) * f - f * .3;
      if (tone === 5) out += `<circle cx="${cx}" cy="${top - f * .72}" r="${f * .15}"/>`;
      else if (tone > 1) out += `<path d="${{ 2: `M${tx - s / 2} ${ty + s / 2}l${s} ${-s}`, 3: `M${tx - s / 2} ${ty - s / 2}l${s / 2} ${s}l${s / 2} ${-s}`, 4: `M${tx - s / 2} ${ty - s / 2}l${s} ${s}` }[tone]}" fill="none" stroke="${fill}" stroke-width="${f * .13}" stroke-linecap="round"/>`;
      out += '</g>';
    }
    left += widths[i];
  });
  return `<g fill="${fill}">${out}</g>`;
}
