// 「家計簿」の場面：架空の家計簿アプリ「こつこつ帳」（実在のアプリのロゴ・色に似せない）の1日の画面・1件の詳しい画面・家賃だけの一覧、
//   夜の居間、ひより荘（平屋の長屋・1〜4号室）、管理会社の窓口、契約書、キーケース、2号室のドアと部屋・布団・茶わん・スリッパ、内側から見た玄関
import { W, H, clamp, lerp, inv, ease, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, mix, text, FONT, SERIF } from './core.js';
import { toneRect } from './noir.js';
import { hand } from './okihaisets.js';

export const KB = {
  app: '#b884ff', app2: '#8a56d8', soft: '#f3ecfd', bg: '#f5f3f8', text: '#1a171f', sub: '#746e80', red: '#ff4b55', line: '#e6e1ec',
  plus: '#2f9e6e', me: '#ff8fb1', hus: '#4a90d9', enji: '#7a2a3a',
};

// ---------- アプリのアイコン（紫の角丸に白い帳面。表に小さな ¥） ----------
export function appIcon(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, KB.app);
  fillRR(g, x - r * 0.5, y - r * 0.62, r * 1.08, r * 1.24, r * 0.12, '#fff'); fillRR(g, x - r * 0.5, y - r * 0.62, r * 0.2, r * 1.24, r * 0.08, KB.app2);
  text(g, '¥', x + r * 0.14, y + r * 0.03, { size: r * 0.8, color: KB.app2, weight: 900 });
}
function header(p, w, title, sub = null, back = true) {
  fillRR(p, 0, 0, w, 146, 0, KB.app2);
  if (back) text(p, '‹', 36, 72, { size: 64, color: '#fff', weight: 500 });
  text(p, title, w / 2, sub ? 78 : 80, { size: 34, color: '#fff', weight: 900 });
  if (sub) text(p, sub, w / 2, 117, { size: 22, color: 'rgba(255,255,255,.85)', weight: 700 });
}
const box = (p, x, y, w, h, r, k, t) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k) * (0.72 + 0.25 * Math.sin(t * 6)); fillRR(p, x, y, w, h, r, 'rgba(255,75,85,.13)'); p.lineWidth = 6; p.strokeStyle = KB.red; rr(p, x, y, w, h, r); p.stroke(); p.restore(); };
const yen = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('ja-JP') + '円';

// ---------- 1日の画面。rows＝[{s, n, who, c, t}]。hi＝赤く囲む行 ----------
export const DAY25 = [
  { s: '給料', n: 312000, who: 'ユウジ', c: KB.hus }, { s: '家賃', n: -68000, who: 'サチ', c: KB.me },
  { s: 'スーパー', n: -4280, who: 'サチ', c: KB.me }, { s: 'ケーキ', n: -3600, who: 'サチ', c: KB.me },
];
export function dayView(p, w, h, { t = 9, date = '12月25日（金）', rows = DAY25, hi = -1, hiK = 0 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h);
  header(p, w, 'こつこつ帳', '高瀬家の家計簿', false);
  text(p, date, 40, 200, { size: 44, color: KB.text, align: 'left', weight: 900 });
  rows.forEach((r, i) => {
    const y = 250 + i * 168, a = r.t != null ? clamp((t - r.t) / 0.3) : 1; if (a <= 0) return;
    p.save(); p.globalAlpha = a; p.translate(0, (1 - a) * 24);
    fillRR(p, 24, y, w - 48, 150, 24, '#fff'); fillRR(p, 24, y, 16, 150, 8, r.n > 0 ? KB.plus : KB.app);
    const red = i === hi && hiK > 0.4;
    text(p, r.s, 70, y + 54, { size: 50, color: red ? KB.red : KB.text, align: 'left', weight: 900 });
    text(p, yen(r.n), w - 56, y + 54, { size: 50, color: red ? KB.red : r.n > 0 ? KB.plus : KB.text, align: 'right', weight: 900 });
    circ(p, 86, y + 112, 17, r.c); text(p, r.who[0], 86, y + 113, { size: 20, color: '#fff', weight: 900 });
    text(p, `入れた人　${r.who}`, 114, y + 113, { size: 28, color: KB.sub, align: 'left', weight: 800 });
    if (i === hi) box(p, 24, y, w - 48, 150, 24, hiK, t);
    p.restore();
  });
}
// ---------- 1件の詳しい画面。whoK＝入れた人、memoK＝メモを光らせる ----------
export function entryView(p, w, h, { t = 9, whoK = 0, memoK = 0, amtK = 0 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h); header(p, w, '支出');
  fillRR(p, 24, 170, w - 48, 300, 26, '#fff');
  text(p, '12月25日（金）', 64, 226, { size: 32, color: KB.sub, align: 'left', weight: 800 });
  text(p, '家賃', 64, 310, { size: 70, color: KB.text, align: 'left', weight: 900 });
  text(p, '−68,000円', w - 60, 402, { size: 88, color: amtK > 0 ? KB.red : KB.text, align: 'right', weight: 900 });
  const row = (y, a, b, k) => { fillRR(p, 24, y, w - 48, 190, 24, '#fff'); text(p, a, 60, y + 48, { size: 30, color: KB.sub, align: 'left', weight: 800 }); text(p, b, 60, y + 124, { size: 58, color: k > 0.4 ? KB.red : KB.text, align: 'left', weight: 900 }); box(p, 24, y, w - 48, 190, 24, k, t); };
  row(494, '入れた人', 'サチ（自分）', whoK); row(708, 'メモ', 'ひより荘　2号室', memoK);
}
// ---------- 家賃 だけの一覧（4月〜12月の25日）。shown＝出た行の数 ----------
export function rentList(p, w, h, { t = 9, shown = 9 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const y = 160 + i * 84, a = clamp(shown - i); if (a <= 0) break;
    p.save(); p.globalAlpha = a; fillRR(p, 24, y, w - 48, 74, 16, '#fff'); fillRR(p, 24, y, 12, 74, 6, KB.app);
    text(p, `${i + 4}月25日`, 58, y + 38, { size: 32, color: KB.text, align: 'left', weight: 800 });
    text(p, '家賃', 260, y + 38, { size: 34, color: KB.red, align: 'left', weight: 900 });
    circ(p, 384, y + 37, 18, KB.me); text(p, 'サ', 384, y + 38, { size: 21, color: '#fff', weight: 900 });
    text(p, '−68,000円', w - 50, y + 38, { size: 34, color: KB.text, align: 'right', weight: 900 }); p.restore();
  }
  header(p, w, '「家賃」の検索', '2026年');
}

// ---------- 夜の居間（ダイニングのテーブルに、タッパーとタブレット。伏線：せりふでは言わない） ----------
export function livingK(g, { t = 0, lamp = 1, table = 1, day = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, day ? [[0, '#d8cfc4'], [1, '#94887c']] : [[0, '#4a4048'], [1, '#1c181e']]);
  fillRR(g, 60, 170, 330, 470, 6, day ? '#d4e6f2' : '#141a2a'); fillRR(g, 40, 150, 90, 520, 8, '#7a6a80'); fillRR(g, 320, 150, 90, 520, 8, '#7a6a80');
  // 棚と、娘の絵
  fillRR(g, 720, 470, 330, 22, 4, '#6a5040'); fillRR(g, 760, 380, 60, 90, 6, '#8a9ab0'); fillRR(g, 840, 350, 40, 120, 6, '#b08a70'); fillRR(g, 900, 400, 100, 70, 6, '#c8b090');
  fillRR(g, 770, 180, 200, 150, 4, '#f4efe4'); circ(g, 920, 220, 20, '#f0a040'); ell(g, 840, 270, 26, 34, '#ff8fb1'); circ(g, 840, 226, 18, '#f3d3b8'); ell(g, 895, 285, 18, 26, '#6ab0e0');
  if (day) lamp = 0;
  if (lamp > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 120, 800, 'rgba(255,205,150,1)', 0.2 * lamp); g.restore(); }
  if (table) {
    fillRR(g, -60, 1010, W + 120, 46, 8, '#9a7450'); vgrad(g, -60, 1056, W + 120, 900, [[0, '#4a3626'], [1, '#17110c']]);
  }
}
// テーブルの上の寄り：義母の煮物のタッパーと、居間のタブレット
export function tableTop(g, { t = 0 } = {}) {
  livingK(g, { table: 0 });
  vgrad(g, -300, 760, W + 600, 1500, [[0, '#a87f58'], [1, '#4a3322']]); line(g, -300, 762, W + 300, 762, 6, '#c69a70');
  // タブレット（スタンド・家計簿のアイコン）
  poly(g, [[700, 960], [840, 960], [800, 800], [740, 800]], '#3a3a42');
  g.save(); g.translate(740, 720); g.rotate(0.04); fillRR(g, -230, -170, 460, 320, 24, '#101218'); fillRR(g, -212, -152, 424, 284, 12, '#2c2440'); appIcon(g, 0, -30, 58); text(g, 'こつこつ帳', 0, 66, { size: 32, color: '#e8defa' }); g.restore();
  glow(g, 740, 720, 360, 'rgba(184,132,255,1)', 0.12);
  // タッパー（えんじの風呂敷の上）
  poly(g, [[90, 1010], [300, 900], [560, 1000], [340, 1130]], KB.enji);
  fillRR(g, 170, 880, 320, 130, 22, '#dfe6e4'); fillRR(g, 184, 906, 292, 94, 16, '#8a5a34'); for (const [x, y, c] of [[230, 940, '#c98a4a'], [290, 960, '#b86a3a'], [350, 936, '#6a8a4a'], [410, 960, '#d8a060'], [440, 936, '#a8623a']]) ell(g, x, y, 30, 20, c);
  fillRR(g, 156, 862, 348, 36, 14, '#5f9a90');
}

// ---------- ひより荘（平屋の古い長屋。1〜4号室。冬の昼）。hi＝2号室を光らせる ----------
export function hiyori(g, { t = 0, hiK = 0, dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1500, [[0, mix('#b4c6d6', '#4a5260', dim)], [1, mix('#e6e6e0', '#6a6a6c', dim)]]);
  const tc = '#6a5c50'; line(g, 930, 800, 930, 260, 20, tc); for (let k = 0; k < 6; k++) { const y = 560 - k * 52, d = (k % 2 ? 1 : -1) * (120 - k * 8); line(g, 930, y, 930 + d, y - 90, 8, tc); }
  // 屋根・壁
  poly(g, [[-60, 640], [40, 500], [1040, 500], [1140, 640]], '#5a4c4c'); for (let x = -40; x < 1120; x += 44) line(g, x, 636, lerp(x, 540, 0.1), 504, 4, 'rgba(0,0,0,.2)');
  fillRR(g, -20, 640, 1120, 520, 0, '#d8cbb2'); toneRect(g, -20, 640, 1120, 520, 'rgba(90,70,50,.14)', 10, 2);
  fillRR(g, 330, 540, 420, 70, 6, '#efe8d8'); text(g, 'ひより荘', 540, 577, { size: 50, color: '#4a3a30', weight: 900, font: SERIF });
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 268;
    fillRR(g, x, 730, 130, 430, 4, '#5a4636'); fillRR(g, x + 10, 740, 110, 420, 3, '#8a6c50'); circ(g, x + 106, 960, 8, '#e0cc90');
    fillRR(g, x + 38, 764, 54, 50, 6, '#f6f1e4'); text(g, String(i + 1), x + 65, 791, { size: 36, color: '#333', weight: 900 });
    fillRR(g, x + 148, 780, 92, 150, 3, '#8fa0ac'); line(g, x + 194, 780, x + 194, 930, 5, '#e8e2d4');
    if (i !== 1) { fillRR(g, x + 152, 1080, 60, 70, 8, '#a8644a'); for (let k = 0; k < 3; k++) circ(g, x + 162 + k * 20, 1066, 17, k % 2 ? '#7a9a5a' : '#94b06a'); }
    if (i === 1 && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 10; g.strokeStyle = KB.red; rr(g, x - 12, 718, 154, 446, 10); g.stroke(); g.restore(); }
  }
  vgrad(g, -300, 1160, W + 600, 1200, [[0, '#a49c8c'], [1, '#4a463e']]);
  if (dim > 0) { g.fillStyle = `rgba(10,12,20,${dim * 0.35})`; g.fillRect(-300, -300, W + 600, H + 600); }
}

// ---------- 管理会社の窓口（昼） ----------
export function officeK(g) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d4d8d6'], [1, '#8a8e8c']]);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const x = 60 + i * 340, y = 160 + k * 270; fillRR(g, x, y, 270, 230, 4, '#f8f8f4'); fillRR(g, x + 18, y + 18, 234, 110, 2, i % 2 ? '#c4d2de' : '#dccfb8'); line(g, x + 40, y + 160, x + 230, y + 160, 8, '#b8bcc0'); line(g, x + 40, y + 190, x + 170, y + 190, 8, '#ccd0d4'); }
  fillRR(g, -60, 1020, W + 120, 50, 6, '#e8e2d4'); vgrad(g, -60, 1070, W + 120, 900, [[0, '#8a7c68'], [1, '#3a342c']]);
}
// ---------- 契約書（名前は手書き）。hiInfo＝住所と生年月日、hiName＝名前を囲む ----------
export function contract(g, { t = 0, hiInfo = 0, hiName = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8f8674'], [1, '#4a4438']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; fillRR(g, 90, 130, 900, 1060, 4, '#fcfbf5'); g.restore();
  text(g, '賃貸借契約書', 540, 215, { size: 60, color: '#22222a', font: SERIF, weight: 700 }); line(g, 170, 270, 910, 270, 3, '#555');
  const row = (y, a, b, hw = false, s = 42) => { text(g, a, 150, y, { size: 30, color: '#666', align: 'left', font: SERIF }); hw ? hand(g, b, 350, y, { size: s, seed: 11, style: 'b', color: '#1c2c54' }) : text(g, b, 350, y, { size: s, color: '#22222a', align: 'left', font: SERIF, weight: 700 }); line(g, 140, y + 50, 940, y + 50, 2, '#c8c4b8'); };
  row(335, '物件', 'ひより荘　2号室'); row(440, '賃料', '月額　68,000円'); row(545, '開始', '2026年4月1日');
  row(660, '住所', 'あかね台 3丁目 12-5', true); row(765, '生年月日', '平成3年 6月 9日', true);
  text(g, '氏名', 150, 940, { size: 34, color: '#666', align: 'left', font: SERIF }); hand(g, '高瀬 サチ', 330, 935, { size: 104, seed: 5, style: 'b', color: '#1c2c54' });
  g.save(); g.globalAlpha = 0.8; g.lineWidth = 6; g.strokeStyle = '#c8323a'; g.beginPath(); g.arc(890, 935, 38, 0, 7); g.stroke(); text(g, '高瀬', 890, 937, { size: 28, color: '#c8323a', font: SERIF }); g.restore(); line(g, 140, 1020, 940, 1020, 2, '#c8c4b8');
  box(g, 130, 606, 820, 216, 14, hiInfo, t); box(g, 130, 852, 820, 164, 16, hiName, t);
}

// ---------- 鍵（1本）。x,y＝輪の中心 ----------
export function key1(g, x, y, s = 1, { c = '#c8ccd2', c2 = '#8a8e96', rot = 0, tagS = null, round = false } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  fillRR(g, -15, 50, 30, 220, 6, c); for (let k = 0; k < 4; k++) fillRR(g, 12, 130 + k * 32, 14 + (k % 2) * 10, 18, 3, c);
  line(g, -3, 60, -3, 250, 5, c2);
  if (round) circ(g, 0, 20, 62, c); else fillRR(g, -56, -40, 112, 116, 26, c);
  circ(g, 0, -8, 17, '#2a2026'); if (tagS) text(g, tagS, 0, 40, { size: 26, color: c2, weight: 900 });
  g.restore();
}
// ---------- キーケース（革・3本）。n＝見えている鍵の数、hiK＝3本目を光らせる ----------
export function keyCase(g, { t = 0, n = 3, hiK = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#cfc9be'], [1, '#6a645a']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 40; fillRR(g, 120, 220, 840, 470, 50, '#6a3e4a'); g.restore();
  g.save(); g.setLineDash([18, 12]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,220,220,.35)'; rr(g, 146, 246, 788, 418, 36); g.stroke(); g.restore();
  fillRR(g, 220, 400, 640, 60, 14, '#c0a468'); vgrad(g, 220, 400, 640, 60, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(0,0,0,.2)']]);
  const K = [[310, { c: '#d0d4da', c2: '#8a8e96', tagS: '家' }], [540, { c: '#b8bcc4', c2: '#70747c', round: true, tagS: '自転車' }], [770, { c: '#d8b860', c2: '#94742a' }]];
  if (hiK > 0) glow(g, 770, 700, 420, 'rgba(255,215,120,1)', 0.45 * hiK);
  K.forEach(([x, o], i) => { const a = clamp(n - i); if (a <= 0) return; g.save(); g.globalAlpha = a; circ(g, x, 465, 20, '#8a7440'); key1(g, x, 530, 1.75, { ...o, rot: Math.sin(t * 1.6 + i) * 0.035 }); g.restore(); });
  if (hiK > 0) { g.save(); g.globalAlpha = clamp(hiK); g.lineWidth = 9; g.strokeStyle = KB.red; g.beginPath(); g.ellipse(770, 740, 125, 320, 0, 0, 7); g.stroke(); g.restore(); }
}
// ---------- 2号室のドア（外から寄り）。key 0..1＝差しこむ、turn 0..1＝回る。plate＝表札を囲む ----------
export function door2(g, { t = 0, key = 0, turn = 0, plate = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d8cbb2'], [1, '#9a8c74']]);
  fillRR(g, 170, -200, 740, 2400, 6, '#4e3c2e'); fillRR(g, 200, -200, 680, 2400, 4, '#8a6c50');
  for (let i = 1; i < 5; i++) line(g, 200 + i * 136, -200, 200 + i * 136, 2100, 4, 'rgba(50,30,16,.3)');
  fillRR(g, 450, 200, 180, 170, 14, '#f6f1e4'); text(g, '2', 540, 290, { size: 130, color: '#2a2622', weight: 900 });
  fillRR(g, 390, 420, 300, 96, 6, '#5a4636'); fillRR(g, 402, 432, 276, 72, 4, '#e6e0d0');
  if (plate > 0) { g.save(); g.globalAlpha = clamp(plate); g.lineWidth = 8; g.strokeStyle = KB.red; rr(g, 376, 406, 328, 124, 14); g.stroke(); g.restore(); }
  // ノブと鍵穴
  fillRR(g, 700, 640, 130, 380, 24, '#b8a878'); circ(g, 765, 900, 58, '#d8c890'); circ(g, 765, 900, 40, '#c0ae74'); circ(g, 765, 740, 40, '#8a7c50'); g.save(); g.translate(765, 740); g.rotate(turn * Math.PI / 2); fillRR(g, -5, -24, 10, 48, 4, '#1c1810'); g.restore();
  if (key > 0) { g.save(); g.translate(765, 740); g.rotate(turn * Math.PI / 2 * 0.98); const d = (1 - ease(key)) * 260; // 正面から見た鍵の頭と、つまむ指
    g.translate(-d, d * 0.6); g.globalAlpha = clamp(key * 2); fillRR(g, -20, -74, 40, 148, 16, '#d8b860'); fillRR(g, -9, -64, 12, 128, 6, '#f0d890'); fillRR(g, -92, -34, 84, 62, 30, '#f0d6c2'); fillRR(g, 10, -30, 84, 62, 30, '#e8c9b2'); g.restore(); }
}

// ---------- 2号室の中（畳・新しいカーテン・たたんだ布団2組・小さな棚）。dim＝暗さ ----------
export function room2(g, { t = 0, dim = 0.2, futon = 1, night = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1400, [[0, mix('#e4dcc8', '#4a463e', dim)], [1, mix('#cfc4aa', '#35312a', dim)]]);
  fillRR(g, 330, 200, 420, 520, 6, night ? '#141b30' : mix('#f2f4f0', '#8a929c', dim)); if (night) for (let i = 0; i < 9; i++) circ(g, 430 + (i * 67) % 230, 220 + (i * 97 + t * 60) % 480, 4 + (i % 2), 'rgba(255,255,255,.5)'); line(g, 540, 200, 540, 720, 8, '#a89a84');
  const cc = mix('#d8c4ee', '#6a5c80', dim); fillRR(g, 270, 170, 150, 640, 10, cc); fillRR(g, 660, 170, 150, 640, 10, cc); for (let k = 0; k < 4; k++) { line(g, 300 + k * 32, 190, 296 + k * 32, 800, 4, 'rgba(60,40,90,.16)'); line(g, 690 + k * 32, 190, 694 + k * 32, 800, 4, 'rgba(60,40,90,.16)'); }
  line(g, 230, 170, 850, 170, 12, '#8a7a60'); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 460, 640, 'rgba(255,248,230,1)', night ? 0 : 0.2 * (1 - dim)); g.restore();
  vgrad(g, -300, 900, W + 600, 1400, [[0, mix('#b4b07c', '#4a4834', dim)], [1, mix('#7a7650', '#22211a', dim)]]);
  for (const x of [180, 540, 900]) line(g, lerp(540, x, 0.8), 900, lerp(540, x, 2), H + 300, 10, '#4e4a30'); line(g, -300, 902, W + 300, 902, 8, '#5a5038');
  if (futon) { foldFuton(g, 120, 1010, 1, '#c8b4e4', dim); foldFuton(g, 610, 1040, 0.78, '#ffc0d0', dim); }
}
function foldFuton(g, x, y, s, c, dim = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); ell(g, 200, 88, 230, 20, 'rgba(0,0,0,.25)');
  for (let k = 0; k < 3; k++) fillRR(g, 0, 40 - k * 58, 400, 62, 26, mix(k === 2 ? c : k === 1 ? '#fbf8f2' : c, '#333038', dim * 0.7));
  fillRR(g, 90, -124, 220, 56, 26, mix('#ffffff', '#55525c', dim * 0.7)); g.restore();
}
// 布団2組の寄り（大人用・子ども用。まだ袋の折り目と札がついている）
export function futons(g, { k2 = 1, night = 0 } = {}) {
  room2(g, { futon: 0, dim: 0.12, night });
  g.save(); g.translate(60, 860); g.scale(1.22, 1.22); foldFuton(g, 0, 0, 1, '#c8b4e4'); g.restore(); priceTag(g, 450, 810, '新品', -0.1);
  if (k2 > 0) { g.save(); g.globalAlpha = clamp(k2); foldFuton(g, 620, 960, 0.84, '#ffc0d0'); priceTag(g, 900, 905, '新品', 0.12); g.restore(); }
}
function priceTag(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); line(g, 0, -40, 0, -84, 3, '#888'); fillRR(g, -64, -40, 128, 76, 10, '#fffdf4'); g.lineWidth = 3; g.strokeStyle = '#d0c8b4'; rr(g, -64, -40, 128, 76, 10); g.stroke(); circ(g, 0, -28, 6, '#999'); text(g, s, 0, 8, { size: 36, color: KB.red, weight: 900 }); g.restore(); }
// 茶わん2つと、はし2膳（値札つき）
export function bowls(g, { tagK = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d8ccb4'], [1, '#8a7c62']]); fillRR(g, -60, 860, W + 120, 60, 6, '#a88458'); vgrad(g, -60, 920, W + 120, 1200, [[0, '#7a5c3a'], [1, '#2a1e12']]);
  fillRR(g, -60, 330, W + 120, 34, 4, '#a88458'); for (let i = 0; i < 2; i++) { fillRR(g, 330 + i * 250, 210, 130, 120, 14, i ? '#ffd0dc' : '#e4dcf4'); g.lineWidth = 12; g.strokeStyle = i ? '#ffd0dc' : '#e4dcf4'; g.beginPath(); g.arc(466 + i * 250, 268, 30, -1.4, 1.4); g.stroke(); }
  const bowl = (x, y, r, c, c2) => { g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * 0.85, y + r * 0.95, x - r * 0.3, y + r); g.lineTo(x + r * 0.3, y + r); g.quadraticCurveTo(x + r * 0.85, y + r * 0.95, x + r, y); g.closePath(); g.fillStyle = c; g.fill(); ell(g, x, y, r, r * 0.2, c2); fillRR(g, x - r * 0.34, y + r * 0.96, r * 0.68, r * 0.14, 6, c); line(g, x - r * 0.86, y + r * 0.42, x + r * 0.86, y + r * 0.42, 8, c2); };
  bowl(320, 660, 190, '#f4f0fa', '#b89ae0'); bowl(760, 716, 138, '#fff2f4', '#ff9ab4');
  line(g, 140, 884, 500, 878, 12, '#6a3a5a'); line(g, 140, 900, 500, 896, 12, '#6a3a5a'); line(g, 640, 886, 880, 882, 10, '#ff8fb1'); line(g, 640, 900, 880, 898, 10, '#ff8fb1');
  if (tagK > 0) { g.save(); g.globalAlpha = clamp(tagK); priceTag(g, 470, 790, '480円', -0.08); priceTag(g, 880, 810, '380円', 0.1); g.restore(); }
}
// スリッパ（上から）。big＝大人用、small＝子ども用（ハナ）。foot＝大人用に足を入れる
export function slippers(g, { small = 1, big = 0, hiK = 0, foot = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#b08a60'], [1, '#6a4c30']]); for (let i = 0; i < 8; i++) line(g, -300, 100 + i * 230, W + 300, 100 + i * 230, 5, 'rgba(60,36,16,.28)');
  const one = (x, y, s, c, c2, nm, ft) => { g.save(); g.translate(x, y); g.scale(s, s); ell(g, 8, 14, 98, 236, 'rgba(0,0,0,.25)'); ell(g, 0, 0, 94, 230, c2); if (ft > 0) { g.save(); g.translate(0, (1 - ft) * 420); fillRR(g, -58, 0, 116, 1400, 50, '#5a5a6a'); ell(g, 0, -40, 66, 170, '#5a5a6a'); g.restore(); }
    g.beginPath(); g.moveTo(-98, -10); g.bezierCurveTo(-112, -300, 112, -300, 98, -10); g.quadraticCurveTo(0, -60, -98, -10); g.closePath(); g.fillStyle = c; g.fill(); if (nm) hand(g, nm, 0, -122, { size: 74, align: 'center', color: '#2a1c3a', seed: 4 }); g.restore(); };
  if (big > 0) { g.save(); g.globalAlpha = clamp(big); one(250, 640, 1.35, '#b89ae0', '#e8ddf6', '', foot); one(510, 640, 1.35, '#b89ae0', '#e8ddf6', '', foot); g.restore(); }
  const sx = big > 0 ? 770 : 420, d = big > 0 ? 180 : 250, s = big > 0 ? 0.92 : 1.35; one(sx, big > 0 ? 780 : 660, s, '#ff9ab4', '#ffe2ea', 'ハ', 0); one(sx + d, big > 0 ? 780 : 660, s, '#ff9ab4', '#ffe2ea', 'ナ', 0);
  if (hiK > 0) { g.save(); g.globalAlpha = clamp(hiK); g.lineWidth = 10; g.strokeStyle = KB.red; g.beginPath(); g.ellipse(sx + d / 2, (big > 0 ? 780 : 660) - 165 * s, 230 * s * 1.05, 105 * s, 0, 0, 7); g.stroke(); g.restore(); }
}
// ---------- 2号室の玄関（内側から）。knob＝つまみが回る、open 0..1＝ドアが開く。draw＝開いた所に立つ人 ----------
export function genkan2(g, { t = 0, knob = 0, open = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#5a5246'], [1, '#262218']]);
  fillRR(g, 250, 180, 580, 1040, 6, '#3a2e24');
  if (open > 0) { g.save(); g.beginPath(); g.rect(274, 204, 532, 1016); g.clip(); vgrad(g, 274, 204, 532, 1016, [[0, '#e8ecee'], [1, '#c0b8a8']]); if (draw) draw(g); g.restore(); glow(g, 540, 700, 760, 'rgba(255,245,225,1)', 0.22 * open); }
  const dw = 532 * (1 - open * 0.86); fillRR(g, 274, 204, dw, 1016, 3, '#7a5e46'); for (let i = 1; i < 4; i++) line(g, 274 + dw * i / 4, 204, 274 + dw * i / 4, 1220, 4, 'rgba(40,24,12,.35)');
  if (open < 0.3) { fillRR(g, 700, 640, 76, 230, 14, '#b8a878'); circ(g, 738, 800, 34, '#d8c890'); g.save(); g.translate(738, 700); g.rotate(knob * Math.PI / 2); fillRR(g, -9, -34, 18, 68, 8, '#efe4bc'); g.restore(); if (knob > 0 && knob < 1.01) glow(g, 738, 700, 200, 'rgba(255,230,160,1)', 0.4); }
  fillRR(g, -100, 1220, W + 200, 40, 4, '#8a6a48'); vgrad(g, -100, 1260, W + 200, 900, [[0, '#4a3826'], [1, '#17110a']]);
}

// ================= 第2話 給料日 =================
// えんじの袖の手（義母）。x,y＝手の甲の中心。rough＝荒れた手（しわ・ばんそうこう。せりふでは言わない）
export function enjiHand(g, x, y, s = 1, { rot = 0, rough = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  poly(g, [[60, -120], [900, -230], [900, 260], [60, 130]], KB.enji); g.save(); g.beginPath(); g.moveTo(60, 0); g.lineTo(900, 40); g.lineTo(900, 260); g.lineTo(60, 130); g.closePath(); g.clip(); toneRect(g, 60, 0, 840, 270, 'rgba(30,0,10,.35)', 10, 2.4); g.restore(); poly(g, [[44, -112], [100, -124], [100, 134], [44, 122]], '#efe8dc');
  const c = '#e6c6ae', d = 'rgba(120,70,60,.5)';
  fillRR(g, -150, -92, 230, 184, 70, c);
  for (let i = 0; i < 4; i++) { const yy = -66 + i * 45, L = [150, 182, 176, 138][i]; fillRR(g, -130 - L, yy - 20, L + 60, 40, 20, c); line(g, -100, yy + 22, -130 - L * 0.6, yy + 22, 3, d); fillRR(g, -126 - L, yy - 12, 26, 24, 9, '#f2dccc'); }
  g.save(); g.rotate(0.75); fillRR(g, -70, 60, 150, 46, 23, c); g.restore();
  if (rough) { for (let i = 0; i < 4; i++) { line(g, -120, -60 + i * 44, -96, -52 + i * 44, 4, d); line(g, -20 + i * 14, -60 + i * 26, 16 + i * 10, -50 + i * 26, 3, d); } g.save(); g.translate(-222, -21); fillRR(g, -26, -23, 52, 46, 8, '#d8a878'); fillRR(g, -12, -16, 24, 32, 4, '#f0d0a8'); g.restore(); }
  g.restore();
}
// ---------- 3月の思い出：居間のテーブルの書類。上のほうを義母の手が隠している。sign 0..1＝名前が書かれていく、off 0..1＝手がどいて題が見える ----------
export function hiddenPaper(g, { t = 0, sign = 1, off = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#b89468'], [1, '#6a4a30']]); for (let i = 0; i < 9; i++) line(g, -300, 40 + i * 210, W + 300, 60 + i * 210, 4, 'rgba(60,30,10,.18)');
  g.save(); g.translate(540, 660); g.rotate(-0.03); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 36; fillRR(g, -370, -480, 740, 980, 4, '#fcfbf5'); g.shadowBlur = 0;
  text(g, '賃貸借契約書', 0, -386, { size: 64, color: '#22222a', font: SERIF, weight: 700 }); line(g, -300, -330, 300, -330, 3, '#555');
  for (let i = 0; i < 4; i++) line(g, -300, -270 + i * 56, i === 3 ? 60 : 300, -270 + i * 56, 9, '#c8c8c4');
  text(g, '氏名', -310, 170, { size: 36, color: '#666', align: 'left', font: SERIF }); line(g, -310, 250, 310, 250, 3, '#888');
  g.save(); g.beginPath(); g.rect(-210, 90, 540 * clamp(sign), 160); g.clip(); hand(g, '高瀬 サチ', -190, 172, { size: 96, seed: 5, style: 'b', color: '#1c2c54' }); g.restore();
  if (sign > 0.02 && sign < 0.99) { const px = -210 + 540 * sign, py = 200 + Math.sin(t * 22) * 10; g.save(); g.translate(px, py); g.rotate(0.6); fillRR(g, -10, -230, 20, 220, 8, '#2c3a6a'); poly(g, [[-10, -12], [10, -12], [0, 14]], '#d8c890'); g.restore(); }
  g.restore();
  g.save(); g.globalAlpha = 1; enjiHand(g, 560 + off * 620, 330 - off * 60, 1.75, { rot: -0.06 }); g.restore();
}
// ---------- 居間のタブレットに入れていく。typed 0..1、press 0..1＝指が 保存 を押す ----------
export function tabletBig(g, { t = 0, typed = 1, press = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8a6a4a'], [1, '#33241a']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, 60, 200, 960, 820, 46, '#101218'); g.restore();
  g.save(); rr(g, 92, 232, 896, 756, 20); g.clip(); g.translate(92, 232); g.fillStyle = KB.bg; g.fillRect(0, 0, 896, 756); header(g, 896, '支出を入れる', 'サチ（自分）でログイン中', false);
  const S = '家賃', M = '68,000', n = clamp(typed) * 8, s1 = S.slice(0, Math.floor(n)), s2 = M.slice(0, Math.max(0, Math.floor(n - 2)));
  const row = (y, a, b, red) => { fillRR(g, 30, y, 836, 140, 22, '#fff'); text(g, a, 66, y + 72, { size: 34, color: KB.sub, align: 'left', weight: 800 }); text(g, b, 820, y + 72, { size: 66, color: red ? KB.red : KB.text, align: 'right', weight: 900 }); };
  row(172, '日づけ', '25日'); row(328, '名前', s1, true); row(484, '金額', s2 ? '−' + s2 + '円' : '', true);
  fillRR(g, 240, 646, 416, 88, 44, press > 0.8 ? KB.app2 : KB.app); text(g, '保存', 448, 691, { size: 42, color: '#fff', weight: 900 }); g.restore();
  const k = ease(clamp(press)); enjiHand(g, lerp(1150, 960, k), lerp(1130, 1040, k), 1.15, { rot: 0.32 });
}
// ---------- 通帳。rows＝[月, 摘要]。hiCo＝会社の名前を囲む、hiCash＝現金を囲む、hiAmt＝金額 ----------
export function passbook(g, { t = 0, hiCo = 0, hiCash = 0, hiAmt = 0, fade = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#3a3038'], [1, '#14101a']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, 50, 170, 980, 990, 18, '#3f6a72'); g.restore(); fillRR(g, 72, 192, 936, 946, 8, '#f3f6ee');
  fillRR(g, 72, 192, 936, 82, 8, '#cfe0d8'); for (const [s, x] of [['年月日', 180], ['お預かり金額', 480], ['摘要', 810]]) text(g, s, x, 234, { size: 32, color: '#3a5a58', weight: 800 });
  line(g, 300, 192, 300, 1138, 2, '#a8c0b8'); line(g, 650, 192, 650, 1138, 2, '#a8c0b8');
  const R = [['8- 1-25', 1], ['8- 2-25', 1], ['8- 3-25', 1], ['8- 4-25', 0], ['8- 5-25', 0], ['8- 6-25', 0], ['8- 7-25', 0], ['8- 8-25', 0]];
  R.forEach(([d, co], i) => {
    const y = 326 + i * 105; if (i % 2) { g.fillStyle = 'rgba(160,200,185,.18)'; g.fillRect(72, y - 52, 936, 105); } line(g, 72, y + 53, 1008, y + 53, 2, '#c4d4cc', 'butt');
    const f = `"Noto Sans CJK JP", sans-serif`; text(g, d, 186, y, { size: 38, color: '#333', font: f, weight: 500 }); text(g, '312,000', 626, y, { size: 54, color: '#222', font: f, weight: 700, align: 'right' });
    text(g, co ? '給与 ミナト商会' : '現金', 676, y, { size: co ? 42 : 56, color: !co && hiCash > 0.4 ? KB.red : '#222', font: f, weight: 700, align: 'left' });
  });
  box(g, 316, 280, 322, 832, 16, hiAmt, t); box(g, 660, 280, 340, 304, 16, hiCo, t); box(g, 660, 594, 200, 522, 16, hiCash, t);
}
// ---------- ATMにお札を入れる手（だれかは見せない） ----------
export function atmIn(g, { t = 0, k = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#c4ccd4'], [1, '#6a727c']]); fillRR(g, 90, 120, 900, 460, 30, '#39424e'); fillRR(g, 130, 156, 820, 388, 14, '#e6f0f4');
  text(g, 'お預け入れ', 540, 236, { size: 60, color: '#2a4a6a', weight: 900 }); text(g, '312,000円', 540, 356, { size: 104, color: '#1a2230', weight: 900 }); text(g, 'お札を入れてください', 540, 470, { size: 38, color: '#5a7080' });
  fillRR(g, 160, 700, 760, 190, 26, '#2e3640'); fillRR(g, 210, 760, 660, 64, 10, '#0c0f14'); glow(g, 540, 792, 420, 'rgba(120,255,190,1)', 0.18 + 0.1 * Math.sin(t * 5));
  const y = lerp(1130, 860, ease(clamp(k)));
  g.save(); g.beginPath(); g.rect(-300, 792, W + 600, 1600); g.clip(); for (let i = 3; i >= 0; i--) { fillRR(g, 290 + i * 5, y - 130 + i * 7, 500, 250, 6, i ? '#c8bea0' : '#ddd2b2'); } g.lineWidth = 4; g.strokeStyle = '#a89a70'; rr(g, 312, y - 108, 456, 206, 4); g.stroke(); ell(g, 540, y - 4, 80, 80, '#c4b68c');
  fillRR(g, 400, y + 70, 280, 900, 60, '#39404e'); fillRR(g, 420, y + 40, 240, 90, 20, '#f4f4f0'); fillRR(g, 410, y - 60, 260, 150, 60, '#eccdb6'); for (let i = 0; i < 4; i++) fillRR(g, 412 + i * 65, y - 110, 58, 130, 28, '#f0d3bd'); g.restore();
}
// ---------- 椅子にかけた夫の上着（夜）。slip 0..1＝内ポケットから紙が出てくる ----------
export function jacketChair(g, { t = 0, slip = 0 } = {}) {
  livingK(g, { table: 0, lamp: 0.35 }); g.fillStyle = 'rgba(8,8,18,.35)'; g.fillRect(-300, -300, W + 600, H + 600);
  fillRR(g, 210, 330, 660, 60, 24, '#7a5638'); fillRR(g, 230, 360, 50, 1500, 10, '#6a4a30'); fillRR(g, 800, 360, 50, 1500, 10, '#6a4a30');
  const c = '#2c3448', d = '#1e2434';
  poly(g, [[250, 350], [830, 350], [910, 460], [930, 1330], [150, 1330], [170, 460]], c); toneRect(g, 150, 380, 330, 950, 'rgba(0,0,0,.35)', 11, 2.6);
  poly(g, [[430, 346], [650, 346], [560, 860], [520, 860]], '#14161e'); poly(g, [[430, 346], [380, 480], [440, 540], [410, 580], [524, 870], [530, 700]], d); poly(g, [[650, 346], [700, 480], [640, 540], [670, 580], [556, 870], [550, 700]], '#38425a');
  line(g, 540, 870, 540, 1330, 5, '#141824'); circ(g, 566, 930, 13, '#0e1018'); circ(g, 566, 1060, 13, '#0e1018');
  if (slip > 0) { g.save(); g.translate(745, lerp(800, 690, ease(clamp(slip)))); g.rotate(0.09); fillRR(g, -66, -90, 132, 210, 3, '#fbfaf2'); for (let i = 0; i < 4; i++) line(g, -44, -56 + i * 24, i % 2 ? 20 : 44, -56 + i * 24, 6, '#b8bcc0'); g.restore(); glow(g, 745, 700, 260, 'rgba(255,250,220,1)', 0.25 * slip); }
  poly(g, [[650, 780], [850, 768], [854, 806], [654, 818]], '#3e4862'); poly(g, [[652, 806], [854, 794], [858, 900], [660, 910]], c);
}
// ---------- ATMの明細（指で持つ）。hi＝お預け入れの金額 ----------
export function atmSlip(g, { t = 0, hi = 0, hiDate = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a2632'], [1, '#0c0b12']]);
  g.save(); g.translate(540, 640); g.rotate(-0.025 + Math.sin(t * 1.3) * 0.006); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -370, -480, 740, 980, 4, '#faf9f0'); g.shadowBlur = 0;
  const f = `"Noto Sans CJK JP", sans-serif`; text(g, 'ご利用明細', 0, -400, { size: 56, color: '#33383e', font: f, weight: 700 }); line(g, -320, -345, 320, -345, 3, '#889');
  const row = (y, a, b, s = 46, c = '#222') => { text(g, a, -310, y, { size: 34, color: '#667', align: 'left', font: f, weight: 500 }); text(g, b, 310, y, { size: s, color: c, align: 'right', font: f, weight: 700 }); };
  row(-280, 'お取扱日', '2026年12月25日', 44); row(-190, '時刻', '12:08'); row(-100, 'お名前', 'タカセ ユウジ 様', 46);
  fillRR(g, -330, -30, 660, 220, 6, '#eceade'); text(g, 'お預け入れ（現金）', -300, 20, { size: 38, color: '#445', align: 'left', font: f, weight: 700 }); text(g, '312,000円', 300, 118, { size: 112, color: hi > 0.4 ? KB.red : '#1a1a20', align: 'right', font: f, weight: 900 });
  box(g, -338, -38, 676, 236, 14, hi, t); box(g, -338, -326, 676, 90, 14, hiDate, t);
  text(g, 'ありがとうございました', 0, 270, { size: 32, color: '#778', font: f, weight: 500 }); for (let i = 0; i < 26; i++) line(g, -240 + i * 19, 330, -240 + i * 19, 410, 4 + (i * 7 % 5) * 2, '#333', 'butt'); g.restore();
  fillRR(g, 90, 1000, 190, 90, 45, '#f0d3bd'); fillRR(g, 800, 1000, 190, 90, 45, '#e8c9b2');
}
// ---------- 夜の廊下とお風呂のドア。light＝灯り（消えると音も止まっている） ----------
export function bathDoor(g, { t = 0, light = 1, steam = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2c2a36'], [1, '#100f16']]); poly(g, [[-300, 1200], [W + 300, 1200], [W + 300, H + 300], [-300, H + 300]], '#241c18');
  fillRR(g, 280, 190, 520, 1010, 6, '#4a4650'); const a = light; fillRR(g, 306, 216, 468, 984, 4, mix('#252a36', '#f4e4b8', a)); for (let i = 1; i < 6; i++) line(g, 306 + i * 78, 216, 306 + i * 78, 1200, 3, 'rgba(90,80,70,.3)');
  line(g, 540, 216, 540, 1200, 10, '#5a5660'); fillRR(g, 488, 660, 20, 130, 8, '#a8a4a0');
  if (a > 0) { glow(g, 540, 700, 800, 'rgba(255,225,160,1)', 0.35 * a); if (steam) for (let i = 0; i < 5; i++) glow(g, 380 + i * 80, 420 + Math.sin(t * 1.2 + i) * 40, 150, 'rgba(255,255,255,1)', 0.12 * a); }
}
// ---------- 会社の入っていたビル（冬の昼）。3階だけ真っ暗。hi＝3階を囲む ----------
export function officeBldg(g, { t = 0, hi = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#a4b6c6'], [1, '#e0e2de']]);
  fillRR(g, -200, 420, 360, 1000, 0, '#8e969e'); fillRR(g, 930, 330, 400, 1000, 0, '#98a0a8');
  fillRR(g, 180, 120, 730, 1080, 4, '#c8c2b6'); toneRect(g, 180, 120, 250, 1080, 'rgba(60,50,40,.16)', 10, 2.2);
  for (let f = 0; f < 4; f++) { const y = 160 + f * 215, dark = f === 1; for (let i = 0; i < 4; i++) { const x = 216 + i * 142; fillRR(g, x, y, 124, 140, 3, dark ? '#12141c' : '#fdf0c4'); line(g, x + 62, y, x + 62, y + 140, 4, '#8a857a'); if (!dark) { fillRR(g, x + 10 + (i % 2) * 56, y + 76, 44, 64, 4, 'rgba(110,120,130,.55)'); } } text(g, `${4 - f}F`, 846, y + 70, { size: 42, color: '#5a564e', weight: 900 });
    if (f < 3) fillRR(g, 180, y + 160, 730, 34, 0, '#b0a99c'); }
  fillRR(g, 420, 1000, 250, 200, 4, '#3a4450'); line(g, 545, 1000, 545, 1200, 5, '#c8c2b6');
  vgrad(g, -300, 1200, W + 600, 1000, [[0, '#8f8d88'], [1, '#3e3d3b']]);
  if (hi > 0) { g.save(); g.globalAlpha = clamp(hi) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 11; g.strokeStyle = KB.red; rr(g, 198, 357, 604, 176, 14); g.stroke(); g.restore(); }
}
// ---------- 3階の会社のドア：看板をはがした跡と、張り紙 ----------
export function closedDoor(g, { t = 0, hi = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8e9298'], [1, '#4c4e54']]);
  fillRR(g, 120, -60, 840, 2100, 6, '#5c626a'); fillRR(g, 156, -60, 768, 2100, 4, '#1c2028'); poly(g, [[180, -60], [420, -60], [200, 1100], [180, 1100]], 'rgba(255,255,255,.05)');
  fillRR(g, 290, 110, 500, 110, 4, '#2c323c'); for (const [x, y] of [[306, 126], [774, 126], [306, 204], [774, 204]]) circ(g, x, y, 6, '#6a7078'); text(g, 'ミナト商会', 540, 167, { size: 62, color: 'rgba(160,170,182,.32)', weight: 900 });
  g.save(); g.translate(540, 700); g.rotate(0.014); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; fillRR(g, -310, -400, 620, 800, 3, '#f6f2e4'); g.shadowBlur = 0; for (const sx of [-1, 1]) { g.save(); g.translate(sx * 280, -385); g.rotate(sx * 0.7); fillRR(g, -50, -16, 100, 32, 2, 'rgba(230,220,170,.85)'); g.restore(); }
  text(g, 'お知らせ', 0, -300, { size: 74, color: '#22222a', font: SERIF, weight: 900 }); line(g, -230, -240, 230, -240, 3, '#777');
  text(g, '株式会社ミナト商会は', 0, -160, { size: 48, color: '#22222a', font: SERIF, weight: 700 }); text(g, '2026年3月31日', 0, -30, { size: 74, color: hi > 0.4 ? KB.red : '#22222a', font: SERIF, weight: 900 }); text(g, 'をもちまして', 0, 72, { size: 48, color: '#22222a', font: SERIF, weight: 700 }); text(g, '閉じました', 0, 182, { size: 74, color: hi > 0.4 ? KB.red : '#22222a', font: SERIF, weight: 900 });
  text(g, '長い間 ありがとうございました', 0, 300, { size: 36, color: '#555', font: SERIF, weight: 500 }); box(g, -290, -90, 580, 344, 14, hi, t); g.restore();
}
// ---------- 朝の玄関（うち）。open＝ドアが開く。clock＝壁の時計（7:40） ----------
export function genkanAsa(g, { t = 0, open = 0, draw = null, clock = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d8cfc0'], [1, '#a0927e']]);
  fillRR(g, 250, 170, 560, 1030, 6, '#5a4a3c'); g.save(); g.beginPath(); g.rect(274, 194, 512, 1006); g.clip(); vgrad(g, 274, 194, 512, 1006, [[0, '#cfe2f0'], [0.6, '#f4efe0'], [1, '#c8c0b0']]); poly(g, [[274, 720], [420, 640], [560, 720], [560, 940], [274, 940]], '#b0b8c0'); fillRR(g, 620, 660, 200, 300, 2, '#c0b4a4'); poly(g, [[274, 940], [786, 940], [786, 1200], [274, 1200]], '#a8a49c'); if (draw) draw(g);
  const dw = 512 * (1 - ease(clamp(open)) * 0.84); fillRR(g, 274, 194, dw, 1006, 3, '#4e625c'); fillRR(g, 274 + dw * 0.2, 280, dw * 0.12, 560, 3, '#b8ccd0'); circ(g, 274 + dw * 0.88, 720, 18, '#d8c890'); g.restore();
  if (open > 0) glow(g, 600, 660, 720, 'rgba(255,245,215,1)', 0.25 * open);
  if (clock) { circ(g, 930, 330, 100, '#5a4636'); circ(g, 930, 330, 86, '#fbf8f0'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(g, 930 + Math.sin(a) * 70, 330 - Math.cos(a) * 70, 930 + Math.sin(a) * 78, 330 - Math.cos(a) * 78, 5, '#555'); } const hA = (7 + 40 / 60) * Math.PI / 6, mA = 40 * Math.PI / 30; line(g, 930, 330, 930 + Math.sin(hA) * 42, 330 - Math.cos(hA) * 42, 9, '#222'); line(g, 930, 330, 930 + Math.sin(mA) * 64, 330 - Math.cos(mA) * 64, 6, '#222'); circ(g, 930, 330, 7, KB.red); }
  fillRR(g, 850, 900, 330, 300, 6, '#8a6a4a'); line(g, 1010, 910, 1010, 1190, 4, '#5e4630'); vgrad(g, -300, 1200, W + 600, 1000, [[0, '#8a857c'], [1, '#3a3834']]);
}
// スーツの後ろ姿（かばん）。x,y＝足元
export function suitBack(g, x, y, s = 1, { t = 0, walk = 1 } = {}) {
  g.save(); g.translate(x, y - Math.abs(Math.sin(t * 5)) * 6 * walk * s); g.scale(s, s); const st = Math.sin(t * 5) * 26 * walk;
  ell(g, 0, 6, 120, 16, 'rgba(0,0,0,.25)'); fillRR(g, -62, -290 , 54, 290 - Math.max(0, st), 14, '#1e2434'); fillRR(g, 8, -290, 54, 290 - Math.max(0, -st), 14, '#232a3c'); ell(g, -36, -Math.max(0, st), 36, 14, '#15120f'); ell(g, 36, -Math.max(0, -st), 36, 14, '#15120f');
  fillRR(g, -142, -590, 54, 300, 26, '#262e40'); fillRR(g, 88, -590, 54, 300, 26, '#262e40'); circ(g, -115, -282, 24, '#f0d3bd'); circ(g, 115, -282, 24, '#f0d3bd');
  g.beginPath(); g.moveTo(-112, -250); g.lineTo(-120, -560); g.quadraticCurveTo(-110, -640, -40, -650); g.lineTo(40, -650); g.quadraticCurveTo(110, -640, 120, -560); g.lineTo(112, -250); g.closePath(); g.fillStyle = '#2c3448'; g.fill(); g.save(); g.clip(); toneRect(g, 10, -660, 130, 420, 'rgba(0,0,0,.35)', 9, 2.4); g.restore(); line(g, 0, -640, 0, -256, 4, '#1a2030');
  fillRR(g, -30, -690, 60, 56, 10, '#e4c4ac'); fillRR(g, -46, -662, 92, 24, 10, '#f4f4f0'); ell(g, 0, -752, 72, 80, '#1c1a1c'); ell(g, -72, -738, 11, 18, '#f0d3bd'); ell(g, 72, -738, 11, 18, '#f0d3bd');
  fillRR(g, 70, -262, 150, 116, 12, '#4a3020'); g.lineWidth = 9; g.strokeStyle = '#3a2416'; g.beginPath(); g.arc(134, -262, 28, Math.PI, 0); g.stroke(); g.restore();
}
// ---------- 冬の朝の住宅街の道（遠ざかる夫） ----------
export function winterRoad(g, { t = 0, k = 0, man = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, 1200, [[0, '#8ea6bc'], [0.75, '#e8dccb'], [1, '#e8dccb']]);
  glow(g, 700, 560, 520, 'rgba(255,220,170,1)', 0.35);
  for (const [x, y, w, c] of [[-120, 420, 360, '#6c7480'], [230, 540, 170, '#8a929c'], [700, 550, 160, '#949aa2'], [840, 400, 420, '#737a86']]) { fillRR(g, x, y, w, 900, 0, c); poly(g, [[x - 26, y + 6], [x + w / 2, y - 100], [x + w + 26, y + 6]], '#4e525c'); fillRR(g, x + w * 0.34, y + 90, w * 0.3, w * 0.26, 3, '#c0ccd4'); }
  poly(g, [[430, 800], [650, 800], [1500, 2300], [-420, 2300]], '#77787c'); poly(g, [[534, 800], [546, 800], [570, 2300], [510, 2300]], 'rgba(255,255,255,.28)'); poly(g, [[-300, 960], [430, 800], [-420, 2300], [-1200, 2300]], '#9a958c'); poly(g, [[1400, 960], [650, 800], [1500, 2300], [2200, 2300]], '#9a958c');
  line(g, 240, 960, 240, 160, 14, '#5a5a60'); line(g, 160, 230, 320, 230, 9, '#5a5a60'); line(g, -300, 180, 240, 230, 3, '#5a5a60'); line(g, 240, 230, 1400, 60, 3, '#5a5a60');
  if (man) suitBack(g, 540, lerp(1130, 940, k), lerp(0.72, 0.36, k), { t, walk: 1 });
}

// ================= 第3話 この家 =================
const ROOF = '#3f6f9c'; // うちの屋根（青）。公園から見える屋根と、庭から見る家で同じ色にする
const bareTree = (g, x, y, s, c = '#5a4a3e') => { line(g, x, y, x, y - 560 * s, 24 * s, c); for (let k = 0; k < 6; k++) { const yy = y - (230 + k * 58) * s, d = (k % 2 ? 1 : -1) * (120 - k * 8) * s; line(g, x, yy, x + d, yy - 120 * s, 10 * s, c); line(g, x + d * 0.6, yy - 72 * s, x + d * 0.75, yy - 180 * s, 5 * s, c); } };
// 2階建ての家（小さく・大きく）。x,y＝下の真ん中
function house(g, x, y, s, { wall = '#efe7d6', roof = ROOF, lit = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  fillRR(g, -170, -300, 340, 300, 3, wall); toneRect(g, 20, -300, 150, 300, 'rgba(90,70,50,.16)', 9, 2);
  poly(g, [[-205, -292], [-120, -410], [120, -410], [205, -292]], roof); for (let i = 1; i < 4; i++) line(g, -205 + i * 22, -292 - i * 29, 205 - i * 22, -292 - i * 29, 3, 'rgba(0,0,0,.2)');
  poly(g, [[-190, -140], [-170, -168], [170, -168], [190, -140]], roof);
  const wc = lit ? '#ffe9a8' : '#a9c0ce'; for (const wx of [-120, 40]) { fillRR(g, wx, -266, 80, 74, 3, '#fff'); fillRR(g, wx + 6, -260, 68, 62, 2, wc); }
  fillRR(g, -130, -118, 130, 100, 3, '#fff'); fillRR(g, -124, -112, 118, 88, 2, wc); fillRR(g, 60, -112, 70, 112, 3, '#4e625c'); g.restore();
}
// ---------- 坂の上の公園（冬）。man＝ベンチの夫の後ろ姿、hi＝うちの屋根を囲む、sun 0..1＝朝から昼へ、couple 0..1＝2人が近づく ----------
export function parkHill(g, { t = 0, man = 1, hi = 0, sun = 0, draw = null, coat = '#2c3448' } = {}) {
  vgrad(g, -300, -300, W + 600, 1200, [[0, mix('#9fb6cc', '#b9d0e2', sun)], [1, mix('#f0dcc4', '#eaf0f0', sun)]]);
  glow(g, lerp(160, 760, sun), lerp(420, 130, sun), 460, 'rgba(255,240,205,1)', 0.4);
  // 坂の下の街（屋根が並ぶ。うちだけ青）
  vgrad(g, -300, 640, W + 600, 500, [[0, '#b4bcc0'], [1, '#8e979a']]);
  const R = rng(9), RC = ['#8a6a5c', '#7a7470', '#9a7a62', '#6c6a70', '#8a8278'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const s = 0.26 + r * 0.075, x = -80 + i * 152 + (r % 2) * 70 + R() * 26, y = 720 + r * 78; if (r === 2 && Math.abs(x - 600) < 95) continue; house(g, x, y, s, { wall: '#d8d2c6', roof: RC[Math.floor(R() * 5)] }); }
  house(g, 600, 884, 0.5);
  if (hi > 0) { glow(g, 600, 780, 240, 'rgba(255,240,200,1)', 0.35 * hi); g.save(); g.globalAlpha = clamp(hi) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 9; g.strokeStyle = KB.red; g.beginPath(); g.ellipse(600, 788, 150, 135, 0, 0, 7); g.stroke(); g.restore(); }
  // 手前の公園
  poly(g, [[-300, 1010], [540, 960], [W + 300, 1010], [W + 300, 2400], [-300, 2400]], '#a99a7c'); vgrad(g, -300, 1010, W + 600, 1300, [[0, 'rgba(120,104,78,0)'], [1, 'rgba(50,42,30,.75)']]);
  for (let i = -4; i < 14; i++) line(g, i * 110, 920, i * 110, 1010, 9, '#6a727a'); line(g, -400, 926, W + 400, 926, 11, '#6a727a');
  bareTree(g, 90, 1090, 1.15); bareTree(g, 1010, 1080, 1.05);
  if (man) benchBack(g, 330, 1130, 1, { t, coat });
  if (draw) draw(g);
}
// ベンチに座るスーツの後ろ姿
export function benchBack(g, x, y, s = 1, { t = 0, coat = '#2c3448' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 90, 300, 26, 'rgba(0,0,0,.25)'); const br = Math.sin(t * 1.6) * 2;
  g.save(); g.translate(0, br); g.beginPath(); g.moveTo(-112, 20); g.lineTo(-118, -170); g.quadraticCurveTo(-108, -244, -40, -252); g.lineTo(40, -252); g.quadraticCurveTo(108, -244, 118, -170); g.lineTo(112, 20); g.closePath(); g.fillStyle = coat; g.fill(); g.save(); g.clip(); toneRect(g, 10, -260, 130, 300, 'rgba(0,0,0,.35)', 9, 2.4); g.restore(); line(g, 0, -240, 0, 10, 4, '#1a2030');
  fillRR(g, -28, -290, 56, 50, 10, '#e4c4ac'); fillRR(g, -44, -266, 88, 24, 10, '#f4f4f0'); ell(g, 0, -350, 68, 76, '#1c1a1c'); ell(g, -68, -336, 11, 18, '#f0d3bd'); ell(g, 68, -336, 11, 18, '#f0d3bd'); g.restore();
  for (let k = 0; k < 3; k++) fillRR(g, -270, -110 + k * 44, 540, 30, 6, k % 2 ? '#8a6444' : '#7a5638'); fillRR(g, -230, 20, 22, 80, 4, '#2a2a2e'); fillRR(g, 208, 20, 22, 80, 4, '#2a2a2e');
  fillRR(g, 140, -66, 120, 90, 12, '#4a3020'); g.restore();
}
// ---------- ひざの上のお弁当（上から）。eat 0..1＝減っていく ----------
export function bentoBox(g, x, y, s, { eat = 0, wash = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); fillRR(g, -330, -210, 660, 420, 60, '#2c3a5c'); fillRR(g, -304, -184, 608, 368, 44, wash ? '#d8dde6' : '#e9ecf0');
  if (!wash) {
    g.save(); rr(g, -304, -184, 608, 368, 44); g.clip(); const e = clamp(eat);
    g.save(); g.beginPath(); g.rect(-304, -184 + 368 * e, 300, 400); g.clip(); fillRR(g, -304, -184, 296, 368, 0, '#fdfcf6'); const R = rng(4); for (let i = 0; i < 60; i++) ell(g, -296 + R() * 280, -176 + R() * 350, 9, 5, '#ecebe2', R() * 3); circ(g, -156, 0, 34, '#c8323a'); g.restore();
    if (e < 0.75) { for (let i = 0; i < 3; i++) { fillRR(g, 20 + i * 88, -160, 80, 130, 20, '#f6cf4a'); line(g, 38 + i * 88, -100, 80 + i * 88, -100, 6, '#e0ac2a'); } }
    if (e < 0.45) for (const [cx, cy] of [[70, 60], [160, 86], [246, 50]]) { ell(g, cx, cy, 56, 44, '#a8622e'); ell(g, cx - 12, cy - 12, 24, 14, '#c98a4a'); }
    if (e < 0.9) { circ(g, 90, 138, 27, '#d8323a'); circ(g, 236, 140, 24, '#5a9a48'); circ(g, 262, 122, 22, '#6aae54'); }
    line(g, 4, -184, 4, 184, 8, '#cfd6de'); g.restore();
  }
  g.restore();
}
export function bentoLap(g, { t = 0, eat = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#a99a7c'], [1, '#6a5e48']]);
  fillRR(g, 90, 300, 430, 1700, 120, '#1e2434'); fillRR(g, 560, 300, 430, 1700, 120, '#232a3c'); toneRect(g, 560, 420, 430, 1500, 'rgba(0,0,0,.35)', 10, 2.4);
  poly(g, [[110, 640], [540, 470], [980, 640], [540, 1130]], '#8f7ab8'); g.save(); g.globalAlpha = 0.35; for (let i = 0; i < 7; i++) line(g, 190 + i * 60, 610 - i * 22, 540 + i * 60, 1080 - i * 65, 6, '#fff'); g.restore();
  bentoBox(g, 540, 730, 1.12, { eat });
  const k = Math.sin(t * 2.6) * 26; g.save(); g.translate(840 + k, 900 + k * 0.7); g.rotate(-0.7); line(g, -330, -10, 40, -4, 13, '#6a3a2a'); line(g, -326, 22, 40, 8, 13, '#6a3a2a'); fillRR(g, -20, -60, 170, 130, 56, '#f0d3bd'); fillRR(g, 110, -76, 120, 160, 20, '#f4f4f0'); fillRR(g, 170, -90, 700, 190, 40, '#2c3448'); g.restore();
}
// ---------- 夫の手から、知らない手へ。k 0..1＝渡っていく。case＝夫のキーケースから外した鍵 ----------
export function keyHand(g, { t = 0, k = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#cfd6d4'], [0.55, '#a8a896'], [1, '#6e6650']]); for (let i = 0; i < 5; i++) glow(g, 120 + i * 220, 360 + (i % 2) * 160, 170, 'rgba(255,250,235,1)', 0.22);
  const e = ease(clamp(k));
  // 右：知らない男の人の手のひら（ベージュの上着）
  g.save(); g.translate(lerp(900, 760, e), 960); g.rotate(-0.12); fillRR(g, 150, -110, 900, 260, 40, '#c2a878'); fillRR(g, 110, -96, 80, 230, 20, '#efe9dc'); fillRR(g, -170, -80, 320, 190, 80, '#eccbb2'); for (let i = 0; i < 4; i++) fillRR(g, -330 + (i === 0 || i === 3 ? 34 : 0), -84 + i * 47, 230, 42, 21, i % 2 ? '#efd0b8' : '#eccbb2'); fillRR(g, -90, -128, 190, 52, 26, '#efd0b8'); g.restore();
  // 左上：夫の手（スーツの袖）と鍵
  const hx = lerp(330, 470, e), hy = lerp(560, 640, e);
  g.save(); g.translate(hx, hy); g.rotate(0.42); fillRR(g, -900, -130, 760, 260, 40, '#2c3448'); fillRR(g, -180, -112, 80, 224, 18, '#f4f4f0'); fillRR(g, -120, -92, 220, 180, 74, '#f0d3bd'); g.restore();
  const kx = lerp(430, 575, e), ky = lerp(690, 780, e); glow(g, kx, ky + 90, 330, 'rgba(255,235,170,1)', 0.4);
  key1(g, kx, ky, 1.35, { c: '#d0d4da', c2: '#8a8e96', tagS: '家', rot: -0.35 + Math.sin(t * 3) * 0.05 * (1 - e) });
  g.save(); g.translate(hx, hy); g.rotate(0.62); fillRR(g, 20, -56, 190, 54, 27, '#f0d3bd'); fillRR(g, 10, 26, 176, 52, 26, '#e6c4ac'); g.restore();
}
// ---------- うちの庭（冬の昼）。draw＝庭の人。room 0..1＝2階の右の窓（ハナの部屋）を囲む、tape 0..1＝巻き尺がのびる ----------
export function gardenDay(g, { t = 0, room = 0, tape = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, 1500, [[0, '#a8c0d4'], [1, '#e8ecea']]);
  // 家
  fillRR(g, 130, 210, 1100, 880, 4, '#efe7d6'); toneRect(g, 780, 210, 450, 880, 'rgba(90,70,50,.14)', 10, 2.2);
  poly(g, [[60, 230], [240, -40], [1260, -40], [1400, 230]], ROOF); for (let i = 1; i < 6; i++) line(g, 60 + i * 30, 230 - i * 45, 1400, 230 - i * 45, 4, 'rgba(0,0,0,.18)');
  poly(g, [[90, 660], [150, 590], [1300, 590], [1300, 660]], ROOF);
  const win = (x, y, w, h, c1) => { fillRR(g, x - 12, y - 12, w + 24, h + 24, 5, '#fff'); fillRR(g, x, y, w, h, 3, '#b8ccd8'); if (c1) { fillRR(g, x, y, w * 0.27, h, 3, c1); fillRR(g, x + w * 0.73, y, w * 0.27, h, 3, c1); } line(g, x + w / 2, y, x + w / 2, y + h, 7, '#fff'); };
  win(220, 310, 230, 210, '#c8c0b0'); win(620, 310, 270, 210, '#ffb0c4');
  // ハナの部屋の窓：くまのぬいぐるみと、星の飾り
  circ(g, 800, 484, 30, '#b07a4a'); circ(g, 778, 456, 12, '#b07a4a'); circ(g, 822, 456, 12, '#b07a4a'); circ(g, 791, 480, 4, '#222'); circ(g, 809, 480, 4, '#222'); for (const [x, y] of [[716, 350], [752, 372], [790, 346]]) circ(g, x, y, 10, '#ffd451');
  win(240, 730, 460, 330, '#9a86b4');
  if (room > 0) { g.save(); g.globalAlpha = clamp(room) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 12; g.strokeStyle = KB.red; rr(g, 592, 282, 326, 266, 16); g.stroke(); g.restore(); }
  // 庭：芝・ブロックべい・ハナの三輪車
  vgrad(g, -300, 1080, W + 600, 1200, [[0, '#b0a878'], [1, '#5c563c']]); const R = rng(7); for (let i = 0; i < 90; i++) { const x = R() * 1200 - 60, y = 1100 + R() * 760; line(g, x, y, x + 4, y - 14, 3, 'rgba(90,96,50,.4)'); }
  fillRR(g, -80, 760, 190, 330, 3, '#b8b4aa'); for (let i = 0; i < 4; i++) line(g, -80, 840 + i * 80, 110, 840 + i * 80, 4, '#95918a');
  if (tape > 0) { const x2 = lerp(210, 900, clamp(tape)); fillRR(g, 210, 1118, x2 - 210, 20, 2, '#ffd23f'); for (let x = 222; x < x2; x += 26) line(g, x, 1118, x, x % 104 < 26 ? 1136 : 1128, 3, '#6a5410', 'butt'); fillRR(g, x2 - 10, 1096, 58, 58, 12, '#d8323a'); }
  if (draw) draw(g);
}
// ---------- 居間の中から見た庭（へい・となりの家・ハナの三輪車）。draw＝庭の人 ----------
export function gardenIn(g, { t = 0, tape = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, 1500, [[0, '#a8c0d4'], [1, '#e8ecea']]);
  house(g, 170, 900, 1.35, { roof: '#8a6a5c', wall: '#d8d2c6' }); house(g, 900, 900, 1.25, { roof: '#6c6a70', wall: '#e0d8c8' }); bareTree(g, 560, 960, 1.05);
  fillRR(g, -300, 800, W + 600, 260, 0, '#c4beb2'); for (let r = 0; r < 4; r++) { line(g, -300, 800 + r * 65, W + 300, 800 + r * 65, 4, '#a19b8f'); for (let i = -2; i < 9; i++) line(g, i * 150 + (r % 2) * 75, 800 + r * 65, i * 150 + (r % 2) * 75, 865 + r * 65, 4, '#a19b8f'); }
  vgrad(g, -300, 1050, W + 600, 1200, [[0, '#b0a878'], [1, '#5c563c']]); const R = rng(7); for (let i = 0; i < 90; i++) { const x = R() * 1200 - 60, y = 1070 + R() * 760; line(g, x, y, x + 4, y - 14, 3, 'rgba(90,96,50,.4)'); }
  if (tape > 0) { const x2 = lerp(340, 760, clamp(tape)); fillRR(g, 340, 1172, x2 - 340, 20, 2, '#ffd23f'); for (let x = 352; x < x2; x += 26) line(g, x, 1172, x, x % 104 < 26 ? 1190 : 1182, 3, '#6a5410', 'butt'); fillRR(g, x2 - 10, 1150, 58, 58, 12, '#d8323a'); }
  if (draw) draw(g);
}
// カーテンのかげから見る（まわりが暗い）
export function curtainPeek(g, { t = 0, open = 1 } = {}) {
  const w = lerp(150, 330, open), sw = Math.sin(t * 1.4) * 6;
  for (const sd of [-1, 1]) { const x = 540 + sd * w + (sd < 0 ? -900 : 0) + sw; vgrad(g, x, -300, 900, H + 600, [[0, '#5a4c70'], [1, '#2a2238']]); for (let k = 0; k < 8; k++) { const lx = sd < 0 ? x + 900 - 30 - k * 60 : x + 30 + k * 60; line(g, lx, -300, lx + 6, H + 300, 12, 'rgba(12,8,24,.32)'); } }
  g.fillStyle = 'rgba(10,8,18,.18)'; g.fillRect(-300, -300, W + 600, H + 600);
}
// ---------- うちの表（表札 高瀬）。fade 0..1＝表札の字が消えていく ----------
export function homeFront(g, { t = 0, fade = 0, night = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1500, night ? [[0, '#141a2c'], [1, '#2c3044']] : [[0, '#a8c0d4'], [1, '#e8ecea']]);
  house(g, 540, 1010, 1.75, { lit: night }); vgrad(g, -300, 1000, W + 600, 1200, [[0, '#8f8d88'], [1, '#3e3d3b']]);
  fillRR(g, -60, 860, 330, 300, 4, '#c8c0b0'); fillRR(g, 820, 860, 330, 300, 4, '#c8c0b0'); for (let i = 1; i < 4; i++) { line(g, -60, 860 + i * 75, 270, 860 + i * 75, 4, '#a49c8c'); line(g, 820, 860 + i * 75, 1150, 860 + i * 75, 4, '#a49c8c'); }
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; fillRR(g, 835, 905, 200, 100, 6, '#f8f4ea'); g.restore(); text(g, '高瀬', 935, 957, { size: 66, color: '#2a2622', font: SERIF, weight: 900, alpha: 1 - clamp(fade) });
}
// ---------- 家を売ったお金 → 毎月25日の 給料。n＝出た行の数 ----------
export function soldSalary(g, { t = 0, n = 9 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#241c34'], [1, '#0c0a12']]); glow(g, 540, 330, 560, 'rgba(184,132,255,1)', 0.2);
  house(g, 540, 500, 0.92); g.save(); g.translate(540, 370); g.rotate(-0.12); g.globalAlpha = 0.95; g.lineWidth = 9; g.strokeStyle = KB.red; rr(g, -150, -56, 300, 112, 14); g.stroke(); text(g, '売却済み', 0, 3, { size: 64, color: KB.red, weight: 900 }); g.restore();
  for (let i = 0; i < 9; i++) { const a = clamp(n - i); if (a <= 0) break; const c = i % 3, r = Math.floor(i / 3), x = 70 + c * 320, y = 590 + r * 176; g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -60); fillRR(g, x, y, 300, 156, 20, '#fff'); fillRR(g, x, y, 12, 156, 6, KB.plus); text(g, `${i + 4}月25日`, x + 36, y + 42, { size: 30, color: KB.sub, align: 'left', weight: 800 }); text(g, '給料', x + 36, y + 104, { size: 46, color: KB.text, align: 'left', weight: 900 }); text(g, '31.2万', x + 282, y + 106, { size: 42, color: KB.plus, align: 'right', weight: 900 }); g.restore(); }
}
// ---------- 夜の食卓：ラップをかけた夕飯と、空いた椅子。時計 ----------
export function dinnerCold(g, { t = 0, h = 9, m = 20 } = {}) {
  livingK(g, { table: 0, lamp: 0.6 });
  circ(g, 560, 330, 92, '#5a4636'); circ(g, 560, 330, 78, '#fbf8f0'); const hA = (h + m / 60) * Math.PI / 6, mA = m * Math.PI / 30; line(g, 560, 330, 560 + Math.sin(hA) * 38, 330 - Math.cos(hA) * 38, 9, '#222'); line(g, 560, 330, 560 + Math.sin(mA) * 58, 330 - Math.cos(mA) * 58, 6, '#222'); circ(g, 560, 330, 6, KB.red);
  fillRR(g, 380, 560, 330, 50, 20, '#7a5638'); for (const x of [396, 500, 590, 670]) fillRR(g, x, 590, 24, 260, 6, '#6a4a30');
  vgrad(g, -300, 800, W + 600, 1500, [[0, '#a87f58'], [1, '#4a3322']]); line(g, -300, 802, W + 300, 802, 6, '#c69a70');
  const wrap = (x, y, rx, ry) => { g.save(); g.globalAlpha = 0.34; ell(g, x, y - 8, rx, ry, '#fff'); g.globalAlpha = 0.7; line(g, x - rx * 0.5, y - ry * 0.4, x + rx * 0.1, y - ry * 0.62, 5, '#fff'); line(g, x - rx * 0.2, y + ry * 0.1, x + rx * 0.5, y - ry * 0.2, 4, '#fff'); g.restore(); };
  ell(g, 560, 940, 200, 74, '#f4f2ec'); ell(g, 560, 934, 150, 50, '#b8703a'); ell(g, 510, 924, 46, 22, '#8a4a22'); ell(g, 610, 930, 50, 24, '#d8903a'); ell(g, 560, 948, 34, 15, '#5a9a48'); wrap(560, 934, 192, 68);
  ell(g, 290, 1030, 108, 46, '#e8eef6'); ell(g, 290, 1020, 84, 32, '#fdfcf6'); wrap(290, 1020, 102, 42); ell(g, 820, 1030, 104, 46, '#3a2622'); ell(g, 820, 1020, 82, 32, '#8a5a34'); wrap(820, 1020, 98, 42);
  line(g, 400, 1086, 700, 1080, 11, '#2c3a5c'); line(g, 400, 1102, 700, 1098, 11, '#2c3a5c');
}
// ---------- 家計簿の1件：お弁当 0円。shown 1..3＝出た段、whoK・memoK＝光らせる ----------
export function bentoEntry(p, w, h, { t = 9, whoK = 0, memoK = 0, memo = 1 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h); header(p, w, '支出');
  fillRR(p, 24, 170, w - 48, 250, 26, '#fff'); text(p, '12月28日（月）', 64, 222, { size: 32, color: KB.sub, align: 'left', weight: 800 }); text(p, 'お弁当', 64, 330, { size: 74, color: KB.text, align: 'left', weight: 900 }); text(p, '0円', w - 60, 334, { size: 96, color: KB.text, align: 'right', weight: 900 });
  const y1 = 444, y2 = 654; fillRR(p, 24, y1, w - 48, 190, 24, '#fff'); text(p, '入れた人', 60, y1 + 46, { size: 30, color: KB.sub, align: 'left', weight: 800 }); circ(p, 92, y1 + 126, 34, KB.hus); text(p, 'ユ', 92, y1 + 127, { size: 38, color: '#fff', weight: 900 }); text(p, 'ユウジ', 146, y1 + 126, { size: 60, color: whoK > 0.4 ? KB.red : KB.text, align: 'left', weight: 900 }); box(p, 24, y1, w - 48, 190, 24, whoK, t);
  if (memo > 0) { p.save(); p.globalAlpha = clamp(memo); fillRR(p, 24, y2, w - 48, 270, 24, '#fff'); text(p, 'メモ', 60, y2 + 46, { size: 30, color: KB.sub, align: 'left', weight: 800 }); text(p, 'ごちそうさま。', 60, y2 + 118, { size: 50, color: KB.text, align: 'left', weight: 900 }); text(p, 'もう、作らなくていいよ。', 60, y2 + 200, { size: 50, color: memoK > 0.4 ? KB.red : KB.text, align: 'left', weight: 900 }); box(p, 24, y2, w - 48, 270, 24, memoK, t); p.restore(); }
}
// ---------- 夜の玄関先。box＝洗ったお弁当箱（紫の包みの上）。寄り ----------
export function doorstepBento(g, { t = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1200, [[0, '#121622'], [1, '#22283a']]); house(g, 170, 640, 0.6, { wall: '#3a3c48', roof: '#2a2c36', lit: 1 }); house(g, 900, 620, 0.55, { wall: '#343642', roof: '#26282f' }); line(g, 640, 640, 640, 130, 14, '#2e323e'); line(g, 640, 136, 560, 150, 10, '#2e323e'); glow(g, 548, 170, 260, 'rgba(255,235,190,1)', 0.6);
  vgrad(g, -300, 640, W + 600, 1700, [[0, '#5e5a58'], [1, '#242220']]); for (let i = 0; i < 5; i++) line(g, -300, 720 + i * 150, W + 300, 720 + i * 150, 4, 'rgba(0,0,0,.25)'); for (let i = -2; i < 8; i++) line(g, 540 + (i - 3) * 130, 640, 540 + (i - 3) * 330, 2000, 4, 'rgba(0,0,0,.25)');
  poly(g, [[120, 640], [960, 640], [1300, 2400], [-220, 2400]], 'rgba(255,225,160,.2)');
  ell(g, 540, 1040, 380, 60, 'rgba(0,0,0,.4)'); poly(g, [[170, 900], [560, 760], [920, 890], [560, 1080]], '#8f7ab8'); poly(g, [[170, 900], [560, 1080], [560, 1100], [170, 918]], '#6a5890');
  // 箱（ななめ上から）とふた、はし箱
  fillRR(g, 290, 770, 500, 200, 40, '#1e2a48'); fillRR(g, 290, 730, 500, 190, 44, '#2c3a5c'); fillRR(g, 316, 748, 448, 146, 34, '#3a4c76'); line(g, 360, 780, 560, 774, 9, 'rgba(255,255,255,.4)'); fillRR(g, 330, 930, 420, 40, 18, '#c8323a');
  for (const [x, y] of [[430, 850], [610, 820], [690, 866], [520, 880]]) { ell(g, x, y, 9, 12, 'rgba(220,235,255,.75)'); }
  if (t > 0) for (let i = 0; i < 16; i++) { const x = (i * 137 + 40) % 1080, y = (i * 211 + t * 90) % 1300; circ(g, x + Math.sin(t + i) * 14, y, 4 + (i % 3), 'rgba(255,255,255,.5)'); }
}
// 夜の玄関（内側から）。open＝ドアが開く。外にはだれもいない
export function genkanYoru(g, { t = 0, open = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#6a5e50'], [1, '#2e2820']]); fillRR(g, 250, 170, 560, 1030, 6, '#3e3228'); g.save(); g.beginPath(); g.rect(274, 194, 512, 1006); g.clip();
  vgrad(g, 274, 194, 512, 1006, [[0, '#0e1220'], [1, '#1e2436']]); house(g, 420, 900, 0.75, { wall: '#343642', roof: '#26282f', lit: 1 }); line(g, 690, 940, 690, 330, 14, '#2e323e'); glow(g, 690, 340, 260, 'rgba(255,235,190,1)', 0.6); poly(g, [[274, 900], [786, 900], [786, 1200], [274, 1200]], '#383634');
  for (let i = 0; i < 12; i++) circ(g, 274 + (i * 97) % 512, 194 + (i * 173 + t * 100) % 1000, 5, 'rgba(255,255,255,.55)');
  const dw = 512 * (1 - ease(clamp(open)) * 0.84); fillRR(g, 274, 194, dw, 1006, 3, '#34443f'); fillRR(g, 274 + dw * 0.2, 280, dw * 0.12, 560, 3, '#5a6a70'); circ(g, 274 + dw * 0.88, 720, 18, '#d8c890'); g.restore();
  fillRR(g, 850, 900, 330, 300, 6, '#6a4e36'); vgrad(g, -300, 1200, W + 600, 1000, [[0, '#6a655c'], [1, '#22201c']]);
}

// ================= 第4話 義母の家計簿 =================
// 押し入れの棚に並ぶ家計簿の背（平成・令和の年）。x0..x1 に詰めて並べる
const BOOKC = ['#7a4a3a', '#4a5a6a', '#6a6a4a', '#7a5a6a', '#8a7a5a', '#4a6a5a', '#6a4a5a'];
const yearJ = y => (y < 2019 ? '平成' + (y - 1988) : '令和' + (y - 2018));
function books(g, x0, y, w, h, n, y0, { pull = -1, k = 0 } = {}) {
  const bw = w / n; for (let i = 0; i < n; i++) {
    const x = x0 + i * bw, hh = h * (0.9 + ((i * 7) % 5) * 0.024), up = i === pull ? 26 * k : 0; fillRR(g, x + 2, y - hh + up, bw - 4, hh, 4, i === pull ? '#b89a6a' : BOOKC[(i * 3 + y0) % 7]);
    if (i === pull) for (let q = 0; q < 6; q++) line(g, x + 4 + (q % 2) * (bw - 14), y - hh + up + 8 + q * hh * 0.17, x + 10 + (q % 2) * (bw - 14), y - hh + up + 24 + q * hh * 0.17, 4, '#e6d6b0');
    fillRR(g, x + 8, y - hh + up + 18, bw - 16, hh * 0.62, 3, '#f2ead6'); [...yearJ(y0 + i)].forEach((c, q) => text(g, c, x + bw / 2, y - hh + up + 38 + q * Math.min(28, hh * 0.15), { size: Math.min(26, bw * 0.5), color: '#3a2c22', font: SERIF, weight: 700 }));
  }
}
// ---------- 義母の家の茶の間（冬の昼）。open 0..1＝押し入れのふすまが開く。day 0＝夕方 ----------
export function tokiRoom(g, { t = 0, open = 0, table = 1, dim = 0, hi = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1400, [[0, mix('#d6cbb2', '#3c382e', dim)], [1, mix('#b8ab8e', '#2a271f', dim)]]); fillRR(g, -300, 120, W + 600, 34, 0, mix('#7a5c40', '#2c2218', dim));
  // 左：障子の明かり
  fillRR(g, -40, 200, 250, 720, 4, mix('#f6f1e2', '#8a8470', dim)); for (let i = 0; i < 4; i++) line(g, -40, 340 + i * 144, 210, 340 + i * 144, 6, '#9a7a56'); for (let i = 0; i < 3; i++) line(g, 20 + i * 72, 200, 20 + i * 72, 920, 6, '#9a7a56'); glow(g, 90, 560, 420, 'rgba(255,246,220,1)', 0.25 * (1 - dim));
  // 押し入れ
  fillRR(g, 280, 180, 730, 760, 4, mix('#6a4e34', '#2a2018', dim)); fillRR(g, 300, 200, 690, 720, 0, '#1c1610');
  if (open > 0) { fillRR(g, 300, 540, 690, 24, 0, '#5a4430'); books(g, 312, 540, 330, 250, 8, 1996, { pull: 0, k: 1 }); books(g, 312, 916, 330, 270, 8, 2004); fillRR(g, 660, 640, 300, 276, 6, '#8a6a4a'); glow(g, 480, 540, 420, 'rgba(255,240,205,1)', 0.16 * open); }
  const e = ease(clamp(open)), fus = x => { fillRR(g, x, 200, 345, 720, 2, mix('#ece2c8', '#5a5444', dim)); g.lineWidth = 12; g.strokeStyle = mix('#5a4028', '#221810', dim); g.strokeRect(x + 6, 206, 333, 708); for (let k = 0; k < 3; k++) { const yy = 760 + k * 40; g.beginPath(); g.moveTo(x + 20, yy); g.quadraticCurveTo(x + 170, yy - 50, x + 325, yy); g.lineWidth = 5; g.strokeStyle = mix('#c6b48c', '#3c3626', dim); g.stroke(); } };
  fus(645); circ(g, 690, 560, 22, '#6a4e34'); circ(g, 690, 560, 14, '#c0a468'); fus(300 + e * 345); circ(g, 300 + e * 345 + 300, 560, 22, '#6a4e34'); circ(g, 300 + e * 345 + 300, 560, 14, '#c0a468');
  if (hi > 0) { g.save(); g.globalAlpha = clamp(hi) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 11; g.strokeStyle = KB.red; rr(g, 270, 170, 750, 780, 14); g.stroke(); g.restore(); }
  // 畳・ちゃぶ台・湯のみ
  vgrad(g, -300, 940, W + 600, 1400, [[0, mix('#b0a878', '#3e3a28', dim)], [1, mix('#6e6844', '#1c1a12', dim)]]); for (const x of [120, 560, 1000]) line(g, lerp(540, x, 0.9), 940, lerp(540, x, 2.2), H + 300, 9, '#4e4a30');
  if (table) { ell(g, 540, 1150, 380, 90, 'rgba(0,0,0,.25)'); ell(g, 540, 1110, 370, 84, '#7a5030'); ell(g, 540, 1098, 370, 84, '#9a6a42'); fillRR(g, 610, 1030, 70, 70, 14, '#6a8a8a'); ell(g, 645, 1032, 35, 11, '#a8b87a'); }
}
// ---------- 押し入れの中の寄り：30年分の家計簿。奥に、青い小さなスリッパ（せりふでは言わない）。pull 0..1＝すり切れた1冊が出てくる ----------
export function closetIn(g, { t = 0, pull = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2c2218'], [1, '#100c08']]); glow(g, 500, 520, 760, 'rgba(255,232,190,1)', 0.22);
  for (const y of [470, 860, 1250]) { fillRR(g, -300, y, W + 600, 34, 0, '#6a4e34'); fillRR(g, -300, y + 34, W + 600, 16, 0, 'rgba(0,0,0,.35)'); }
  books(g, 30, 470, 800, 330, 10, 1996, { pull: 2, k: 0 }); books(g, 30, 860, 1020, 330, 13, 2006); books(g, 30, 1250, 700, 330, 8, 2019);
  // 奥の箱と、青いスリッパ
  fillRR(g, 868, 330, 190, 140, 8, '#8a6a4a'); fillRR(g, 868, 330, 190, 30, 6, '#a07e58'); for (const x of [908, 980]) { ell(g, x, 306, 30, 38, '#cfe0f4'); g.beginPath(); g.moveTo(x - 31, 306); g.bezierCurveTo(x - 36, 256, x + 36, 256, x + 31, 306); g.closePath(); g.fillStyle = '#4a7ab8'; g.fill(); }
  if (pull > 0) { const k = ease(clamp(pull)); g.save(); g.translate(lerp(230, 540, k), lerp(300, 660, k)); g.scale(lerp(0.3, 1, k), lerp(0.3, 1, k)); g.rotate(-0.04 * k); oldCoverIn(g); g.restore(); }
}
function oldCoverIn(g) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -300, -420, 600, 840, 10, '#b89a6a'); g.restore(); toneRect(g, -300, -420, 600, 840, 'rgba(80,50,20,.18)', 9, 2);
  fillRR(g, -300, -420, 70, 840, 8, '#7a4a3a'); for (const [x, y, r] of [[-290, 410, 0.7], [292, -410, 0.8], [292, 410, -0.6]]) { g.save(); g.translate(x, y); g.rotate(r); fillRR(g, -46, -30, 92, 60, 14, '#e6d6b0'); g.restore(); } for (let i = 0; i < 9; i++) line(g, 270 + (i % 2) * 16, -320 + i * 76, 296, -300 + i * 76, 5, '#dcc89a');
  fillRR(g, -170, -290, 390, 400, 4, '#f4ecd8'); g.lineWidth = 4; g.strokeStyle = '#8a6a4a'; g.strokeRect(-158, -278, 366, 376); hand(g, '平成八年', 25, -190, { size: 72, align: 'center', style: 'b', color: '#2a2430', seed: 8 }); hand(g, '家計簿', 25, -40, { size: 104, align: 'center', style: 'b', color: '#2a2430', seed: 3 });
  text(g, '高瀬', 25, 230, { size: 48, color: '#4a3422', font: SERIF, weight: 700 });
}
export function oldCover(g, { t = 0 } = {}) { closetIn(g, {}); g.fillStyle = 'rgba(8,6,4,.6)'; g.fillRect(-300, -300, W + 600, H + 600); g.save(); g.translate(540, 660); g.rotate(-0.04 + Math.sin(t * 1.2) * 0.005); oldCoverIn(g); g.restore(); }
// ---------- 紙の家計簿の1ページ。rows＝[日, ことがら, 金額, 赤?]。hi＝囲む行の番号、memo 0..1＝欄外の手書き、strike 0..1＝線で消える（strikeRow） ----------
export function paperLedger(g, { t = 0, title = '平成八年 十二月', rows, hi = -1, hiK = 0, hi2 = -1, memo = 0, memoS = 'ひより荘 2号室', strikeRow = -1, strike = 0, aged = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#6a5238'], [1, '#241a10']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; fillRR(g, 60, 150, 960, 1010, 6, aged ? '#e8dab4' : '#f6f0de'); g.restore(); if (aged) { glow(g, 90, 1120, 260, 'rgba(120,70,20,1)', 0.06); toneRect(g, 60, 150, 960, 1010, 'rgba(130,90,40,.10)', 12, 2); }
  hand(g, title, 540, 214, { size: 54, align: 'center', style: 'b', color: '#3a2c3a', seed: 6 });
  fillRR(g, 90, 262, 900, 66, 0, aged ? '#c8b888' : '#d8ccb0'); for (const [s, x] of [['日', 150], ['ことがら', 400], ['金額', 800]]) text(g, s, x, 296, { size: 32, color: '#4a3a2a', font: SERIF, weight: 700 });
  line(g, 210, 262, 210, 1130, 3, '#b0605a'); line(g, 610, 262, 610, 1130, 3, '#b0605a');
  for (let i = 0; i < 6; i++) line(g, 90, 460 + i * 132, 990, 460 + i * 132, 2, '#a89a70', 'butt');
  rows.forEach(([d, s, m, red], i) => { const y = 396 + i * 132, c = red ? '#b02a30' : '#23284a'; hand(g, d, 150, y, { size: 50, align: 'center', style: 'b', color: '#23284a', seed: 20 + i }); hand(g, s, 236, y, { size: 74, style: 'b', color: c, seed: 30 + i }); hand(g, m, 972, y, { size: 66, align: 'right', style: 'b', color: c, seed: 40 + i });
    if (i === strikeRow && strike > 0) { const x2 = lerp(120, 980, clamp(strike)); line(g, 120, y + 6, x2, y - 4, 9, '#b02a30'); if (strike > 0.5) line(g, 124, y + 24, lerp(124, 976, clamp(strike * 2 - 1)), y + 14, 7, '#b02a30'); } });
  if (memo > 0) { g.save(); g.beginPath(); g.rect(200, 700, 800 * clamp(memo), 220); g.clip(); hand(g, memoS, 600, 806, { size: 96, align: 'center', style: 'b', color: '#b02a30', seed: 13 }); line(g, 240, 878, 960, 870, 6, '#b02a30'); g.restore(); }
  for (const h of [hi, hi2]) if (h >= 0) box(g, 100, 332 + h * 132, 880, 126, 14, hiK, t);
}
export const OLD25 = [['25', '給料', '218,000'], ['25', '家賃', '32,000', 1]];
export const LAST_PAGE = [['24', 'ふろしき', '600'], ['25', '家賃', '32,000', 1], ['25', 'トラック代', '8,000']];
export const NOW25 = [['24', '灯油', '1,900'], ['25', '清掃', '＋68,000'], ['25', '家賃', '68,000', 1]];
// ---------- 30年前の夜の玄関。ひざをかかえて座る男の子（8歳のユウジ）。荷物のふろしき ----------
export function genkanBoy(g, { t = 0, P: K, head, z = 1, sepia = 0.25, talk = 0, bag = 1, girl = 0, back = null } = {}) {
  if (back) back(g); else {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#4a4034'], [1, '#1c1712']]); fillRR(g, 240, 130, 600, 800, 4, '#2c221a'); fillRR(g, 262, 152, 556, 778, 2, '#28304a');
  for (let i = 1; i < 7; i++) line(g, 262 + i * 79, 152, 262 + i * 79, 930, 9, '#5a4430'); line(g, 262, 540, 818, 540, 14, '#5a4430'); glow(g, 640, 330, 380, 'rgba(190,205,255,1)', 0.22); line(g, 540, 152, 540, 930, 14, '#4a3626');
  fillRR(g, -300, 930, W + 600, 170, 0, '#5a5650'); fillRR(g, -300, 1080, W + 600, 60, 0, '#8a6442'); vgrad(g, -300, 1140, W + 600, 900, [[0, '#5a3e26'], [1, '#160f09']]); glow(g, 540, 640, 760, 'rgba(255,205,140,1)', 0.16);
  // くつ（父親のくつはない）
  for (const x of [250, 306]) ell(g, x, 1040, 22, 38, girl ? '#ff9ab4' : '#e8e4da');
  if (bag) { g.save(); g.translate(890, 1090); ell(g, 0, 10, 150, 20, 'rgba(0,0,0,.35)'); g.beginPath(); g.moveTo(-130, 0); g.quadraticCurveTo(-150, -170, 0, -180); g.quadraticCurveTo(150, -170, 130, 0); g.closePath(); g.fillStyle = KB.enji; g.fill(); poly(g, [[-20, -176], [-96, -250], [-40, -262], [6, -190], [60, -262], [104, -238], [24, -172]], '#8a3a4a'); g.restore(); }
  }
  // 座る子（正面。式台にこしかけて、こちらを向く）
  const br = Math.sin(t * 1.7) * 2; g.save(); g.translate(540, 1090); g.scale(z, z); ell(g, 0, 34, 170, 24, 'rgba(0,0,0,.35)');
  for (const sd of [-1, 1]) { line(g, sd * 46, -30, sd * 58, -120, 66, K.bottom); line(g, sd * 58, -120, sd * 50, 10, 54, K.bottom); ell(g, sd * 52, 22, 40, 24, girl ? '#ff9ab4' : '#4a7ab8'); }
  g.translate(0, br); g.beginPath(); g.moveTo(-86, -40); g.lineTo(-92, -196); g.quadraticCurveTo(-84, -262, -30, -270); g.lineTo(30, -270); g.quadraticCurveTo(84, -262, 92, -196); g.lineTo(86, -40); g.closePath(); g.fillStyle = K.top; g.fill(); g.save(); g.clip(); toneRect(g, 6, -280, 110, 260, 'rgba(0,0,0,.35)', 9, 2.4); g.restore();
  for (const sd of [-1, 1]) line(g, sd * 84, -210, sd * 40, -104, 40, K.top2); circ(g, -26, -98, 24, '#f0d3bd'); circ(g, 26, -98, 24, '#f0d3bd');
  head(g, K, 0, -356, 92, { eyes: 'normal', brow: -0.5, mouth: 'line', look: 0, talk, lightFrom: 'left' }); if (girl) for (const sd of [-1, 1]) circ(g, sd * 88, -396, 12, '#ffd451'); g.restore();
  if (sepia > 0) { g.fillStyle = `rgba(120,80,30,${sepia})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
// ---------- 朝4時の町。draw＝歩く人 ----------
export function town4(g, { t = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, 1500, [[0, '#080c18'], [1, '#1c2338']]); const R = rng(5); for (let i = 0; i < 40; i++) circ(g, R() * 1200 - 60, R() * 560, 2 + R() * 2, 'rgba(220,230,255,.6)');
  house(g, 130, 1000, 1.15, { wall: '#2a2e3c', roof: '#1c202c' }); house(g, 960, 980, 1.05, { wall: '#262a38', roof: '#1a1e2a' }); house(g, 560, 930, 0.6, { wall: '#2e3240', roof: '#20242e' });
  vgrad(g, -300, 980, W + 600, 1200, [[0, '#33363e'], [1, '#101116']]); line(g, 800, 1060, 800, 190, 18, '#3a3e4a'); line(g, 800, 200, 700, 214, 12, '#3a3e4a'); fillRR(g, 650, 206, 80, 24, 10, '#ffe9b0'); glow(g, 690, 230, 520, 'rgba(255,225,160,1)', 0.5); g.save(); g.globalCompositeOperation = 'lighter'; ell(g, 690, 1130, 330, 60, 'rgba(255,220,150,.16)'); g.restore();
  if (draw) draw(g); for (let i = 0; i < 20; i++) circ(g, (i * 137 + 30) % 1080 + Math.sin(t + i) * 12, (i * 211 + t * 80) % 1500, 4, 'rgba(255,255,255,.4)');
}
// 丸い掛け時計
export function clockAt(g, x, y, r, h, m) { circ(g, x, y, r, '#5a4636'); circ(g, x, y, r * 0.86, '#fbf8f0'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(g, x + Math.sin(a) * r * 0.7, y - Math.cos(a) * r * 0.7, x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78, 5, '#555'); } const hA = (h + m / 60) * Math.PI / 6, mA = m * Math.PI / 30; line(g, x, y, x + Math.sin(hA) * r * 0.42, y - Math.cos(hA) * r * 0.42, 9, '#222'); line(g, x, y, x + Math.sin(mA) * r * 0.64, y - Math.cos(mA) * r * 0.64, 6, '#222'); circ(g, x, y, 7, KB.red); }
// ---------- 夜明け前のビルの廊下（床みがき）。draw＝人、bucket ----------
export function bldgFloor(g, { t = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, 1400, [[0, '#4a525c'], [1, '#6a727a']]); for (let i = 0; i < 3; i++) { const x = 60 + i * 340; fillRR(g, x, 220, 270, 520, 4, '#10162a'); line(g, x + 135, 220, x + 135, 740, 8, '#5a626c'); for (let k = 0; k < 5; k++) fillRR(g, x + 20 + (k * 53) % 220, 480 + (k * 71) % 230, 18, 14, 2, 'rgba(255,225,150,.55)'); }
  for (let i = 0; i < 2; i++) fillRR(g, 180 + i * 480, 90, 260, 26, 8, '#f4f8ff'); glow(g, 540, 110, 700, 'rgba(220,235,255,1)', 0.25);
  vgrad(g, -300, 880, W + 600, 1400, [[0, '#8a949c'], [1, '#2c3238']]); for (let i = 0; i < 7; i++) line(g, lerp(540, i * 180, 0.9), 880, lerp(540, i * 180, 2.4), H + 300, 4, 'rgba(30,40,50,.3)'); for (let i = 0; i < 4; i++) line(g, -300, 960 + i * i * 60 + i * 40, W + 300, 960 + i * i * 60 + i * 40, 4, 'rgba(30,40,50,.3)');
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) ell(g, 310 + i * 480, 1010, 190, 34, 'rgba(230,240,255,.18)'); g.restore();
  poly(g, [[810, 1010], [960, 1010], [940, 1170], [830, 1170]], '#4a80b0'); ell(g, 885, 1010, 75, 18, '#a8d0ea'); g.lineWidth = 7; g.strokeStyle = '#c8ccd2'; g.beginPath(); g.arc(885, 1010, 76, Math.PI, 0); g.stroke();
  if (draw) draw(g);
}
// ---------- 義母の手に、孫の小さな手。k 0..1＝重なる ----------
export function twoHands(g, { t = 0, k = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#a87f58'], [1, '#4a3322']]); glow(g, 480, 620, 620, 'rgba(255,240,210,1)', 0.2);
  enjiHand(g, 560, 680, 1.75, { rot: 0.05 }); const e = ease(clamp(k));
  g.save(); g.translate(lerp(-260, 330, e), lerp(980, 800, e)); g.rotate(-0.35); fillRR(g, -900, -70, 860, 150, 50, '#ff9ab4'); fillRR(g, -70, -62, 50, 132, 18, '#ffe2ea'); fillRR(g, -44, -56, 150, 120, 52, '#f6dac6'); for (let i = 0; i < 4; i++) fillRR(g, 70, -58 + i * 30, 104 - Math.abs(i - 1.4) * 14, 28, 14, i % 2 ? '#f6dac6' : '#f0d0ba'); g.restore();
}
// ---------- お正月の食卓：鏡もちと、だれも使っていない3人目のおはし ----------
export function newYear(g, { t = 0 } = {}) {
  livingK(g, { table: 0, day: 1 }); fillRR(g, 380, 560, 330, 50, 20, '#7a5638'); for (const x of [396, 500, 590, 670]) fillRR(g, x, 590, 24, 260, 6, '#6a4a30'); vgrad(g, -300, 800, W + 600, 1500, [[0, '#b88f66'], [1, '#5a4030']]); line(g, -300, 802, W + 300, 802, 6, '#d6ac80');
  poly(g, [[170, 850], [350, 850], [330, 900], [190, 900]], '#d8a868'); ell(g, 260, 838, 84, 34, '#fdfcf6'); ell(g, 260, 796, 60, 28, '#fdfcf6'); circ(g, 260, 752, 26, '#f0902a'); ell(g, 272, 726, 14, 7, '#5a9a48');
  for (const [x, y, c, r] of [[250, 1040, '#ff8fb1', 78], [820, 1040, KB.me, 92], [560, 900, KB.hus, 92]]) { ell(g, x, y, r, r * 0.4, '#3a2622'); ell(g, x, y - 8, r * 0.8, r * 0.28, y === 900 ? '#241814' : '#e8dcc0'); if (y !== 900) { ell(g, x - 10, y - 12, r * 0.3, r * 0.12, '#fff'); ell(g, x + 26, y - 6, 12, 7, '#5a9a48'); } line(g, x - r, y + 62, x + r, y + 58, 9, c); }
}
// ---------- 家計簿の1件（だれが入れたかを大きく）。家賃 68,000円 ユウジ ----------
export function rentByHus(p, w, h, { t = 9, whoK = 0, amtK = 0, who = 1 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h); header(p, w, '支出');
  fillRR(p, 24, 170, w - 48, 290, 26, '#fff'); text(p, '1月25日（月）', 64, 224, { size: 32, color: KB.sub, align: 'left', weight: 800 }); text(p, '家賃', 64, 304, { size: 70, color: KB.text, align: 'left', weight: 900 }); text(p, '−68,000円', w - 60, 396, { size: 88, color: amtK > 0.4 ? KB.red : KB.text, align: 'right', weight: 900 });
  const y1 = 484, y2 = 704; if (who > 0) { p.save(); p.globalAlpha = clamp(who); fillRR(p, 24, y1, w - 48, 200, 24, '#fff'); text(p, '入れた人', 60, y1 + 48, { size: 30, color: KB.sub, align: 'left', weight: 800 }); circ(p, 94, y1 + 130, 36, KB.hus); text(p, 'ユ', 94, y1 + 131, { size: 40, color: '#fff', weight: 900 }); text(p, 'ユウジ', 150, y1 + 130, { size: 68, color: whoK > 0.4 ? KB.red : KB.text, align: 'left', weight: 900 }); box(p, 24, y1, w - 48, 200, 24, whoK, t); p.restore(); }
  fillRR(p, 24, y2, w - 48, 180, 24, '#fff'); text(p, 'メモ', 60, y2 + 46, { size: 30, color: KB.sub, align: 'left', weight: 800 }); text(p, 'ひより荘　2号室', 60, y2 + 116, { size: 56, color: KB.text, align: 'left', weight: 900 });
}
// ---------- 夜のひより荘。lit 0..1＝2号室の窓に、明かりがつく ----------
export function hiyoriNight(g, { t = 0, lit = 1 } = {}) {
  hiyori(g, { t, dim: 1 }); g.fillStyle = 'rgba(8,10,26,.62)'; g.fillRect(-300, -300, W + 600, H + 600);
  if (lit > 0) { g.save(); g.globalAlpha = clamp(lit); fillRR(g, 436, 780, 92, 150, 3, '#ffe4a0'); line(g, 482, 780, 482, 930, 5, '#a88a50'); ell(g, 505, 880, 15, 18, 'rgba(70,50,40,.55)'); fillRR(g, 484, 896, 42, 34, 10, 'rgba(70,50,40,.55)'); g.restore(); glow(g, 482, 855, 420, 'rgba(255,214,130,1)', 0.6 * lit); poly(g, [[430, 1160], [536, 1160], [640, 1360], [380, 1360]], `rgba(255,220,140,${0.12 * lit})`); }
  for (let i = 0; i < 18; i++) circ(g, (i * 137 + 40) % 1080 + Math.sin(t + i) * 14, (i * 211 + t * 90) % 1400, 4 + (i % 3), 'rgba(255,255,255,.5)');
}

// ================= 最終話 家計簿 =================
// 畳にひざをかかえて座る大人（正面。コートのまま）。x,y＝おしりの下。K＝人物、head＝noir.js の head
export function sitMan(g, x, y, s, K, head, o = {}) {
  const br = Math.sin((o.t || 0) * 1.6) * 2, coat = '#4a463f', coat2 = '#3c3933'; g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 40, 260, 30, 'rgba(0,0,0,.32)');
  g.save(); g.translate(0, br); g.beginPath(); g.moveTo(-150, 30); g.lineTo(-146, -210); g.quadraticCurveTo(-134, -300, -46, -312); g.lineTo(46, -312); g.quadraticCurveTo(134, -300, 146, -210); g.lineTo(150, 30); g.closePath(); g.fillStyle = coat; g.fill(); g.save(); g.clip(); toneRect(g, 10, -320, 160, 380, 'rgba(0,0,0,.38)', 9, 2.4); g.restore();
  poly(g, [[-40, -312], [40, -312], [0, -170]], '#f4f4f0'); poly(g, [[-10, -296], [10, -296], [14, -200], [0, -176], [-14, -200]], '#7a5aa8'); for (const sd of [-1, 1]) poly(g, [[sd * 40, -318], [sd * 76, -296], [sd * 40, -200], [0, -160]], coat2); g.restore();
  for (const sd of [-1, 1]) { line(g, sd * 78, 6, sd * 92, -128, 74, '#2a2e38'); line(g, sd * 92, -128, sd * 74, 26, 62, '#23262f'); ell(g, sd * 80, 36, 46, 20, '#e4e0d6'); }
  g.translate(0, br); for (const sd of [-1, 1]) line(g, sd * 134, -230, sd * 128, -120, 58, coat2); line(g, -128, -118, 40, -104, 50, coat2); line(g, 128, -118, -30, -92, 50, coat); circ(g, 46, -104, 27, '#f0d3bd'); circ(g, -40, -90, 27, '#f0d3bd');
  head(g, K, 0, -412, 98, { eyes: 'normal', brow: -0.7, mouth: 'line', look: 0, lightFrom: 'right', ...o }); g.restore();
}
// ---------- 冬の夜の2号室（外の街灯だけ）。座っている夫は draw で ----------
export function room2Night(g, { t = 0, draw = null, lamp = 1 } = {}) {
  room2(g, { t, dim: 0.62, night: 1 }); if (lamp > 0) { line(g, 540, -300, 540, 96, 5, '#2a261e'); poly(g, [[470, 150], [610, 150], [576, 92], [504, 92]], '#8a7a5a'); ell(g, 540, 152, 66, 13, '#fff0c0'); glow(g, 540, 170, 700, 'rgba(255,216,140,1)', 0.4 * lamp); }
  if (draw) draw(g);
}
// ---------- 義母が送った封筒（あて名は 高瀬サチ様）。n＝出てきた鍵の数（0〜2） ----------
export function envelope2(g, { t = 0, n = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8a6a4a'], [1, '#33241a']]); for (let i = 0; i < 8; i++) line(g, -300, 60 + i * 220, W + 300, 74 + i * 220, 4, 'rgba(40,20,8,.22)');
  g.save(); g.translate(430, 520); g.rotate(-0.07); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 36; fillRR(g, -300, -370, 600, 780, 6, '#e6d2a4'); g.shadowBlur = 0; toneRect(g, -300, -370, 600, 780, 'rgba(120,80,30,.12)', 10, 2);
  for (let i = 0; i < 24; i++) poly(g, [[-300 + i * 25, -370], [-287 + i * 25, -352 - (i * 7 % 5) * 3], [-275 + i * 25, -370]], '#6a4c30'); // ちぎって開けた口
  fillRR(g, 176, -330, 90, 110, 3, '#f6f0e0'); g.lineWidth = 3; g.strokeStyle = '#b0605a'; g.strokeRect(184, -322, 74, 94); circ(g, 221, -276, 22, '#c86a5a');
  hand(g, '高瀬 サチ 様', 0, -60, { size: 96, align: 'center', style: 'b', color: '#22222e', seed: 6 }); hand(g, '高瀬トキコ', 110, 300, { size: 46, align: 'center', style: 'b', color: '#22222e', seed: 9 }); g.restore();
  for (let i = 0; i < 2; i++) { const a = ease(clamp(n - i)); if (a <= 0) continue; const x = lerp(520, [660, 870][i], a), y = lerp(330, [560, 640][i], a); g.save(); g.globalAlpha = clamp(a * 2); glow(g, x, y + 130, 260, 'rgba(255,220,130,1)', 0.35 * a); ell(g, x + 14, y + 150, 70, 160, 'rgba(0,0,0,.22)'); key1(g, x, y, 1.35, { c: '#d8b860', c2: '#94742a', rot: [0.16, -0.12][i] }); g.restore(); }
}
// ---------- 家計簿の予算の画面（4月〜。2人分だけ）。shown＝出た行、hi＝人数を囲む ----------
export function budget2(p, w, h, { t = 9, shown = 4, hiK = 0 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h); header(p, w, '予算', '2027年4月から');
  fillRR(p, 24, 170, w - 48, 180, 24, '#fff'); text(p, '家族の人数', 60, 214, { size: 30, color: KB.sub, align: 'left', weight: 800 });
  [['サチ', KB.me], ['ハナ', '#ffb03a']].forEach(([n, c], i) => { circ(p, 96 + i * 230, 294, 34, c); text(p, n[0], 96 + i * 230, 296, { size: 36, color: '#fff', weight: 900 }); text(p, n, 144 + i * 230, 296, { size: 44, color: KB.text, align: 'left', weight: 900 }); });
  text(p, '2人', w - 58, 294, { size: 62, color: hiK > 0.4 ? KB.red : KB.text, align: 'right', weight: 900 }); box(p, 24, 170, w - 48, 180, 24, hiK, t);
  [['家賃', 68000, '2号室'], ['食費', 32000, '2人分'], ['ハナの給食費', 4600, '1年生'], ['ランドセル貯金', 5000, 'あと少し']].forEach(([s, n, m], i) => { const a = clamp(shown - i); if (a <= 0) return; const y = 372 + i * 144; p.save(); p.globalAlpha = a; fillRR(p, 24, y, w - 48, 130, 22, '#fff'); fillRR(p, 24, y, 14, 130, 7, KB.app); text(p, s, 62, y + 46, { size: 42, color: KB.text, align: 'left', weight: 900 }); text(p, m, 62, y + 97, { size: 28, color: KB.sub, align: 'left', weight: 800 }); text(p, n.toLocaleString('ja-JP') + '円', w - 54, y + 66, { size: 46, color: KB.text, align: 'right', weight: 900 }); p.restore(); });
}
// ---------- 家を出る日：うちの前の引っ越しのトラック（荷台に段ボール） ----------
export function movingDay(g, { t = 0 } = {}) {
  homeFront(g, { t, fade: 1 }); vgrad(g, -300, 1090, W + 600, 1200, [[0, '#8f8d88'], [1, '#3e3d3b']]);
  ell(g, 470, 1160, 560, 34, 'rgba(0,0,0,.3)'); fillRR(g, 0, 640, 660, 450, 10, '#f2f0ea'); fillRR(g, 26, 668, 608, 392, 4, '#2a2622');
  const B = [[40, 900, 180, 160], [226, 880, 200, 180], [432, 910, 190, 150], [60, 740, 170, 156], [240, 726, 160, 150], [414, 756, 190, 150]]; B.forEach(([x, y, w, h], i) => { fillRR(g, x, y, w, h, 4, i % 2 ? '#c89a68' : '#b98a58'); fillRR(g, x + w / 2 - 14, y, 28, h, 0, 'rgba(240,220,170,.55)'); line(g, x, y + h * 0.36, x + w, y + h * 0.36, 3, 'rgba(80,50,20,.35)'); });
  text(g, 'ハナ', 325, 990, { size: 40, color: '#6a3a1a', weight: 900 });
  poly(g, [[674, 1090], [674, 740], [830, 740], [920, 900], [980, 920], [980, 1090]], '#5a8ab0'); poly(g, [[720, 780], [812, 780], [880, 900], [720, 900]], '#cfe2ee'); circ(g, 958, 1000, 18, '#ffe9a8'); fillRR(g, 0, 1086, 990, 30, 6, '#3a3e46'); for (const x of [140, 300, 820]) { circ(g, x, 1120, 66, '#1c1e22'); circ(g, x, 1120, 30, '#a8aeb4'); }
}
// ---------- 紫の包みのお弁当を、両手で渡す。k 0..1＝スーツの手が受けとる ----------
export function bentoGive(g, { t = 0, k = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#cfd8dc'], [0.5, '#b0aa92'], [1, '#6e6650']]); for (let i = 0; i < 5; i++) glow(g, 120 + i * 220, 300 + (i % 2) * 160, 180, 'rgba(255,250,235,1)', 0.2);
  const e = ease(clamp(k)), y = 700 - e * 20;
  for (const sd of [-1, 1]) { g.save(); g.translate(540 + sd * 250, y + 90); g.rotate(sd * -0.5); fillRR(g, -70, 60, 140, 900, 50, '#e6dccb'); fillRR(g, -60, -70, 120, 180, 56, '#f0d3bd'); g.restore(); }
  ell(g, 540, y + 175, 300, 30, 'rgba(0,0,0,.25)'); fillRR(g, 270, y - 90, 540, 250, 60, '#8f7ab8'); toneRect(g, 560, y - 70, 240, 220, 'rgba(40,20,80,.3)', 10, 2.3); for (let i = 0; i < 5; i++) line(g, 310 + i * 110, y - 80, 340 + i * 100, y + 150, 6, 'rgba(255,255,255,.22)');
  poly(g, [[540, y - 70], [380, y - 190], [450, y - 220]], '#a490cc'); poly(g, [[540, y - 70], [700, y - 190], [630, y - 220]], '#7a66a4'); circ(g, 540, y - 84, 44, '#9a86c4');
  for (const sd of [-1, 1]) { g.save(); g.translate(540 + sd * 250, y + 70); g.rotate(sd * -0.5); fillRR(g, sd < 0 ? 20 : -74, -54, 54, 110, 27, '#f0d3bd'); g.restore(); }
  if (e > 0) for (const sd of [-1, 1]) { g.save(); g.translate(540 + sd * lerp(620, 316, e), y - lerp(300, 30, e)); g.rotate(sd * 0.62); fillRR(g, -84, -900, 168, 820, 40, '#4a463f'); fillRR(g, -74, -104, 148, 56, 12, '#f4f4f0'); fillRR(g, -62, -66, 124, 170, 56, '#e8c9b2'); g.restore(); }
}
// ---------- 2号室の玄関のスリッパ：私・ハナ・（新しく）8歳のユウジの青いスリッパ。k 0..1＝置かれる、hiK＝名前を囲む ----------
export function slippers3(g, { t = 0, k = 1, hiK = 0, only = false } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#b08a60'], [1, '#6a4c30']]); for (let i = 0; i < 8; i++) line(g, -300, 100 + i * 230, W + 300, 100 + i * 230, 5, 'rgba(60,36,16,.28)'); glow(g, 540, 560, 700, 'rgba(255,240,210,1)', 0.2);
  const one = (x, y, s, c, c2, nm, old) => { g.save(); g.translate(x, y); g.scale(s, s); ell(g, 8, 14, 98, 236, 'rgba(0,0,0,.25)'); ell(g, 0, 0, 94, 230, c2); g.beginPath(); g.moveTo(-98, -10); g.bezierCurveTo(-112, -300, 112, -300, 98, -10); g.quadraticCurveTo(0, -60, -98, -10); g.closePath(); g.fillStyle = c; g.fill(); if (old) { g.save(); g.clip(); toneRect(g, -110, -260, 220, 260, 'rgba(255,255,255,.18)', 12, 2); g.restore(); line(g, -70, -40, -40, -70, 5, 'rgba(255,255,255,.5)'); line(g, 50, -60, 78, -36, 5, 'rgba(255,255,255,.5)'); } if (nm) hand(g, nm, 0, -122, { size: nm.length > 1 ? 66 : 74, align: 'center', color: old ? '#f4f0e4' : '#2a1c3a', seed: 4 }); g.restore(); };
  if (only) { one(390, 680, 1.5, '#4a7ab8', '#cfdcea', 'ユウ', true); one(690, 680, 1.5, '#4a7ab8', '#cfdcea', 'ジ', true); if (hiK > 0) { g.save(); g.globalAlpha = clamp(hiK); g.lineWidth = 10; g.strokeStyle = KB.red; g.beginPath(); g.ellipse(540, 495, 350, 130, 0, 0, 7); g.stroke(); g.restore(); } return; }
  one(130, 620, 1.05, '#b89ae0', '#e8ddf6', ''); one(335, 620, 1.05, '#b89ae0', '#e8ddf6', '');
  const e = ease(clamp(k)); if (e > 0) { g.save(); g.globalAlpha = clamp(e * 2); g.translate(0, (1 - e) * 300); one(520, 730, 0.74, '#4a7ab8', '#cfdcea', 'ユウ', true); one(665, 730, 0.74, '#4a7ab8', '#cfdcea', 'ジ', true); g.restore(); }
  one(820, 740, 0.72, '#ff9ab4', '#ffe2ea', 'ハ'); one(962, 740, 0.72, '#ff9ab4', '#ffe2ea', 'ナ');
}
// ---------- 義母の古い箱（ふたが開く。中は紙にくるんだ青いもの） ----------
export function oldBox(g, { t = 0, open = 0 } = {}) {
  room2(g, { futon: 0, dim: 0.1 }); const e = ease(clamp(open)); ell(g, 540, 1130, 400, 40, 'rgba(0,0,0,.3)');
  fillRR(g, 230, 800, 620, 320, 8, '#9a7a56'); toneRect(g, 560, 800, 290, 320, 'rgba(60,30,10,.3)', 10, 2.3); fillRR(g, 256, 770, 568, 60, 6, '#3a2a1c');
  if (e > 0.1) { g.save(); g.globalAlpha = e; for (const x of [440, 620]) { ell(g, x, 790 - e * 50, 74, 80, '#cfdcea'); g.beginPath(); g.moveTo(x - 76, 790 - e * 50); g.bezierCurveTo(x - 84, 650 - e * 40, x + 84, 650 - e * 40, x + 76, 790 - e * 50); g.closePath(); g.fillStyle = '#4a7ab8'; g.fill(); } poly(g, [[270, 800], [330, 730], [430, 806], [540, 740], [650, 806], [760, 730], [812, 800]], '#f4efe2'); g.restore(); glow(g, 540, 740, 380, 'rgba(200,225,255,1)', 0.3 * e); }
  fillRR(g, 230, 810, 620, 40, 4, '#a88660'); g.save(); g.translate(540 + e * 330, 770 - e * 60); g.rotate(e * 0.8); fillRR(g, -324, -40, 648, 70, 6, '#b08e68'); g.restore();
  hand(g, 'たいせつ', 540, 980, { size: 80, align: 'center', style: 'b', color: '#3a2618', seed: 7 });
}
